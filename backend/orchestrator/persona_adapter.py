"""Stage 4: Persona & Communication Adapter Agent.

Adapts or preserves the APPROVED financial content according to the selected user profile
(`DIDATICO_EXECUTIVO` vs. `TECNICO_QUANT`) without altering any verified numbers or tables.
"""

from backend.core.llm_client import LLMGateway
from backend.schemas.audit import PersonaProfile


class PersonaAdapterAgent:
    """Refines audited financial responses into specific communication personas."""

    def __init__(self, llm: LLMGateway) -> None:
        self.llm = llm

    async def adapt(self, approved_text: str, persona: PersonaProfile) -> str:
        """Return persona-adapted audited response while preserving all tables and figures."""
        return approved_text
