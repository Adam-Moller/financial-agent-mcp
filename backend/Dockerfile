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

RUN pip install --no-cache-dir -e /app/backend

EXPOSE 8000

CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
