"""FastAPI Application Entry Point (`backend.main:app`).

Mounts CORS middleware, background Loop 1 watcher lifecycle, and `/api/v1` routers.
Serves compiled React frontend from frontend/dist.
"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.api.routes import alerts, chat, intelligence, mcp_status, treasury
from backend.core.config import get_settings
from backend.core.logging import configure_logging

logger = logging.getLogger(__name__)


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

    @app.get("/health", tags=["System"])
    async def healthcheck() -> dict[str, str]:
        return {
            "status": "ok",
            "service": "apex-treasury-copilot",
            "environment": settings.app_env,
            "llm_provider": settings.resolve_active_llm_provider(),
        }

    # Resolve frontend distribution directory
    dist_dir = Path(__file__).resolve().parent.parent / "frontend" / "dist"
    if not dist_dir.exists():
        fallback_dir = Path("/app/frontend/dist")
        if fallback_dir.exists():
            dist_dir = fallback_dir

    if dist_dir.exists():
        logger.info("Serving frontend from static dist directory: %s", dist_dir)
        assets_dir = dist_dir / "assets"
        if assets_dir.exists():
            app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="static_assets")

        @app.get("/", include_in_schema=False)
        def serve_root():
            index_file = dist_dir / "index.html"
            if index_file.is_file():
                return FileResponse(index_file)
            raise HTTPException(status_code=404, detail="Frontend index.html not found")

        @app.get("/{full_path:path}", include_in_schema=False)
        def serve_spa(full_path: str):
            # Do not intercept API, docs, or health routes
            if full_path.startswith(("api/", "docs", "redoc", "openapi.json", "health")):
                raise HTTPException(status_code=404, detail="Not Found")
            file_candidate = dist_dir / full_path
            if full_path and file_candidate.is_file():
                return FileResponse(file_candidate)
            index_file = dist_dir / "index.html"
            if index_file.is_file():
                return FileResponse(index_file)
            raise HTTPException(status_code=404, detail="Frontend index.html not found")
    else:
        logger.warning("Frontend dist directory not found: %s", dist_dir)

    return app


app = create_app()
