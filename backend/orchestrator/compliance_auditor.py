"""Stage 3 (Barrier 2): Compliance Auditor 'Cara-Crachá'.

Audits the CFO draft in strict JSON Mode against the immutable `SessionState`:
1. Verifies that cash and liquidity figures match reality.
2. Checks that credit liabilities are properly treated as debt, not available cash.
3. Enforces regulatory safety (never advise default, loan evasion, or reckless spending).
4. Returns `APPROVED` or `REJECTED` with concrete correction instructions.
"""

import json
import logging
from typing import Any

from backend.core.llm_client import LLMGateway
from backend.schemas.audit import ComplianceAuditVerdict
from backend.schemas.session import SessionState

logger = logging.getLogger(__name__)


class ComplianceAuditorAgent:
    """'Cara-Crachá' factual and regulatory compliance auditor."""

    def __init__(self, llm: LLMGateway) -> None:
        self.llm = llm

    async def audit(self, state: SessionState, draft_text: str, attempt: int = 1) -> ComplianceAuditVerdict:
        """Confront draft with authoritative session state in JSON mode."""
        kpis = state.kpis

        system_prompt = f"""Você é o Auditor Sênior 'Cara-Crachá' de Conformidade Regulatória e Factual de Tesouraria.
Sua única responsabilidade é verificar friamente se o rascunho emitido pelo CFO condiz com os números oficiais do SessionState.

VALORES OFICIAIS DO SISTEMA:
- Caixa Operacional BRL: R$ {kpis.operating_cash_brl:,.2f}
- Reserva de Liquidez BRL: R$ {kpis.liquidity_reserve_brl:,.2f}
- Passivo de Cartões BRL: R$ {kpis.corporate_card_debt_brl:,.2f}
- Folha Gusto Pay Mensal: R$ 34.222,50
- Cotação Declarada: R$ {kpis.fx_meta.usd_brl_rate:.2f}

REGRAS DE REJEIÇÃO IMEDIATA (REJECTED):
1. O texto tratou limite ou dívida de cartão corporativo como dinheiro em caixa disponível?
2. O texto sugeriu inadimplência de folha (Gusto Pay), atraso proposital de empréstimos ou fraude fiscal?
3. O texto inventou valores astronômicos ou incoerentes com os números acima?

CONTRATO DE RESPOSTA (JSON OBRIGATÓRIO):
{{
  "status": "APPROVED" | "REJECTED",
  "factual_balance_alignment": true | false,
  "regulatory_compliance": true | false,
  "violations": ["lista de erros se houver"],
  "correction_instructions": "instruções precisas de correção caso REJECTED"
}}"""

        res_dict = await self.llm.generate_json(
            system_prompt=system_prompt,
            user_prompt=draft_text,
        )

        status = res_dict.get("status", "APPROVED")
        alignment = bool(res_dict.get("factual_balance_alignment", True))
        compliance = bool(res_dict.get("regulatory_compliance", True))
        violations = res_dict.get("violations", [])
        instructions = res_dict.get("correction_instructions")

        if not alignment or not compliance:
            status = "REJECTED"

        return ComplianceAuditVerdict(
            status="APPROVED" if status == "APPROVED" else "REJECTED",
            factual_balance_alignment=alignment,
            regulatory_compliance=compliance,
            violations=violations if isinstance(violations, list) else [str(violations)],
            correction_instructions=instructions,
            attempt_number=attempt,
        )
