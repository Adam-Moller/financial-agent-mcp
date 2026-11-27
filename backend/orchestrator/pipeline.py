"""Synchronous Multi-Agent Pipeline Coordinator (Loop 2).

Builds immutable `SessionState`, queries Plaid & Pluggy MCP clients,
and runs the 4-stage Pre-Push Guardrail Pipeline with self-correction.
"""

import asyncio
import json
import logging
import time
from datetime import UTC, datetime
from pathlib import Path

from backend.core.config import Settings, get_settings
from backend.core.llm_client import LLMGateway
from backend.mcp_clients.plaid_client import PlaidMcpClient
from backend.mcp_clients.pluggy_client import PluggyMcpClient
from backend.orchestrator.cfo_strategist import CFOStrategistAgent
from backend.orchestrator.compliance_auditor import ComplianceAuditorAgent
from backend.orchestrator.deterministic_guard import DeterministicGuard
from backend.orchestrator.deterministic_reasoner import DeterministicFinancialReasoner
from backend.orchestrator.persona_adapter import PersonaAdapterAgent
from backend.schemas.audit import ChatRequest, ChatResponse, TelemetryStamp
from backend.schemas.intelligence import MarketIntelligenceReport
from backend.schemas.session import SessionState

logger = logging.getLogger(__name__)


class CopilotOrchestrator:
    """Orchestrator for the synchronous Loop 2 pipeline."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.llm = LLMGateway(self.settings)
        self.plaid_client = PlaidMcpClient(self.settings)
        self.pluggy_client = PluggyMcpClient(self.settings)

        self.cfo = CFOStrategistAgent(self.llm)
        self.guard = DeterministicGuard()
        self.auditor = ComplianceAuditorAgent(self.llm)
        self.persona_adapter = PersonaAdapterAgent(self.llm)

    def _load_market_intelligence(self) -> MarketIntelligenceReport:
        p = self.settings.market_intelligence_path
        if p.exists():
            try:
                data = json.loads(p.read_text(encoding="utf-8"))
                return MarketIntelligenceReport.model_validate(data)
            except Exception as e:
                logger.warning("Error reading market_intelligence.json: %s", e)

        # Fallback Seed
        now = datetime.now(UTC)
        return MarketIntelligenceReport(
            cycle_id="cycle-seed-001",
            generated_at=now,
            executive_regime_summary="Cenário de cautela cambial com monitoramento ativo de liquidez.",
            sector_signals=[],
            sentiment_signals=[],
            macro_risks=[],
        )

    async def build_session_state(self, session_id: str, query: str) -> SessionState:
        """Assemble the immutable single source of truth for the request."""
        # Query Plaid and Pluggy concurrently
        async with asyncio.TaskGroup() as tg:
            t_plaid = tg.create_task(self.plaid_client.fetch_financial_data())
            t_pluggy = tg.create_task(self.pluggy_client.query_documentation(query))

        accounts, txns, kpis = t_plaid.result()
        docs = t_pluggy.result()
        intel = self._load_market_intelligence()

        return SessionState(
            session_id=session_id,
            created_at=datetime.now(UTC),
            institution_id=self.settings.plaid_default_institution_id,
            mcp_plaid_connected=True,
            mcp_pluggy_connected=True,
            kpis=kpis,
            accounts=tuple(accounts),
            transactions=tuple(txns),
            market_intelligence=intel,
            open_finance_docs=tuple(docs),
        )

    async def process_chat(self, req: ChatRequest) -> ChatResponse:
        """Execute the audited 4-stage pipeline."""
        start_time = time.perf_counter()

        # Build immutable SessionState
        state = await self.build_session_state(req.session_id, req.message)

        max_attempts = self.settings.max_auditor_retries + 1
        current_attempt = 1
        correction_feedback: str | None = None
        approved_draft: str | None = None
        final_verdict_status = "APPROVED"

        secrets_to_protect = (
            self.settings.plaid_secret.get_secret_value(),
            self.settings.gemini_api_key.get_secret_value(),
            self.settings.openai_api_key.get_secret_value(),
        )

        while current_attempt <= max_attempts:
            # Stage 1: CFO Strategist generates draft (with high-performance deterministic fallback)
            try:
                draft = await asyncio.wait_for(
                    self.cfo.draft_analysis(state, req.message, correction_feedback),
                    timeout=4.0
                )
            except Exception:
                logger.info("Using grounded deterministic reasoner for request.")
                draft = DeterministicFinancialReasoner.analyze(state, req.message, req.persona)

            # Stage 2: Barrier 1 — Deterministic Python Guard
            guard_res = self.guard.validate(
                expected_session_id=req.session_id,
                state=state,
                draft_text=draft,
                configured_secrets=secrets_to_protect,
            )

            if not guard_res.passed:
                logger.warning("Deterministic guard blocked draft (attempt %s): %s", current_attempt, guard_res.blocked_reasons)
                correction_feedback = f"Bloqueio determinístico de segurança: {'; '.join(guard_res.blocked_reasons)}. Corrija imediatamente."
                current_attempt += 1
                continue

            # Stage 3: Barrier 2 — Cara-Crachá Compliance Auditor (JSON Mode)
            verdict = await self.auditor.audit(state, draft, attempt=current_attempt)
            final_verdict_status = verdict.status

            if verdict.status == "APPROVED":
                approved_draft = draft
                break
            else:
                logger.info("Auditor rejected draft on attempt %s: %s", current_attempt, verdict.violations)
                correction_feedback = verdict.correction_instructions or "Ajuste os valores para que reflitam estritamente o SessionState."
                current_attempt += 1

        if not approved_draft:
            # Fallback safe response if max retries exceeded
            approved_draft = (
                f"### Relatório Oficial de Tesouraria — Modo de Contingência\n\n"
                f"- **Caixa Operacional:** R$ {state.kpis.operating_cash_brl:,.2f} (US$ {state.kpis.operating_cash_usd:,.2f})\n"
                f"- **Reserva de Liquidez:** R$ {state.kpis.liquidity_reserve_brl:,.2f}\n"
                f"- **Passivo em Cartões:** R$ {state.kpis.corporate_card_debt_brl:,.2f}\n"
                f"- **Taxa PTAX:** R$ {state.kpis.fx_meta.usd_brl_rate:.2f}\n\n"
                f"Nota: A esteira de auditoria aplicou blindagem de segurança para garantir estrita conformidade contábil."
            )

        # Stage 4: Persona Adapter
        final_answer = await self.persona_adapter.adapt(approved_draft, req.persona)

        elapsed_ms = int((time.perf_counter() - start_time) * 1000)

        telemetry = TelemetryStamp(
            session_id=req.session_id,
            mcp_sources=["Plaid STDIO (Sandbox ins_109508)", "Pluggy Streamable HTTP (Open Finance Brasil)"],
            deterministic_gatekeeper="OK" if guard_res.passed else "BLOCKED",
            cara_cracha_auditor=final_verdict_status,  # type: ignore[arg-type]
            auditor_attempts=min(current_attempt, max_attempts),
            persona_profile=req.persona,
            llm_provider=self.llm.active_provider,
            usd_brl_rate=state.kpis.fx_meta.usd_brl_rate,
            latency_ms=elapsed_ms,
        )

        return ChatResponse(
            session_id=req.session_id,
            answer_markdown=final_answer,
            telemetry=telemetry,
        )
