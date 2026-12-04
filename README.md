# CareerLens

**See opportunities. Discover your next career.**

CareerLens is a small search engine for **tech jobs and internships**, built for students, fresh graduates and junior developers. It collects jobs from public sources, cleans and organizes them, and puts **beginner-friendly roles first**.

> Status: work in progress (portfolio project).

## Why CareerLens

Most job sites show far more senior roles than beginner ones. CareerLens tries to answer one question well: *"Which of these jobs can I actually apply for?"*

- **Junior-first ranking:** interns, entry-level and junior roles rank higher.
- **Honest labels:** a level badge is shown only when we are confident. Remote jobs are marked *worldwide*, *region limited* or *unknown*, because "remote" does not always mean "open to everyone".
- **No duplicates:** the same job from two sources shows once, with links to both.
- **Fresh results:** closed jobs are removed safely (see "How it works").

## Features

- Keyword search with PostgreSQL full-text search
- Filters: experience level, remote, worldwide-only, job type, location, skills
- Sort by best match or newest
- Job details page with a link to the original posting
- Automatic job collection every 6 hours
- Shareable search URLs

## How it works

```
Public job APIs  ->  Ingestion  ->  Cleaning & detection  ->  PostgreSQL  ->  Search API  ->  React website
```

1. **Ingestion:** adapters fetch jobs from each source (one adapter file per source).
2. **Detection:** simple, tested rules find the experience level (with a confidence value), remote scope and skills.
3. **Duplicates:** same company + very similar title + compatible location are merged. Junior/senior versions of a role are never merged. When unsure, both jobs are kept.
4. **Safe expiry:** a job is marked expired only after it is missing from 3 successful fetches in a row, and only if it should have appeared in the feed. A failed fetch never expires anything.
5. **Search:** `score = text relevance + level boost (x confidence) + freshness boost`. Old jobs are not hidden, they only rank lower.

## Tech stack

| Part | Technology |
|------|------------|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Query, React Router |
| Backend | Node.js, Express, TypeScript, Zod |
| Database | PostgreSQL, Drizzle ORM |
| Search | PostgreSQL full-text search |
| Scheduling | node-cron |
| Tests | Vitest |
| Local database | Docker |

## Getting started

**You need:** Node.js 20 or newer, and Docker Desktop.

```bash
# 1. Start the database (from the project root)
docker compose up -d

# 2. Set up the backend
cd apps/api
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run db:migrate

# 3. Fetch the first jobs
npm run ingest

# 4. Start the backend (port 3000)
npm run dev
```

In a second terminal:

```bash
# 5. Start the website (port 5173)
cd apps/web
npm install
npm run dev
```

Open http://localhost:5173

## Environment variables (`apps/api/.env`)

| Name | Meaning | Default |
|------|---------|---------|
| `DATABASE_URL` | PostgreSQL connection string | none (required) |
| `CONTACT_EMAIL` | Your email, sent in the User-Agent so sources can contact you | empty |
| `PORT` | API port | `3000` |
| `CORS_ORIGIN` | Website address allowed to call the API | `http://localhost:5173` |
| `NODE_ENV` | Set to `production` when hosted | `development` |
| `RATE_LIMIT_PER_MINUTE` | API requests allowed per minute per visitor | `120` |
| `ENABLE_SCHEDULER` | `true` = fetch jobs automatically | `false` |
| `INGEST_CRON` | When to fetch (cron format) | `0 */6 * * *` |

## Scripts (`apps/api`)

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the API with auto-reload |
| `npm start` | Start the API (for hosting) |
| `npm run ingest` | Fetch jobs from all sources once (safe mode applies); exits nonzero if a source or deduplication fails |
| `npm run accuracy:sample` | Export a random CSV sample for manual accuracy review |
| `npm run reprocess` | Re-run level/remote/skill detection on saved jobs (no network) |
| `npm run dedupe` | Recompute duplicates |
| `npm run db:generate` / `db:migrate` | Create / apply database migrations |
| `npm test` | Run the tests |
| `npm run typecheck` | Check TypeScript |

## Project structure

```
careerlens/
  docker-compose.yml
  plan.md
  docs/                 sources and decisions
  apps/
    api/                Express API + ingestion + scheduler
      src/ingestion/    adapters, detection, dedupe, expiry, scheduler
      src/services/     search
      src/routes/       API routes
      src/db/           schema and migrations
    web/                React website
```

## Data sources and credit

Jobs come from public APIs. Every job links back to its original posting, and the source is always shown.

- [Remotive](https://remotive.com): remote jobs. Their terms ask for a link back, and forbid republishing their jobs on other job sites and using them to collect sign-ups.
- [Arbeitnow](https://www.arbeitnow.com): jobs in Europe, with remote options. Free public API, please do not abuse it.

**Safe fetching:** one run at most every 6 hours per source, pauses between pages, and no retry when a source answers 403 or 429. Details are in `docs/sources.md`.

Before a public launch, confirm with Arbeitnow that its API terms cover this public listing use; the terms require a link back but do not detail redistribution permission.

## Testing

```bash
cd apps/api
npm test
```

The tests cover level detection, remote scope, skill extraction, the tech filter, duplicates, expiry rules, the adapters and the scheduler.

## Roadmap

- Deployment
- More sources (Greenhouse and Lever company boards)
- Saved jobs and accounts (search and listings stay public)
- Email or Telegram alerts

## Deployment

CareerLens can run as one Node service that serves the built React website and the Express API, plus a hosted PostgreSQL database.

1. Create a PostgreSQL database with your hosting provider and save its connection string as `DATABASE_URL`.
2. Build the website and install the API dependencies from the repository root:

   ```bash
   cd apps/web && npm ci && npm run build
   cd ../api && npm ci
   ```

3. Configure the API service with `NODE_ENV=production`, `DATABASE_URL`, `CORS_ORIGIN` set to the public site origin, and a provider-assigned `PORT`. Set `CONTACT_EMAIL` so source providers can reach you.
4. Run database migrations as a release step from `apps/api` with `npm run db:migrate`, then start the service with `npm start`. The API serves `apps/web/dist` when that build exists.
5. Enable `ENABLE_SCHEDULER=true` only on one running instance. If the web service has multiple replicas, keep its scheduler off and run ingestion from a single scheduled worker instead.

Use the hosting provider's secret manager for database credentials. Do not deploy the local Docker Compose password as a production credential. Check `/api/health`, run an initial ingestion, and review its source attribution and job eligibility before sharing the public URL.

For candidate data sources beyond the current two, see [the source shortlist](docs/source-candidates.md). Current provider rules are recorded in [Data Sources](docs/sources.md). Measure classifier accuracy using the [manual review workflow](docs/accuracy-review.md).

## Disclaimer

CareerLens collects listings from other websites. Always check the original posting and your eligibility before applying.
