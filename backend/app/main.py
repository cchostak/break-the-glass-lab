"""FastAPI entrypoint for the break-the-glass service."""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .opensearch_client import build_client, ensure_index
from .routers import requests as requests_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create a shared OpenSearch client for the lifespan of the API."""
    client = build_client()
    ensure_index(client)
    app.state.opensearch_client = client
    yield
    client.close()


settings = get_settings()
app = FastAPI(title=settings.project_name, lifespan=lifespan)

allowed_origins = [origin.strip() for origin in settings.cors_origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(requests_router.router)


@app.get("/healthz")
async def healthcheck() -> dict[str, str]:
    """Simple readiness endpoint."""
    return {"status": "ok"}

