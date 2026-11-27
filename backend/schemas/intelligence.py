"""Schemas for Loop 1 — Asynchronous Surveillance & Market Intelligence (`market_watcher.py`)."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SectorSignal(BaseModel):
    """Output of the Sector & Equity Agent."""

    model_config = ConfigDict(frozen=True)

    ticker: str
    asset_name: str
    sector: str
    current_price: float
    currency: Literal["BRL", "USD"]
    liquidation_support_level: float
    distance_to_support_pct: float
    trend_status: Literal["NEAR_LIQUIDATION_SUPPORT", "BULLISH_BREAKOUT", "NEUTRAL_CONSOLIDATION"]
    recommended_treasury_action: str


class SocialSentimentSignal(BaseModel):
    """Output of the Social & Financial Channels Sentiment Agent (X, TikTok, FinTwit)."""

    model_config = ConfigDict(frozen=True)

    topic: str
    sources: list[str]
    sentiment_score: float = Field(..., ge=-1.0, le=1.0, description="-1.0 bearish to +1.0 bullish")
    momentum_label: Literal["HIGH_ALERT_BEARISH", "CAUTIOUS", "NEUTRAL", "CONSTRUCTIVE_BULLISH"]
    key_narrative: str


class MacroGeopoliticalRisk(BaseModel):
    """Output of the Macro & Geopolitics Agent."""

    model_config = ConfigDict(frozen=True)

    factor_name: str
    region_or_corridor: str
    severity: Literal["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    fx_impact_bias: Literal["BRL_DEPRECIATION_PRESSURE", "BRL_APPRECIATION_SUPPORT", "NEUTRAL"]
    interest_rate_outlook: str
    capex_implication: str


class MarketIntelligenceReport(BaseModel):
    """Consolidated report persisted to `data/market_intelligence.json` by Loop 1."""

    model_config = ConfigDict(frozen=True)

    cycle_id: str
    generated_at: datetime
    executive_regime_summary: str
    sector_signals: list[SectorSignal]
    sentiment_signals: list[SocialSentimentSignal]
    macro_risks: list[MacroGeopoliticalRisk]


class ProactiveAlert(BaseModel):
    """Actionable alert persisted to `data/proactive_alerts.json` and pushed to UI."""

    model_config = ConfigDict(frozen=True)

    alert_id: str
    cycle_id: str
    created_at: datetime
    severity: Literal["INFO", "WARNING", "CRITICAL"]
    category: Literal["LIQUIDATION_RISK", "CAPEX_OPPORTUNITY", "MACRO_FX_SHOCK", "SPEND_ANOMALY"]
    title: str
    summary: str
    suggested_chat_prompt: str = Field(
        ...,
        description="Contextual prompt injected into Loop 2 CFO Chat when user clicks the alert",
    )
    acknowledged: bool = False


class ProactiveAlertsFeed(BaseModel):
    """Envelope persisted in `data/proactive_alerts.json`."""

    updated_at: datetime
    alerts: list[ProactiveAlert]
