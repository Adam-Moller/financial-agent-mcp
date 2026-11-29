"""Schemas for Loop 2 Pre-Push Guardrails, Compliance & Risk Guard, Multimodal Attachments, Persona, and Telemetry."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

PersonaProfile = Literal["DIDATICO_EXECUTIVO", "TECNICO_QUANT"]
AuditorVerdictStatus = Literal["APPROVED", "REJECTED"]
AttachmentKind = Literal["document", "image", "video"]
AttachmentAuditStatus = Literal["OK", "BLOCKED", "NONE"]


class ChatAttachmentPayload(BaseModel):
    """Multimodal attachment metadata and optional content/base64 sent from the chat UI."""

    filename: str = Field(..., min_length=1, max_length=255)
    mime_type: str = Field(default="application/octet-stream", max_length=120)
    size_bytes: int = Field(default=0, ge=0)
    kind: AttachmentKind = "document"
    text_content: str | None = Field(default=None, max_length=100_000)
    base64_data: str | None = Field(default=None, max_length=15_000_000)
    is_simulated: bool = False


class DeterministicGuardResult(BaseModel):
    """Output of Barrier 1 (`DeterministicGuard` — Python + Pydantic + Regex + Multimodal Gatekeeper)."""

    model_config = ConfigDict(frozen=True)

    passed: bool
    session_id_verified: bool
    secrets_clean: bool
    numeric_anchors_consistent: bool
    attachment_verified: bool = True
    attachment_status: AttachmentAuditStatus = "NONE"
    blocked_reasons: list[str] = Field(default_factory=list)
    checked_at: datetime


class ComplianceAuditVerdict(BaseModel):
    """Output of Barrier 2 (`ComplianceAuditor` — Compliance & Risk Guard in JSON Mode)."""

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
    attachment_audit_status: AttachmentAuditStatus = "NONE"
    attachment_name: str | None = None


class ChatHistoryMessage(BaseModel):
    """A previous message in the conversation history for contextual follow-ups."""

    sender: Literal["user", "cfo"]
    text: str


class ChatRequest(BaseModel):
    """Incoming synchronous chat payload from the frontend."""

    session_id: str = Field(..., min_length=8, description="Client session UUID for isolation")
    message: str = Field(..., min_length=2, max_length=4000)
    persona: PersonaProfile = "DIDATICO_EXECUTIVO"
    triggered_alert_id: str | None = None
    history_context: list[ChatHistoryMessage] = Field(default_factory=list)
    attachment: ChatAttachmentPayload | None = None


class ChatResponse(BaseModel):
    """Audited, persona-adapted response returned to the frontend."""

    session_id: str
    answer_markdown: str
    telemetry: TelemetryStamp
