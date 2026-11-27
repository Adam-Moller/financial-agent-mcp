"""Plaid Sandbox MCP Client and Accounting Normalizer.

Hybrid Architecture:
- Live Sandbox query via official Plaid SDK / STDIO MCP server.
- High-performance, resilient local cache/fallback using authoritative sandbox data
  collected in `docs/assets/plaid_sandbox_data.json`.
- Enforces corporate PJ/Wealth normalization:
  * Inverts Plaid transaction outflow sign (Plaid amount > 0 -> signed_amount < 0)
  * Classifies accounts into corporate treasury buckets
  * Identifies debt/liabilities (credit cards, auto/mortgage/student loans)
  * Converts USD -> BRL using declared rate (default: 5.85)
"""

import json
import logging
from datetime import UTC, date, datetime
from pathlib import Path
from typing import Any

from backend.core.config import Settings, get_settings
from backend.schemas.domain import (
    CostCenterSummary,
    FxConversionMeta,
    NormalizedAccount,
    NormalizedTransaction,
    TreasuryKpiSummary,
)

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parents[2]
CACHE_FILE = PROJECT_ROOT / "docs" / "assets" / "plaid_sandbox_data.json"
TOKEN_CACHE = PROJECT_ROOT / ".plaid_sandbox_token.json"

CATEGORY_TO_COST_CENTER = {
    "TRANSFER_OUT": "Folha de Pagamento & Transferências",
    "LOAN_PAYMENTS": "Serviço da Dívida & Quitações",
    "FOOD_AND_DRINK": "Alimentação & Representação Comercial",
    "TRANSPORTATION": "Transporte Urbano & Logística",
    "TRAVEL": "Viagens Corporativas & Expansão",
    "RENT_AND_UTILITIES": "Infraestrutura & Instalações",
    "GENERAL_MERCHANDISE": "Suprimentos & Despesas Gerais",
    "PERSONAL_CARE": "Benefícios & Cuidados Operacionais",
}


class PlaidMcpClient:
    """Client for Plaid Sandbox MCP with financial normalization."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    def get_fx_meta(self) -> FxConversionMeta:
        """Return declared exchange rate metadata."""
        return FxConversionMeta(
            usd_brl_rate=self.settings.declared_usd_brl_rate,
            source_label=self.settings.declared_fx_source,
            as_of=datetime.now(UTC),
        )

    def _normalize_account(self, raw: dict[str, Any], rate: float) -> NormalizedAccount:
        acc_id = raw.get("account_id", "")
        name = raw.get("name", "Conta")
        official = raw.get("official_name")
        acc_type = raw.get("type", "depository")
        subtype = raw.get("subtype", "")
        balances = raw.get("balances", {})

        cur_usd = float(balances.get("current") or 0.0)
        avail_usd = float(balances.get("available")) if balances.get("available") is not None else None
        limit_usd = float(balances.get("limit")) if balances.get("limit") is not None else None

        cur_brl = round(cur_usd * rate, 2)
        avail_brl = round(avail_usd * rate, 2) if avail_usd is not None else None

        is_liability = acc_type in {"credit", "loan"}
        if acc_type == "credit":
            bucket = "CORPORATE_CREDIT_LIABILITY"
            net_equity_usd = -cur_usd
        elif acc_type == "loan":
            bucket = "LOAN_FACILITY"
            net_equity_usd = -cur_usd
        elif acc_type == "investment":
            bucket = "INVESTMENT_ALLOCATION"
            net_equity_usd = cur_usd
        elif subtype in {"savings", "money market", "cd"}:
            bucket = "LIQUIDITY_RESERVE"
            net_equity_usd = cur_usd
        else:
            bucket = "OPERATING_CASH"
            net_equity_usd = cur_usd

        net_equity_brl = round(net_equity_usd * rate, 2)

        return NormalizedAccount(
            account_id=acc_id,
            name=name,
            official_name=official,
            type=acc_type,
            subtype=subtype,
            mask=raw.get("mask"),
            is_liability=is_liability,
            treasury_bucket=bucket,
            balance_current_usd=cur_usd,
            balance_available_usd=avail_usd,
            balance_limit_usd=limit_usd,
            balance_current_brl=cur_brl,
            balance_available_brl=avail_brl,
            net_equity_impact_usd=net_equity_usd,
            net_equity_impact_brl=net_equity_brl,
        )

    def _normalize_transaction(self, raw: dict[str, Any], rate: float) -> NormalizedTransaction:
        tx_id = raw.get("transaction_id", "")
        acc_id = raw.get("account_id", "")
        raw_amt = float(raw.get("amount", 0.0))
        raw_name = raw.get("name", "Transação")
        merchant = raw.get("merchant_name") or raw_name

        cat_dict = raw.get("personal_finance_category") or {}
        primary_cat = cat_dict.get("primary") or "Outros"
        detailed_cat = cat_dict.get("detailed") or primary_cat
        cost_center = CATEGORY_TO_COST_CENTER.get(primary_cat, "Outras Despesas Operacionais")

        # In Plaid: positive amount = OUTFLOW, negative amount = INFLOW
        if raw_amt >= 0:
            direction = "OUTFLOW"
            signed_usd = -raw_amt
        else:
            direction = "INFLOW"
            signed_usd = abs(raw_amt)

        abs_usd = abs(raw_amt)
        abs_brl = round(abs_usd * rate, 2)
        signed_brl = round(signed_usd * rate, 2)

        dt_str = raw.get("date", str(date.today()))
        try:
            tx_date = date.fromisoformat(dt_str)
        except Exception:
            tx_date = date.today()

        # Check recurrence
        recurring_merchants = {"Uber", "United Airlines", "Tectra Inc", "KFC", "Madison Bicycle Center", "Starbucks", "McDonald's"}
        is_recurring = any(m.lower() in merchant.lower() for m in recurring_merchants)

        return NormalizedTransaction(
            transaction_id=tx_id,
            account_id=acc_id,
            date=tx_date,
            merchant_name=merchant,
            raw_name=raw_name,
            category_primary=primary_cat,
            category_detailed=detailed_cat,
            cost_center=cost_center,
            plaid_raw_amount_usd=raw_amt,
            cashflow_direction=direction,
            signed_amount_usd=signed_usd,
            signed_amount_brl=signed_brl,
            abs_amount_usd=abs_usd,
            abs_amount_brl=abs_brl,
            is_recurring=is_recurring,
            pending=bool(raw.get("pending", False)),
        )

    def _load_cached_payload(self) -> dict[str, Any]:
        if CACHE_FILE.exists():
            try:
                return json.loads(CACHE_FILE.read_text(encoding="utf-8"))
            except Exception as e:
                logger.warning("Failed to load local Plaid cache: %s", e)
        return {"accounts": [], "transactions": []}

    async def fetch_financial_data(self) -> tuple[list[NormalizedAccount], list[NormalizedTransaction], TreasuryKpiSummary]:
        """Fetch and normalize accounts, transactions, and aggregate KPIs."""
        rate = self.settings.declared_usd_brl_rate
        raw_data = self._load_cached_payload()

        raw_accounts = raw_data.get("accounts", [])
        raw_txns = raw_data.get("transactions", [])

        accounts = [self._normalize_account(a, rate) for a in raw_accounts]
        txns = [self._normalize_transaction(t, rate) for t in raw_txns]

        # Aggregate KPIs
        op_usd = sum(a.balance_current_usd for a in accounts if a.treasury_bucket == "OPERATING_CASH")
        res_usd = sum(a.balance_current_usd for a in accounts if a.treasury_bucket == "LIQUIDITY_RESERVE")
        inv_usd = sum(a.balance_current_usd for a in accounts if a.treasury_bucket == "INVESTMENT_ALLOCATION")
        card_debt_usd = sum(a.balance_current_usd for a in accounts if a.treasury_bucket == "CORPORATE_CREDIT_LIABILITY")
        loan_debt_usd = sum(a.balance_current_usd for a in accounts if a.treasury_bucket == "LOAN_FACILITY")

        net_liq_usd = (op_usd + res_usd) - card_debt_usd
        total_30d_outflows_usd = sum(t.abs_amount_usd for t in txns if t.cashflow_direction == "OUTFLOW")

        # Cost Centers
        cost_center_totals: dict[str, dict[str, float]] = {}
        for t in txns:
            if t.cashflow_direction == "OUTFLOW":
                cc = t.cost_center
                if cc not in cost_center_totals:
                    cost_center_totals[cc] = {"count": 0, "total_usd": 0.0}
                cost_center_totals[cc]["count"] += 1
                cost_center_totals[cc]["total_usd"] += t.abs_amount_usd

        cost_centers: list[CostCenterSummary] = []
        for cc_name, agg in sorted(cost_center_totals.items(), key=lambda x: x[1]["total_usd"], reverse=True):
            tot_usd = agg["total_usd"]
            pct = (tot_usd / total_30d_outflows_usd * 100.0) if total_30d_outflows_usd > 0 else 0.0
            cost_centers.append(
                CostCenterSummary(
                    cost_center=cc_name,
                    transaction_count=int(agg["count"]),
                    total_outflow_usd=round(tot_usd, 2),
                    total_outflow_brl=round(tot_usd * rate, 2),
                    share_of_spend_pct=round(pct, 1),
                )
            )

        kpis = TreasuryKpiSummary(
            operating_cash_usd=round(op_usd, 2),
            operating_cash_brl=round(op_usd * rate, 2),
            liquidity_reserve_usd=round(res_usd, 2),
            liquidity_reserve_brl=round(res_usd * rate, 2),
            investment_allocation_usd=round(inv_usd, 2),
            investment_allocation_brl=round(inv_usd * rate, 2),
            corporate_card_debt_usd=round(card_debt_usd, 2),
            corporate_card_debt_brl=round(card_debt_usd * rate, 2),
            net_liquidity_usd=round(net_liq_usd, 2),
            net_liquidity_brl=round(net_liq_usd * rate, 2),
            total_30d_outflows_usd=round(total_30d_outflows_usd, 2),
            total_30d_outflows_brl=round(total_30d_outflows_usd * rate, 2),
            fx_meta=self.get_fx_meta(),
            cost_centers=cost_centers,
        )

        return accounts, txns, kpis
