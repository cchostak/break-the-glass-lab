# Break the Glass

Temporary elevation workflow for multi-cloud environments. Engineers can request time-bound roles, and security reviewers can approve or reject them with an auditable trail stored in OpenSearch.

## Stack

- **Frontend**: Next.js 14 (App Router) + Chakra UI for responsive UI.
- **Backend**: FastAPI service that orchestrates break-glass requests.
- **Search/Audit Store**: OpenSearch 2.11 keeps track of every request and decision.
- **Containerization**: Individual Dockerfiles per frontend/backend plus a `docker-compose.yml` for end-to-end testing.

## Architecture

1. Frontend sends CRUD operations to the FastAPI service (`/api/requests` namespace).
2. FastAPI persists and queries request documents inside the `break_glass_requests` OpenSearch index.
3. Approved decisions are instantly reflected in the dashboard so security teams can monitor status in real time.

```
Next.js UI ──► FastAPI ──► OpenSearch
        ▲            │
        └────────────┘ (websocket-free polling, easy to extend later)
```

## Frontend routes

- `/` - landing page with paths for each persona.
- `/request` - engineer workflow to submit a break-glass form and watch approval status. Polls the backend automatically and reveals CLI commands when approved.
- `/admin` - reviewer queue to approve/reject and copy CLI-ready credentials for requesters.

## Prerequisites

- Docker Desktop (for the easiest path) or
- Python 3.11+ and Node 20+ if you want to run services locally.

## Running with Docker

```bash
make docker-up         # builds images and starts frontend, backend, and OpenSearch
make docker-down       # stops containers
```

Services exposed locally:

- Frontend: http://localhost:3000
- Backend: http://localhost:8000/docs
- OpenSearch: http://localhost:9200 (security plugin disabled for local dev)

## Local Development (without Docker)

```bash
make backend-install
make frontend-install
```

Then run the apps in separate terminals:

```bash
make backend-dev   # http://localhost:8000
make frontend-dev  # http://localhost:3000
```

Set `OPENSEARCH_HOST` (defaults to `http://localhost:9200`) if you already have a cluster.

## API Overview

| Method | Endpoint                       | Description                     |
| ------ | ------------------------------ | ------------------------------- |
| POST   | `/api/requests`                | Create a new break-glass entry. |
| GET    | `/api/requests?status=pending` | List requests optionally filtered by status. |
| POST   | `/api/requests/{id}/approve`   | Approve a request with comment + approver identity. |
| POST   | `/api/requests/{id}/reject`    | Reject a request with comment + approver identity. |

All payloads/response schemas live in `backend/app/models.py`.

## Configuration

Environment variables (see `backend/app/config.py` for defaults):

| Variable             | Purpose                                            |
| -------------------- | --------------------------------------------------- |
| `PROJECT_NAME`       | FastAPI title.                                      |
| `OPENSEARCH_HOST`    | URL for the OpenSearch cluster.                     |
| `OPENSEARCH_USERNAME` / `OPENSEARCH_PASSWORD` | Optional basic auth creds. |
| `CORS_ORIGINS`       | Comma-separated list of allowed origins.            |

Frontend reads `NEXT_PUBLIC_API_URL` to know where the backend lives (set automatically in Docker).

## Next Steps

- Hook up an identity provider (Okta, Azure AD) for requester/approver verification.
- Add notification workflows (Slack/Teams) for approvals.
- Enforce automatic expiration by scheduling workers that transition approved requests to expired when the TTL lapses.
