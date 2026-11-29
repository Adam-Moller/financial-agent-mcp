"""Integration tests for the complete Loop 2 Orchestration pipeline."""

import pytest
from backend.orchestrator.pipeline import CopilotOrchestrator
from backend.schemas.audit import ChatAttachmentPayload, ChatHistoryMessage, ChatRequest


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


@pytest.mark.asyncio
async def test_copilot_orchestrator_history_context_coherence() -> None:
    orchestrator = CopilotOrchestrator()
    req = ChatRequest(
        session_id="hist-united-airlines-01",
        message="Como aplicar essa política de antecedência no cartão?",
        persona="DIDATICO_EXECUTIVO",
        history_context=[
            ChatHistoryMessage(
                sender="user",
                text="Notei 3 lançamentos recorrentes de US$ 500 (R$ 2.925) na United Airlines fora do nosso calendário de feiras comerciais.",
            ),
            ChatHistoryMessage(
                sender="cfo",
                text="Sugere instituir política de compra antecipada (mínimo 14 dias) e concentrar deslocamentos da equipe comercial, projetando economia de R$ 2.100/trimestre.",
            ),
        ],
    )

    resp = await orchestrator.process_chat(req)

    assert resp.session_id == "hist-united-airlines-01"
    assert "United Airlines" in resp.answer_markdown
    assert "2.100" in resp.answer_markdown
    assert resp.telemetry.deterministic_gatekeeper == "OK"
    assert resp.telemetry.cara_cracha_auditor == "APPROVED"


@pytest.mark.asyncio
async def test_copilot_orchestrator_multimodal_attachment_audit() -> None:
    orchestrator = CopilotOrchestrator()
    req = ChatRequest(
        session_id="session-multimodal-capex-001",
        message="Analise a viabilidade desta proposta anexada cruzando com nosso caixa.",
        persona="DIDATICO_EXECUTIVO",
        attachment=ChatAttachmentPayload(
            filename="Proposta Centrífuga.pdf",
            mime_type="application/pdf",
            size_bytes=312_400,
            kind="document",
            text_content="PROPOSTA COMERCIAL #2026-89: Centrífuga Industrial de Alta Rotação. Valor: R$ 20.000,00.",
            is_simulated=True,
        ),
    )

    resp = await orchestrator.process_chat(req)

    assert resp.session_id == "session-multimodal-capex-001"
    assert "Proposta Centrífuga.pdf" in resp.answer_markdown
    assert "2.340,00" in resp.answer_markdown
    assert resp.telemetry.deterministic_gatekeeper == "OK"
    assert resp.telemetry.attachment_audit_status == "OK"
    assert resp.telemetry.attachment_name == "Proposta Centrífuga.pdf"
    assert resp.telemetry.cara_cracha_auditor == "APPROVED"
