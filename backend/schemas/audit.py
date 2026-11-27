"""Schemas for Loop 2 Pre-Push Guardrails, Auditor 'Cara-Crachá', Persona, and Telemetry."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

PersonaProfile = Literal["DIDATICO_EXECUTIVO", "TECNICO_QUANT"]
AuditorVerdictStatus = Literal["APPROVED", "REJECTED"]


class DeterministicGuardResult(BaseModel):
    """Output of Barrier 1 (`DeterministicGuard` — Python + Pydantic + Regex)."""

    model_config = ConfigDict(frozen=True)

    passed: bool
    session_id_verified: bool
    secrets_clean: bool
    numeric_anchors_consistent: bool
    blocked_reasons: list[str] = Field(default_factory=list)
    checked_at: datetime


class ComplianceAuditVerdict(BaseModel):
    """Output of Barrier 2 (`ComplianceAuditor` — 'Cara-Crachá' LLM in JSON Mode)."""

    model_config = ConfigDict(frozen=True)

    status: AuditorVerdictStatus
    factual_balance_alignment: bool
    regulatory_compliance: bool
    violations: list[str] = Field(default_factory=list)
    correction_instructions: str | None = None
    attempt_number: int = 1


class TelemetryStamp(BaseModel):
    """Audit telemetry seal rendered underneath every CFO chat response in the UI."""

    model_config = ConfigDict(frozen=True)

    session_id: str
    mcp_sources: list[str]
    deterministic_gatekeeper: Literal["OK", "BLOCKED"]
    cara_cracha_auditor: AuditorVerdictStatus
    auditor_attempts: int
    persona_profile: PersonaProfile
    llm_provider: str
    usd_brl_rate: float
    latency_ms: int


class ChatRequest(BaseModel):
    """Incoming synchronous chat payload from the frontend."""

    session_id: str = Field(..., min_length=8, description="Client session UUID for isolation")
    message: str = Field(..., min_length=2, max_length=4000)
    persona: PersonaProfile = "DIDATICO_EXECUTIVO"
    triggered_alert_id: str | None = None


class ChatResponse(BaseModel):
    """Audited, persona-adapted response returned to the frontend."""

    session_id: str
    answer_markdown: str
    telemetry: TelemetryStamp
