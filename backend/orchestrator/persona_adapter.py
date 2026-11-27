"""Stage 4: Persona & Communication Adapter Agent.

Adapts the APPROVED financial content to the selected user profile
WITHOUT altering any verified numbers or compliance warnings:
- `DIDATICO_EXECUTIVO`: Conversational, clear, intuitive, and pedagogical.
- `TECNICO_QUANT`: Institutional, precise, quantitative, and treasury-focused.
"""

from backend.core.llm_client import LLMGateway
from backend.schemas.audit import PersonaProfile


class PersonaAdapterAgent:
    """Refines audited financial responses into specific communication personas."""

    def __init__(self, llm: LLMGateway) -> None:
        self.llm = llm

    async def adapt(self, approved_text: str, persona: PersonaProfile) -> str:
        """Adapt phrasing and tone without altering audited numbers."""
        if persona == "TECNICO_QUANT":
            system_prompt = """Você é o Persona Adapter do Apex Copilot no MODO TÉCNICO / QUANT / CFO.
Sua missão: Ajustar o texto aprovado para terminologia institucional de Tesouraria Corporativa e Mercado Financeiro (OPEX, CAPEX, Liquidez Imediata, Passivo Circulante, Spreads, Hedge Cambial, Contabilidade de Dupla Entrada Plaid/Bacen).
REGRA SUPREMA: Mantenha todos os números, tabelas e avisos intactos. NUNCA altere um valor em R$ ou US$."""
        else:
            system_prompt = """Você é o Persona Adapter do Apex Copilot no MODO DIDÁTICO / EXECUTIVO.
Sua missão: Apresentar a análise financeira de forma cristalina, amigável, fluida e pedagógica para diretores, empreendedores ou investidores, explicando termos complexos de forma intuitiva.
REGRA SUPREMA: Mantenha todos os números, tabelas e avisos intactos. NUNCA altere um valor em R$ ou US$."""

        return await self.llm.generate_text(
            system_prompt=system_prompt,
            user_prompt=approved_text,
            temperature=0.3,
        )
