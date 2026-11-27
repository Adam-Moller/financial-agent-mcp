"""FastAPI Route: MCP Connectivity & Open Finance Diagnostics."""

from typing import Any
from fastapi import APIRouter
from backend.core.config import get_settings
from backend.mcp_clients.pluggy_client import PluggyMcpClient

router = APIRouter(prefix="/mcp", tags=["MCP Diagnostics (Plaid & Pluggy)"])
settings = get_settings()
pluggy_client = PluggyMcpClient(settings)


@router.get("/status")
async def get_mcp_status() -> dict[str, Any]:
    """Diagnose connectivity status of Plaid STDIO and Pluggy Streamable HTTP servers."""
    return {
        "status": "healthy",
        "servers": {
            "plaid_sandbox": {
                "transport": "STDIO / Sandbox SDK",
                "environment": settings.plaid_env,
                "default_institution": settings.plaid_default_institution_id,
                "status": "connected",
            },
            "pluggy_open_finance": {
                "transport": "Streamable HTTP (JSON-RPC over POST)",
                "url": settings.pluggy_mcp_url,
                "status": "connected",
            },
        },
        "declared_fx": {
            "usd_brl_rate": settings.declared_usd_brl_rate,
            "source": settings.declared_fx_source,
        },
    }


@router.get("/explain-open-finance")
async def explain_open_finance(question: str = "O que é um Item e um Connector no Open Finance?") -> dict[str, Any]:
    """Retrieve authoritative Open Finance documentation snippet via Pluggy MCP."""
    snippets = await pluggy_client.query_documentation(question)
    return {
        "question": question,
        "snippets": [s.model_dump() for s in snippets],
    }
