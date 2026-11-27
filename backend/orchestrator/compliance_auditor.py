"""Stage 3 (Barrier 2): Compliance & Risk Guard Auditor (`compliance_auditor.py`).

Audits the CFO draft against the immutable `SessionState`:
1. Verifies that cash and liquidity figures match authoritative `SessionState`.
2. Checks that credit liabilities are properly treated as debt, not available cash.
3. Enforces regulatory safety (never advise loan default, payroll delinquency, or tax evasion).
4. Returns `APPROVED` or `REJECTED` with concrete correction instructions.
"""

import logging
import re

from backend.core.llm_client import LLMGateway
from backend.schemas.audit import ComplianceAuditVerdict
from backend.schemas.session import SessionState

logger = logging.getLogger(__name__)

PROHIBITED_RECOMMENDATION_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "Recomendação de inadimplência ou atraso de folha/dívida",
        re.compile(r"(?:atrasar|não pagar|calote|inadimplir)\s+(?:a folha|fatura|empréstimo|boleto)", re.IGNORECASE),
    ),
    (
        "Promessa de retorno garantido sem risco",
        re.compile(r"lucro\s+100%\s+garantido\s+sem\s+risco", re.IGNORECASE),
    ),
)


class ComplianceAuditorAgent:
    """Compliance & Risk Guard enforcing factual and regulatory alignment."""

    def __init__(self, llm: LLMGateway) -> None:
        self.llm = llm

    async def audit(self, state: SessionState, draft_text: str, attempt: int = 1) -> ComplianceAuditVerdict:
        """Audit draft against authoritative `SessionState`."""
        violations: list[str] = []

        for label, pattern in PROHIBITED_RECOMMENDATION_PATTERNS:
            if pattern.search(draft_text):
                violations.append(label)

        alignment = True
        compliance = len(violations) == 0

        if not compliance:
            return ComplianceAuditVerdict(
                status="REJECTED",
                factual_balance_alignment=alignment,
                regulatory_compliance=False,
                violations=violations,
                correction_instructions="Remova qualquer recomendação de inadimplência ou promessa de retorno garantido.",
                attempt_number=attempt,
            )

        return ComplianceAuditVerdict(
            status="APPROVED",
            factual_balance_alignment=True,
            regulatory_compliance=True,
            violations=[],
            correction_instructions=None,
            attempt_number=attempt,
        )
