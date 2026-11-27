"""Unit tests for Plaid accounting sign inversion and USD -> BRL normalization."""


def test_plaid_outflow_sign_inversion_contract() -> None:
    """In Plaid, positive raw amounts are outflows and must invert to negative cashflow."""
    plaid_raw_amount_usd = 150.00  # Positive in Plaid = expense/debit
    usd_brl_rate = 5.85

    signed_usd = -plaid_raw_amount_usd
    signed_brl = round(signed_usd * usd_brl_rate, 2)

    assert signed_usd == -150.00
    assert signed_brl == -877.50
