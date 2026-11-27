"""FastAPI Route: Audited CFO Chat Pipeline (Loop 2)."""

from fastapi import APIRouter
from backend.orchestrator.pipeline import CopilotOrchestrator
from backend.schemas.audit import ChatRequest, ChatResponse

router = APIRouter(prefix="/chat", tags=["Loop 2 — Audited CFO Copilot"])
orchestrator = CopilotOrchestrator()


@router.post("", response_model=ChatResponse)
async def chat_cfo_endpoint(req: ChatRequest) -> ChatResponse:
    """Execute the 4-stage Pre-Push Guardrail Pipeline and return audited response."""
    return await orchestrator.process_chat(req)
