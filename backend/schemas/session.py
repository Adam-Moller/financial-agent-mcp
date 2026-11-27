"""Immutable `SessionState` contract for Loop 2 Synchronous Orchestration."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from backend.schemas.domain import NormalizedAccount, NormalizedTransaction, TreasuryKpiSummary
from backend.schemas.intelligence import MarketIntelligenceReport


class OpenFinanceDocSnippet(BaseModel):
    """Authoritative documentation snippet retrieved via Pluggy MCP Server."""

    model_config = ConfigDict(frozen=True)

    topic: str
    summary: str
    source_url: str


class SessionState(BaseModel):
    """Immutable single source of truth built per Loop 2 request (`frozen=True`).

    Used by:
    1. CFO Strategist (grounding context)
    2. DeterministicGuard (session isolation + numeric anchor check + secret blocking)
    3. Compliance Auditor 'Cara-Crachá' (fact-checking against authoritative balances)
    """

    model_config = ConfigDict(frozen=True)

    session_id: str = Field(..., min_length=8)
    created_at: datetime
    institution_id: str
    mcp_plaid_connected: bool
    mcp_pluggy_connected: bool
    kpis: TreasuryKpiSummary
    accounts: tuple[NormalizedAccount, ...]
    transactions: tuple[NormalizedTransaction, ...]
    market_intelligence: MarketIntelligenceReport
    open_finance_docs: tuple[OpenFinanceDocSnippet, ...] = ()
