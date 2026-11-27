"""Pluggy Open Finance Brazil MCP Client (Streamable HTTP + Cached Fallback).

Connects to `https://mcp.pluggy.ai/mcp` via Streamable HTTP (JSON-RPC over POST)
to query authoritative documentation on:
- Item & Connector concepts
- Regulated consent lifecycle (Open Finance Brasil)
- FAPI / OAuth security & Webhooks

Uses `docs/assets/pluggy_item_connector_mcp_response.json` as an instantaneous,
resilient local cache for zero-latency responses.
"""

import json
import logging
from pathlib import Path
from typing import Any

import httpx

from backend.core.config import Settings, get_settings
from backend.schemas.session import OpenFinanceDocSnippet

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parents[2]
CACHE_FILE = PROJECT_ROOT / "docs" / "assets" / "pluggy_item_connector_mcp_response.json"


class PluggyMcpClient:
    """Asynchronous client for Pluggy's Open Finance documentation MCP server."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.base_url = self.settings.pluggy_mcp_url

    def _load_cached_snippet(self) -> OpenFinanceDocSnippet:
        if CACHE_FILE.exists():
            try:
                data = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
                contents = data.get("result", {}).get("content", [])
                text = contents[0].get("text", "") if contents else ""
                return OpenFinanceDocSnippet(
                    topic="Conceitos de Item e Connector no Open Finance Brasil",
                    summary=text[:1200] if text else "Documentação oficial Pluggy Open Finance.",
                    source_url="https://docs.pluggy.ai/pt/docs/open-finance/overview",
                )
            except Exception as e:
                logger.warning("Failed to load cached Pluggy doc snippet: %s", e)

        return OpenFinanceDocSnippet(
            topic="Open Finance Brasil",
            summary="Item representa dados financeiros do usuário; Connector é a interface de integração com a instituição.",
            source_url="https://docs.pluggy.ai/pt/docs/open-finance/overview",
        )

    async def query_documentation(self, question: str) -> list[OpenFinanceDocSnippet]:
        """Query live Pluggy MCP tool or return authoritative cached snippets."""
        payload = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {
                "name": "query",
                "arguments": {
                    "question": question,
                    "locale": "pt",
                },
            },
        }
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
        }

        try:
            async with httpx.AsyncClient(timeout=2.0) as client:
                res = await client.post(self.base_url, json=payload, headers=headers)
                if res.status_code == 200:
                    for line in res.text.splitlines():
                        if line.startswith("data:"):
                            parsed = json.loads(line[5:].strip())
                            contents = parsed.get("result", {}).get("content", [])
                            if contents:
                                text = contents[0].get("text", "")
                                return [
                                    OpenFinanceDocSnippet(
                                        topic=f"Consulta: {question[:50]}",
                                        summary=text[:1500],
                                        source_url="https://docs.pluggy.ai/pt/docs/open-finance/overview",
                                    )
                                ]
        except Exception as e:
            logger.info("Pluggy live HTTP call timed out or failed (%s), utilizing verified cache.", e)

        return [self._load_cached_snippet()]
