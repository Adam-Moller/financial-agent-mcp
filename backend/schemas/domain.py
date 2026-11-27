"""Normalized financial domain models (Plaid Sandbox -> Corporate/Wealth BRL Ledger).

Plaid Accounting Convention Notice:
- In Plaid's raw API, positive transaction amounts represent outflows (debits/expenses),
  and negative amounts represent inflows (credits/deposits).
- Credit card (`credit`) and loan (`loan`) current balances represent liabilities (debt owed).
Our normalization layer preserves `plaid_raw_amount_usd` for auditability while computing
`cashflow_direction` ('OUTFLOW' | 'INFLOW') and `signed_amount_usd` / `signed_amount_brl`
using conventional treasury signage (outflows negative, inflows positive).
"""

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class FxConversionMeta(BaseModel):
    """Declared USD -> BRL conversion metadata displayed across UI and audit logs."""

    model_config = ConfigDict(frozen=True)

    base_currency: Literal["USD"] = "USD"
    target_currency: Literal["BRL"] = "BRL"
    usd_brl_rate: float = Field(..., gt=0, description="Declared conversion rate (1 USD = X BRL)")
    source_label: str = Field(..., description="Transparent FX rate reference source")
    as_of: datetime


class NormalizedAccount(BaseModel):
    """Corporate or wealth account normalized from Plaid Sandbox."""

    model_config = ConfigDict(frozen=True)

    account_id: str
    name: str
    official_name: str | None = None
    type: str  # depository, credit, investment, loan
    subtype: str | None = None
    mask: str | None = None
    is_liability: bool = Field(
        ...,
        description="True when balance represents debt/liability (e.g., corporate credit card or loan)",
    )
    treasury_bucket: Literal[
        "OPERATING_CASH",
        "LIQUIDITY_RESERVE",
        "CORPORATE_CREDIT_LIABILITY",
        "INVESTMENT_ALLOCATION",
        "LOAN_FACILITY",
    ]
    balance_current_usd: float
    balance_available_usd: float | None = None
    balance_limit_usd: float | None = None
    balance_current_brl: float
    balance_available_brl: float | None = None
    net_equity_impact_usd: float = Field(
        ...,
        description="Positive for asset accounts, negative for credit/loan liabilities",
    )
    net_equity_impact_brl: float


class NormalizedTransaction(BaseModel):
    """Transaction normalized with Plaid sign inversion and corporate cost center mapping."""

    model_config = ConfigDict(frozen=True)

    transaction_id: str
    account_id: str
    date: date
    merchant_name: str
    raw_name: str
    category_primary: str
    category_detailed: str
    cost_center: str = Field(
        ...,
        description="Corporate cost center (e.g., Cloud & Tech, Travel & Commercial, Fleet & Logistics, Treasury)",
    )
    plaid_raw_amount_usd: float = Field(
        ...,
        description="Original Plaid amount (positive = outflow, negative = inflow)",
    )
    cashflow_direction: Literal["OUTFLOW", "INFLOW"]
    signed_amount_usd: float = Field(
        ...,
        description="Conventional treasury sign (negative = outflow, positive = inflow)",
    )
    signed_amount_brl: float
    abs_amount_usd: float
    abs_amount_brl: float
    is_recurring: bool = False
    pending: bool = False


class CostCenterSummary(BaseModel):
    """Aggregated corporate outflow by cost center."""

    model_config = ConfigDict(frozen=True)

    cost_center: str
    transaction_count: int
    total_outflow_usd: float
    total_outflow_brl: float
    share_of_spend_pct: float


class TreasuryKpiSummary(BaseModel):
    """Deterministic top-level KPIs displayed in the financial cockpit."""

    model_config = ConfigDict(frozen=True)

    operating_cash_usd: float
    operating_cash_brl: float
    liquidity_reserve_usd: float
    liquidity_reserve_brl: float
    investment_allocation_usd: float
    investment_allocation_brl: float
    corporate_card_debt_usd: float
    corporate_card_debt_brl: float
    net_liquidity_usd: float
    net_liquidity_brl: float
    total_30d_outflows_usd: float
    total_30d_outflows_brl: float
    fx_meta: FxConversionMeta
    cost_centers: list[CostCenterSummary]
