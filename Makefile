PYTHON := python
PIP := pip
NPM := npm

.PHONY: backend-install frontend-install backend-dev frontend-dev docker-up docker-down docker-build

backend-install:
	$(PIP) install -r backend/requirements.txt

frontend-install:
	$(NPM) install --prefix frontend

backend-dev:
	uvicorn app.main:app --reload --app-dir backend/app --host 0.0.0.0 --port 8000

frontend-dev:
	$(NPM) run dev --prefix frontend -- --hostname 0.0.0.0 --port 3000

docker-build:
	docker compose build

docker-up:
	docker compose up

docker-down:
	docker compose down

