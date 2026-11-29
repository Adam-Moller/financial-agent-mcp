"""Unit tests for Barrier 1 (`DeterministicGuard`)."""

from datetime import UTC, datetime

from backend.orchestrator.deterministic_guard import DeterministicGuard
from backend.schemas.audit import ChatAttachmentPayload
from backend.schemas.domain import FxConversionMeta, TreasuryKpiSummary
from backend.schemas.intelligence import MarketIntelligenceReport
from backend.schemas.session import SessionState


def _build_fixture_state(session_id: str = "sess-valid-12345") -> SessionState:
    now = datetime.now(UTC)
    fx = FxConversionMeta(
        usd_brl_rate=5.85,
        source_label="PTAX Referencial Demonstrativa (Sandbox)",
        as_of=now,
    )
    kpis = TreasuryKpiSummary(
        operating_cash_usd=12000.0,
        operating_cash_brl=70200.0,
        liquidity_reserve_usd=25000.0,
        liquidity_reserve_brl=146250.0,
        investment_allocation_usd=10000.0,
        investment_allocation_brl=58500.0,
        corporate_card_debt_usd=2400.0,
        corporate_card_debt_brl=14040.0,
        net_liquidity_usd=34600.0,
        net_liquidity_brl=202410.0,
        total_30d_outflows_usd=4100.0,
        total_30d_outflows_brl=23985.0,
        fx_meta=fx,
        cost_centers=[],
    )
    intel = MarketIntelligenceReport(
        cycle_id="cycle-test-01",
        generated_at=now,
        executive_regime_summary="Test summary",
        sector_signals=[],
        sentiment_signals=[],
        macro_risks=[],
    )
    return SessionState(
        session_id=session_id,
        created_at=now,
        institution_id="ins_109508",
        mcp_plaid_connected=True,
        mcp_pluggy_connected=True,
        kpis=kpis,
        accounts=(),
        transactions=(),
        market_intelligence=intel,
    )


def test_deterministic_guard_blocks_token_leak_and_session_mismatch() -> None:
    guard = DeterministicGuard()
    state = _build_fixture_state("sess-alpha-0001")

    leaked_draft = "Token debug: access-sandbox-99887766-abcd and R$ 70.200,00."
    res = guard.validate(
        expected_session_id="sess-other-9999",
        state=state,
        draft_text=leaked_draft,
    )
    assert res.passed is False
    assert res.session_id_verified is False
    assert res.secrets_clean is False


def test_deterministic_guard_validates_multimodal_attachments() -> None:
    guard = DeterministicGuard()
    state = _build_fixture_state("sess-multi-0001")

    valid_pdf = ChatAttachmentPayload(
        filename="Proposta Centrífuga.pdf",
        mime_type="application/pdf",
        size_bytes=245_000,
        kind="document",
        text_content="Orçamento Centrífuga Industrial R$ 20.000,00",
    )
    res_ok = guard.validate(
        expected_session_id="sess-multi-0001",
        state=state,
        draft_text="Parecer sobre R$ 20.000,00.",
        attachment=valid_pdf,
    )
    assert res_ok.passed is True
    assert res_ok.attachment_verified is True
    assert res_ok.attachment_status == "OK"

    dangerous_exe = ChatAttachmentPayload(
        filename="malware_payload.exe",
        mime_type="application/x-msdownload",
        size_bytes=50_000,
        kind="document",
    )
    res_blocked = guard.validate(
        expected_session_id="sess-multi-0001",
        state=state,
        draft_text="Parecer sobre arquivo.",
        attachment=dangerous_exe,
    )
    assert res_blocked.passed is False
    assert res_blocked.attachment_verified is False
    assert res_blocked.attachment_status == "BLOCKED"
