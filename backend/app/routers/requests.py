"""Request router definitions."""
from __future__ import annotations

from fastapi import APIRouter, Depends, Query, Request
from opensearchpy import OpenSearch
from pydantic import BaseModel

from ..models import BreakGlassRequest, BreakGlassRequestCreate, RequestStatus
from ..services import requests as request_service

router = APIRouter(prefix="/api/requests", tags=["requests"])


def get_opensearch_client(request: Request) -> OpenSearch:
    """Return the shared OpenSearch client from the FastAPI app state."""
    return request.app.state.opensearch_client


@router.post("", response_model=BreakGlassRequest, status_code=201)
async def create_request(
    payload: BreakGlassRequestCreate,
    client: OpenSearch = Depends(get_opensearch_client),
) -> BreakGlassRequest:
    """Create and persist a new break-glass request."""
    return await request_service.create_request(client, payload)


@router.get("", response_model=list[BreakGlassRequest])
async def list_requests(
    status: RequestStatus | None = Query(
        default=None, description="Filter results by status"
    ),
    client: OpenSearch = Depends(get_opensearch_client),
) -> list[BreakGlassRequest]:
    """List stored requests."""
    return await request_service.list_requests(client, status)


@router.get("/{request_id}", response_model=BreakGlassRequest)
async def get_request(
    request_id: str,
    client: OpenSearch = Depends(get_opensearch_client),
) -> BreakGlassRequest:
    """Fetch a single request by id."""
    return await request_service.get_request(client, request_id)


class Decision(BaseModel):
    approver: str
    comment: str | None = None


@router.post("/{request_id}/approve", response_model=BreakGlassRequest)
async def approve_request(
    request_id: str,
    decision: Decision,
    client: OpenSearch = Depends(get_opensearch_client),
) -> BreakGlassRequest:
    """Mark a request as approved."""
    return await request_service.update_request_state(
        client, request_id, RequestStatus.approved, decision.approver, decision.comment
    )


@router.post("/{request_id}/reject", response_model=BreakGlassRequest)
async def reject_request(
    request_id: str,
    decision: Decision,
    client: OpenSearch = Depends(get_opensearch_client),
) -> BreakGlassRequest:
    """Mark a request as rejected."""
    return await request_service.update_request_state(
        client, request_id, RequestStatus.rejected, decision.approver, decision.comment
    )
