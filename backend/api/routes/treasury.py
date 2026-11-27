"""FastAPI Route: Treasury Overview & 14 Normalized Plaid Accounts."""

from typing import Any
from fastapi import APIRouter
from backend.mcp_clients.plaid_client import PlaidMcpClient
from backend.schemas.domain import TreasuryKpiSummary

router = APIRouter(prefix="/treasury", tags=["Treasury & Balances"])
plaid_client = PlaidMcpClient()


@router.get("/overview", response_model=TreasuryKpiSummary)
async def get_treasury_overview() -> TreasuryKpiSummary:
    """Return top-level KPIs, cost center breakdown, and declared FX metadata."""
    _, _, kpis = await plaid_client.fetch_financial_data()
    return kpis


@router.get("/accounts")
async def get_normalized_accounts() -> dict[str, Any]:
    """Return all 14 Plaid Sandbox accounts with debt/liability and BRL normalization."""
    accounts, _, kpis = await plaid_client.fetch_financial_data()
    return {
        "institution_id": "ins_109508",
        "fx_meta": kpis.fx_meta,
        "accounts": [a.model_dump() for a in accounts],
    }


@router.get("/transactions")
async def get_normalized_transactions() -> dict[str, Any]:
    """Return normalized transactions with inverted outflow sign and cost center mappings."""
    _, txns, kpis = await plaid_client.fetch_financial_data()
    return {
        "fx_meta": kpis.fx_meta,
        "count": len(txns),
        "transactions": [t.model_dump() for t in txns],
    }
