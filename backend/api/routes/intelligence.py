"""FastAPI Route: Intelligence Dashboard & Background Surveillance (Loop 1).

Exposes:
- `GET /api/intelligence/dashboard`: Consolidated view of Plaid accounts (operating cash,
  reserves, credit liabilities), top cost centers, and the structured Loop 1 reports.
- `POST /api/intelligence/run-cycle`: Executes an asynchronous surveillance cycle across
  all 3 specialized agents, updates `data/market_intelligence.json` and returns fresh alerts.
"""

import json
from typing import Any

from fastapi import APIRouter

from backend.core.config import get_settings
from backend.mcp_clients.plaid_client import PlaidMcpClient
from backend.workers.market_watcher import MarketWatcherEngine

router = APIRouter(prefix="/intelligence", tags=["Loop 1 — Market Intelligence"])
engine = MarketWatcherEngine()
plaid_client = PlaidMcpClient()
settings = get_settings()


@router.get("/dashboard")
async def get_intelligence_dashboard() -> dict[str, Any]:
    """Single call returning deterministic Plaid metrics, cost centers, and Loop 1 reports."""
    accounts, txns, kpis = await plaid_client.fetch_financial_data()

    # Load market intelligence JSON
    p = settings.market_intelligence_path
    if p.exists():
        try:
            intel = json.loads(p.read_text(encoding="utf-8"))
        except Exception:
            intel, _ = await engine.run_surveillance_cycle()
    else:
        intel, _ = await engine.run_surveillance_cycle()

    # Load alerts
    pa = settings.proactive_alerts_path
    alerts = []
    if pa.exists():
        try:
            alerts_data = json.loads(pa.read_text(encoding="utf-8"))
            alerts = alerts_data.get("alerts", [])
        except Exception:
            pass

    return {
        "kpis": kpis.model_dump(),
        "cost_centers": [cc.model_dump() for cc in kpis.cost_centers],
        "accounts_summary": {
            "total_accounts": len(accounts),
            "operating_cash_brl": kpis.operating_cash_brl,
            "operating_cash_usd": kpis.operating_cash_usd,
            "liquidity_reserve_brl": kpis.liquidity_reserve_brl,
            "liquidity_reserve_usd": kpis.liquidity_reserve_usd,
            "corporate_card_debt_brl": kpis.corporate_card_debt_brl,
            "corporate_card_debt_usd": kpis.corporate_card_debt_usd,
            "net_liquidity_brl": kpis.net_liquidity_brl,
            "net_liquidity_usd": kpis.net_liquidity_usd,
        },
        "intelligence": intel,
        "proactive_alerts": alerts,
    }


@router.post("/run-cycle")
async def run_surveillance_cycle_endpoint() -> dict[str, Any]:
    """Execute a new asynchronous surveillance cycle and return fresh intelligence."""
    intel, alerts = await engine.run_surveillance_cycle()
    return {
        "status": "cycle_completed",
        "intelligence": intel,
        "alerts": [a.model_dump() for a in alerts],
    }
