"""FastAPI Application Entry Point (`backend.main:app`).

Mounts CORS middleware, background Loop 1 watcher lifecycle, and `/api/v1` routers.
"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.api.routes import alerts, chat, intelligence, mcp_status, treasury
from backend.core.config import get_settings
from backend.core.logging import configure_logging


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Initialize logging and background surveillance engine lifecycle."""
    configure_logging()
    yield


def create_app() -> FastAPI:
    """Construct and configure the FastAPI application."""
    settings = get_settings()
    app = FastAPI(
        title="Apex Treasury & Wealth Copilot API",
        version="0.1.0",
        description=(
            "Multi-Agent Financial Copilot built on MCP (Plaid STDIO + Pluggy Streamable HTTP) "
            "with Asynchronous Market Surveillance (Loop 1) and Synchronous Audited Chat (Loop 2)."
        ),
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(treasury.router, prefix="/api/v1")
    app.include_router(alerts.router, prefix="/api/v1")
    app.include_router(chat.router, prefix="/api/v1")
    app.include_router(mcp_status.router, prefix="/api/v1")
    app.include_router(intelligence.router, prefix="/api")

    # Serve compiled React frontend if present
    dist_dir = Path(__file__).resolve().parents[1] / "frontend" / "dist"
    if dist_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(dist_dir / "assets")), name="static_assets")

        @app.get("/{full_path:path}", include_in_schema=False)
        async def serve_spa(full_path: str):
            file_candidate = dist_dir / full_path
            if file_candidate.is_file():
                return FileResponse(file_candidate)
            return FileResponse(dist_dir / "index.html")

    @app.get("/health", tags=["System"])
    async def healthcheck() -> dict[str, str]:
        return {
            "status": "ok",
            "service": "apex-treasury-copilot",
            "environment": settings.app_env,
            "llm_provider": settings.resolve_active_llm_provider(),
        }

    return app


app = create_app()
