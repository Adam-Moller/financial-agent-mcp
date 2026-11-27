"""Integration tests for the complete Loop 2 Orchestration pipeline."""

import pytest
from backend.orchestrator.pipeline import CopilotOrchestrator
from backend.schemas.audit import ChatRequest


@pytest.mark.asyncio
async def test_copilot_orchestrator_pipeline_end_to_end() -> None:
    orchestrator = CopilotOrchestrator()
    req = ChatRequest(
        session_id="session-test-integration-12345",
        message="Qual é o nosso saldo em caixa operacional e por que o cartão corporativo aparece como dívida?",
        persona="TECNICO_QUANT",
    )

    resp = await orchestrator.process_chat(req)

    assert resp.session_id == "session-test-integration-12345"
    assert len(resp.answer_markdown) > 50
    assert resp.telemetry.deterministic_gatekeeper == "OK"
    assert resp.telemetry.cara_cracha_auditor in {"APPROVED", "REJECTED"}
    assert resp.telemetry.usd_brl_rate == 5.85
    assert resp.telemetry.persona_profile == "TECNICO_QUANT"
