"""Structured logging with automatic credential redaction."""

import logging
import re

SECRET_PATTERNS: tuple[re.Pattern[str], ...] = (
    re.compile(r"(access-sandbox-[a-zA-Z0-9-]+)"),
    re.compile(r"(public-sandbox-[a-zA-Z0-9-]+)"),
    re.compile(r"(sk-[a-zA-Z0-9_-]{20,})"),
    re.compile(r"(AIza[0-9A-Za-z_-]{30,})"),
)


class SecretRedactionFilter(logging.Filter):
    """Redacts known token/key patterns before any log record leaves the process."""

    def filter(self, record: logging.LogRecord) -> bool:
        msg = record.getMessage()
        for pattern in SECRET_PATTERNS:
            msg = pattern.sub("[REDACTED_SECRET]", msg)
        record.msg = msg
        record.args = ()
        return True


def configure_logging(level: int = logging.INFO) -> None:
    """Configure root logger with timestamps and secret redaction."""
    handler = logging.StreamHandler()
    handler.addFilter(SecretRedactionFilter())
    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S",
    )
    handler.setFormatter(formatter)

    root = logging.getLogger()
    root.handlers.clear()
    root.setLevel(level)
    root.addHandler(handler)
