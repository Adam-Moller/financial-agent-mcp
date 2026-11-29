"""Stage 2 (Barrier 1): Deterministic Python + Pydantic Gatekeeper (`deterministic_guard.py`).

Enforces four non-LLM deterministic invariants before any draft reaches the Compliance & Risk Guard:
1. Session Isolation (`expected_session_id == state.session_id` anti-data-leak check).
2. Zero Credential / Token Leakage (regex scan for Plaid tokens, API keys, secrets).
3. Numeric Anchor Sanity (ensures draft does not claim cash availability exceeding total
   authoritative assets in `SessionState` by orders of magnitude).
4. Multimodal Attachment Security (validates extension allowlist, blocks dangerous executables,
   and enforces the 10MB file size limit).
"""

from pathlib import Path
import re
from datetime import UTC, datetime

from backend.schemas.audit import AttachmentAuditStatus, ChatAttachmentPayload, DeterministicGuardResult
from backend.schemas.session import SessionState

CREDENTIAL_LEAK_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("Plaid Access Token", re.compile(r"access-(?:sandbox|development|production)-[a-zA-Z0-9-]+")),
    ("Plaid Public Token", re.compile(r"public-(?:sandbox|development|production)-[a-zA-Z0-9-]+")),
    ("OpenAI Secret Key", re.compile(r"sk-[a-zA-Z0-9_-]{20,}")),
    ("Google Gemini API Key", re.compile(r"AIza[0-9A-Za-z_-]{30,}")),
    ("Raw Env Secret Assignment", re.compile(r"PLAID_SECRET\s*=\s*\S+", re.IGNORECASE)),
)

ALLOWED_ATTACHMENT_EXTENSIONS: frozenset[str] = frozenset(
    {".pdf", ".csv", ".txt", ".json", ".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm"}
)

PROHIBITED_EXECUTABLE_EXTENSIONS: frozenset[str] = frozenset(
    {".exe", ".bat", ".cmd", ".ps1", ".sh", ".msi", ".dll", ".vbs", ".js", ".jar", ".scr", ".com", ".py", ".php"}
)

MAX_ATTACHMENT_SIZE_BYTES: int = 10 * 1024 * 1024  # 10 MB


class DeterministicGuard:
    """Pure-Python deterministic security, multimodal file gatekeeper, and numerical sanity barrier."""

    def validate_attachment(
        self, attachment: ChatAttachmentPayload | None
    ) -> tuple[bool, AttachmentAuditStatus, list[str]]:
        """Validate attachment extension and size against security policy."""
        if attachment is None:
            return True, "NONE", []

        reasons: list[str] = []
        ext = Path(attachment.filename.lower().strip()).suffix

        if ext in PROHIBITED_EXECUTABLE_EXTENSIONS:
            reasons.append(f"Executable or script extension '{ext}' is strictly prohibited by security policy.")
            return False, "BLOCKED", reasons

        if ext not in ALLOWED_ATTACHMENT_EXTENSIONS:
            reasons.append(
                f"Extension '{ext or 'none'}' is not in the multimodal allowlist "
                f"({', '.join(sorted(ALLOWED_ATTACHMENT_EXTENSIONS))})."
            )
            return False, "BLOCKED", reasons

        if attachment.size_bytes > MAX_ATTACHMENT_SIZE_BYTES:
            reasons.append(
                f"Attachment size ({attachment.size_bytes} bytes) exceeds the 10MB limit ({MAX_ATTACHMENT_SIZE_BYTES} bytes)."
            )
            return False, "BLOCKED", reasons

        return True, "OK", []

    def validate(
        self,
        *,
        expected_session_id: str,
        state: SessionState,
        draft_text: str,
        configured_secrets: tuple[str, ...] = (),
        attachment: ChatAttachmentPayload | None = None,
    ) -> DeterministicGuardResult:
        """Validate session integrity, secret redaction, numeric bounds, and multimodal attachment."""
        blocked_reasons: list[str] = []

        # 1. Anti-data-leak session check
        session_ok = bool(expected_session_id and expected_session_id == state.session_id)
        if not session_ok:
            blocked_reasons.append(
                f"Session mismatch detected (expected={expected_session_id}, state={state.session_id})."
            )

        # 2. Credential / token leakage check
        secrets_clean = True
        for label, pattern in CREDENTIAL_LEAK_PATTERNS:
            if pattern.search(draft_text):
                secrets_clean = False
                blocked_reasons.append(f"Potential credential leak matched pattern: {label}.")

        for raw_secret in configured_secrets:
            cleaned = raw_secret.strip()
            if len(cleaned) >= 8 and cleaned in draft_text:
                secrets_clean = False
                blocked_reasons.append("Exact match of configured server secret detected in draft.")

        # 3. Numeric anchor consistency (guard against wild order-of-magnitude hallucinations)
        numeric_ok = True
        max_plausible_brl = max(
            (
                state.kpis.operating_cash_brl
                + state.kpis.liquidity_reserve_brl
                + state.kpis.investment_allocation_brl
            )
            * 10.0,
            1_000_000.0,
        )
        brl_mentions = re.findall(r"R\$\s*([0-9]{1,3}(?:\.[0-9]{3}){3,}(?:,[0-9]{2})?)", draft_text)
        for raw_num in brl_mentions:
            normalized = float(raw_num.replace(".", "").replace(",", "."))
            if normalized > max_plausible_brl:
                numeric_ok = False
                blocked_reasons.append(
                    f"Implausible BRL figure R$ {raw_num} exceeds 10x authoritative treasury ceiling."
                )

        # 4. Multimodal attachment verification
        att_ok, att_status, att_reasons = self.validate_attachment(attachment)
        if not att_ok:
            blocked_reasons.extend(att_reasons)

        return DeterministicGuardResult(
            passed=session_ok and secrets_clean and numeric_ok and att_ok,
            session_id_verified=session_ok,
            secrets_clean=secrets_clean,
            numeric_anchors_consistent=numeric_ok,
            attachment_verified=att_ok,
            attachment_status=att_status,
            blocked_reasons=blocked_reasons,
            checked_at=datetime.now(UTC),
        )
