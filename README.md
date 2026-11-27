# CareerLens

A small search engine for junior, intern, and remote tech jobs. See `plan.md` for the full plan.

## Requirements

- Node.js 20+
- Docker (for PostgreSQL)

## Setup

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Install packages
cd apps/api
npm install

# 3. Create your .env file
cp .env.example .env

# 4. Create the tables
npm run db:migrate

# 5. Fetch the first jobs (Phase 1 goal: 100+ jobs)
npm run ingest
```

## Check your data

```bash
npm run db:studio        # opens a web page to browse the tables
```

Or with psql:

```bash
docker exec -it careerlens-db psql -U careerlens -c "SELECT count(*) FROM jobs;"
docker exec -it careerlens-db psql -U careerlens -c "SELECT source, status, jobs_fetched, jobs_saved, error FROM ingestion_runs ORDER BY started_at DESC LIMIT 5;"
```

## Before you run ingestion

Open `docs/sources.md` and read Remotive's current terms and API docs. Fill in the checklist first.
Do not run ingestion more often than the source allows.

## Current phase

Phase 0 and Phase 1 of `plan.md`: database, first adapter (Remotive), saving jobs.
