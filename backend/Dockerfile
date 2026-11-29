# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci || npm install

COPY frontend/ ./
RUN npm run build
RUN test -f /frontend/dist/index.html && ls -la /frontend/dist

# Stage 2: Python Backend
FROM python:3.12-slim

WORKDIR /app

# Install curl and uv (provides `uvx` for STDIO MCP servers such as mcp-server-plaid)
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates \
    && curl -LsSf https://astral.sh/uv/install.sh | sh \
    && rm -rf /var/lib/apt/lists/*

ENV PATH="/root/.local/bin:${PATH}" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY backend/pyproject.toml /app/backend/pyproject.toml
COPY README.md /app/README.md
COPY backend /app/backend
COPY data /app/data

# Copy built frontend assets from Stage 1 to /app/frontend/dist and /frontend/dist
COPY --from=frontend-builder /frontend/dist /app/frontend/dist
COPY --from=frontend-builder /frontend/dist /frontend/dist
RUN test -f /app/frontend/dist/index.html && ls -la /app/frontend/dist

# Install dependencies directly as specified
RUN pip install --no-cache-dir \
    fastapi \
    "uvicorn[standard]" \
    pydantic \
    pydantic-settings \
    httpx \
    python-multipart \
    pypdf \
    google-genai \
    openai \
    mcp \
    python-dotenv \
    plaid-python

# Install backend package in editable mode or direct install
RUN pip install --no-cache-dir -e /app/backend

EXPOSE 8000

CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
