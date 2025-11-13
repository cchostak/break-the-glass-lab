"""Service layer for break-glass request workflows."""
from __future__ import annotations

from datetime import datetime, timedelta
import uuid
from typing import List, Optional

from fastapi import HTTPException, status
from fastapi.concurrency import run_in_threadpool
from fastapi.encoders import jsonable_encoder
from opensearchpy import OpenSearch

from ..config import get_settings
from ..models import BreakGlassRequest, BreakGlassRequestCreate, RequestStatus

settings = get_settings()


async def create_request(
    client: OpenSearch, payload: BreakGlassRequestCreate
) -> BreakGlassRequest:
    """Persist a new break-glass request."""
    now = datetime.utcnow()
    request_id = str(uuid.uuid4())
    document = {
        "id": request_id,
        **payload.dict(),
        "status": RequestStatus.pending.value,
        "created_at": now.isoformat(),
        "updated_at": now.isoformat(),
        "expires_at": (now + timedelta(minutes=payload.duration_minutes)).isoformat(),
    }

    def _index() -> None:
        client.index(
            index=settings.opensearch_index,
            id=request_id,
            body=document,
            refresh=True,
        )

    await run_in_threadpool(_index)
    return BreakGlassRequest(**document)


async def list_requests(
    client: OpenSearch, status_filter: Optional[RequestStatus] = None
) -> List[BreakGlassRequest]:
    """Return break-glass requests optionally filtered by status."""
    query = {"match_all": {}}
    if status_filter:
        query = {"term": {"status": status_filter.value}}

    def _search():
        return client.search(
            index=settings.opensearch_index,
            body={"query": query, "sort": [{"created_at": {"order": "desc"}}]},
        )

    response = await run_in_threadpool(_search)
    hits = response.get("hits", {}).get("hits", [])
    return [BreakGlassRequest(**hit["_source"]) for hit in hits]


async def _get_request(client: OpenSearch, request_id: str) -> BreakGlassRequest:
    def _getter():
        return client.get(index=settings.opensearch_index, id=request_id)

    try:
        response = await run_in_threadpool(_getter)
    except Exception as exc:  # noqa: BLE001 - opensearch raises transport errors
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Request not found"
        ) from exc
    return BreakGlassRequest(**response["_source"])


async def get_request(client: OpenSearch, request_id: str) -> BreakGlassRequest:
    """Expose single request retrieval."""
    return await _get_request(client, request_id)


async def update_request_state(
    client: OpenSearch,
    request_id: str,
    new_status: RequestStatus,
    approver: str,
    decision_comment: Optional[str] = None,
) -> BreakGlassRequest:
    """Update a request with a terminal state."""
    request = await _get_request(client, request_id)
    now = datetime.utcnow()
    request.status = new_status
    request.approver = approver
    request.decision_comment = decision_comment
    request.updated_at = now
    if new_status == RequestStatus.approved:
        request.approved_at = now

    payload = jsonable_encoder(request)

    def _update():
        client.index(
            index=settings.opensearch_index,
            id=request_id,
            body=payload,
            refresh=True,
        )

    await run_in_threadpool(_update)
    return request
