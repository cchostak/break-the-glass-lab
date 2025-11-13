"""OpenSearch client helpers."""
from __future__ import annotations

from opensearchpy import OpenSearch

from .config import get_settings


def build_client() -> OpenSearch:
    """Instantiate an OpenSearch client from settings."""
    settings = get_settings()
    http_auth = None
    if settings.opensearch_username and settings.opensearch_password:
        http_auth = (settings.opensearch_username, settings.opensearch_password)
    return OpenSearch(
        hosts=[settings.opensearch_host],
        http_auth=http_auth,
        use_ssl=settings.opensearch_host.startswith("https"),
        verify_certs=False,
    )


def ensure_index(client: OpenSearch) -> None:
    """Create the index with a schema if it does not exist."""
    settings = get_settings()
    index = settings.opensearch_index
    if client.indices.exists(index=index):
        return

    client.indices.create(
        index=index,
        body={
            "settings": {"number_of_shards": 1, "number_of_replicas": 0},
            "mappings": {
                "properties": {
                    "requester": {"type": "keyword"},
                    "cloud_provider": {"type": "keyword"},
                    "account_id": {"type": "keyword"},
                    "project": {"type": "keyword"},
                    "requested_role": {"type": "keyword"},
                    "duration_minutes": {"type": "integer"},
                    "reason": {"type": "text"},
                    "status": {"type": "keyword"},
                    "created_at": {"type": "date"},
                    "updated_at": {"type": "date"},
                    "approved_at": {"type": "date"},
                    "expires_at": {"type": "date"},
                    "approver": {"type": "keyword"},
                    "decision_comment": {"type": "text"},
                }
            },
        },
    )
