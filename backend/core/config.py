"""Centralized application settings with strict secret encapsulation.

All sensitive credentials (`PLAID_SECRET`, `GEMINI_API_KEY`, `OPENAI_API_KEY`)
are stored as Pydantic `SecretStr` fields so they are never exposed in logs,
tracebacks, or serialized API responses.
"""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "data"


class Settings(BaseSettings):
    """Typed environment configuration for Apex Treasury & Wealth Copilot."""

    model_config = SettingsConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # Server
    app_env: Literal["development", "staging", "production", "test"] = "development"
    app_host: str = "0.0.0.0"
    app_port: int = 8000
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Plaid Sandbox MCP
    plaid_client_id: str = Field(default="")
    plaid_secret: SecretStr = Field(default=SecretStr(""))
    plaid_env: Literal["sandbox", "development", "production"] = "sandbox"
    plaid_default_institution_id: str = "ins_109508"

    # Pluggy Open Finance Brazil MCP (Streamable HTTP)
    pluggy_mcp_url: str = "https://mcp.pluggy.ai/mcp"

    # Declared FX & Accounting Normalization
    declared_usd_brl_rate: float = Field(default=5.85, gt=0)
    declared_fx_source: str = "PTAX Referencial Demonstrativa (Sandbox)"

    # LLM Multi-Provider Configuration
    llm_provider: Literal["auto", "gemini", "openai", "fallback"] = "auto"
    gemini_api_key: SecretStr = Field(default=SecretStr(""))
    gemini_model: str = "gemini-3.1-flash-lite"
    openai_api_key: SecretStr = Field(default=SecretStr(""))
    openai_model: str = "gpt-4o-mini"

    # Loop 1 & Loop 2 Guardrail Parameters
    market_watcher_interval_seconds: int = Field(default=300, ge=15)
    max_auditor_retries: int = Field(default=2, ge=0, le=5)

    @property
    def cors_origin_list(self) -> list[str]:
        """Return parsed list of allowed CORS origins."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def market_intelligence_path(self) -> Path:
        """Path to Loop 1 consolidated market intelligence JSON."""
        return DATA_DIR / "market_intelligence.json"

    @property
    def proactive_alerts_path(self) -> Path:
        """Path to Loop 1 proactive alerts feed JSON."""
        return DATA_DIR / "proactive_alerts.json"

    def resolve_active_llm_provider(self) -> Literal["gemini", "openai", "fallback"]:
        """Determine which LLM provider has valid credentials configured."""
        gemini_key = self.gemini_api_key.get_secret_value().strip()
        openai_key = self.openai_api_key.get_secret_value().strip()

        if self.llm_provider == "gemini" and gemini_key:
            return "gemini"
        if self.llm_provider == "openai" and openai_key:
            return "openai"
        if self.llm_provider == "auto":
            if gemini_key and not gemini_key.startswith("your_"):
                return "gemini"
            if openai_key and not openai_key.startswith("your_"):
                return "openai"
        return "fallback"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached singleton Settings instance."""
    return Settings()
