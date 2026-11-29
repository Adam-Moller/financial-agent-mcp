"""FastAPI Application Entry Point (`backend.main:app`).

Mounts CORS middleware, background Loop 1 watcher lifecycle, and `/api/v1` routers.
Serves compiled React frontend from frontend/dist.
"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
import logging
import os
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from backend.api.routes import alerts, chat, intelligence, mcp_status, treasury
from backend.core.config import get_settings
from backend.core.logging import configure_logging

logger = logging.getLogger(__name__)


def find_frontend_dist() -> Path | None:
    """Locate the frontend distribution directory across multiple candidate paths."""
    candidates = [
        Path("/app/frontend/dist"),
        Path("/frontend/dist"),
        Path(__file__).resolve().parent.parent / "frontend" / "dist",
        Path.cwd() / "frontend" / "dist",
        Path.cwd() / "dist",
    ]
    for candidate in candidates:
        if (candidate / "index.html").is_file():
            return candidate
    for candidate in candidates:
        if candidate.is_dir():
            return candidate
    return None


def get_diagnostic_info() -> dict[str, Any]:
    """Inspect container directory structure to diagnose missing build assets."""
    def list_dir(p: Path) -> list[str]:
        if not p.exists() or not p.is_dir():
            return [f"<Does not exist: {p}>"]
        try:
            return [f"{item.name}{'/' if item.is_dir() else ''}" for item in p.iterdir()]
        except Exception as e:
            return [f"<Error reading {p}: {e}>"]

    candidates = [
        str(Path("/app/frontend/dist")),
        str(Path("/frontend/dist")),
        str(Path(__file__).resolve().parent.parent / "frontend" / "dist"),
        str(Path.cwd() / "frontend" / "dist"),
        str(Path.cwd() / "dist"),
    ]

    return {
        "status": "error",
        "detail": "Frontend index.html not found",
        "cwd": os.getcwd(),
        "file_location": str(Path(__file__).resolve()),
        "checked_candidates": candidates,
        "app_dir": list_dir(Path("/app")),
        "app_frontend_dir": list_dir(Path("/app/frontend")),
        "cwd_dir": list_dir(Path.cwd()),
        "local_frontend_dir": list_dir(Path(__file__).resolve().parent.parent / "frontend"),
    }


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

    # Mount static assets if assets directory is found at startup
    dist_dir = find_frontend_dist()
    if dist_dir:
        assets_dir = dist_dir / "assets"
        if assets_dir.is_dir():
            app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="static_assets")

    # Unconditional registration of root route
    @app.get("/", include_in_schema=False)
    def serve_root():
        target_dist = find_frontend_dist()
        if target_dist:
            index_path = target_dist / "index.html"
            if index_path.is_file():
                return FileResponse(index_path)
        return JSONResponse(status_code=404, content=get_diagnostic_info())

    # Unconditional registration of SPA catch-all route
    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        # Do not intercept API, docs, or health routes
        if full_path.startswith(("api/", "docs", "redoc", "openapi.json", "health")):
            raise HTTPException(status_code=404, detail="Not Found")

        target_dist = find_frontend_dist()
        if target_dist:
            file_candidate = target_dist / full_path
            if full_path and file_candidate.is_file():
                return FileResponse(file_candidate)
            index_path = target_dist / "index.html"
            if index_path.is_file():
                return FileResponse(index_path)

        return JSONResponse(status_code=404, content=get_diagnostic_info())

    return app


app = create_app()
