<p align="center">
  <img src="Images%20and%20videos/CareerLens_%20Discover%20Your%20Next%20Career%281%29.png" alt="CareerLens — Discover Your Next Career" width="100%" />
</p>

# CareerLens

**See opportunities. Discover your next career.**

**[Try CareerLens live](https://careerlens-frontend-o1an.onrender.com/)**

CareerLens is a simple job search website for **tech jobs and internships**. It is built for students, fresh graduates, and junior developers who want to find their first or next role.

It gathers jobs from public sources, cleans up the information, and shows **beginner-friendly roles first**, so you spend less time scrolling past senior jobs you cannot apply for.

> This project is still a work in progress. It is a portfolio project, not a finished product.

## What makes CareerLens different?

Most job sites are full of senior roles. CareerLens focuses on one question: **"Which of these jobs can I actually apply for?"**

- **Junior jobs come first.** Internships, entry-level, and junior roles get a boost in the results.
- **Honest labels.** We only show an experience badge when we are confident about it. Remote jobs are marked as *worldwide*, *region limited*, or *unknown*, because "remote" does not always mean "anyone can apply".
- **No duplicates.** If the same job appears on two websites, you see it once, with links to both.
- **Fresh listings.** Jobs that are no longer available are removed carefully, so old results do not pile up.

## Features

- Search jobs by keyword
- Filter by experience level, remote work, job type, location, and skills
- Sort results by best match or newest
- Open a job page and apply on the original website
- Share any search with a link
- New jobs are fetched automatically every 6 hours

## How it works

```text
Public job APIs  ->  Fetch jobs  ->  Clean and label  ->  PostgreSQL  ->  Search API  ->  React website
```

1. **Fetch:** a separate adapter collects jobs from each source.
2. **Label:** simple, tested rules guess the experience level, remote scope, and skills. Each guess has a confidence level.
3. **Remove duplicates:** the same company, a very similar title, and a compatible location are treated as one job. A junior role and a senior role are never merged.
4. **Expire safely:** a job is marked as expired only after it is missing from 3 successful fetches in a row. A failed fetch never expires anything.
5. **Rank:** search results combine text relevance, a boost for junior roles, and a boost for fresh jobs. Old jobs are not hidden, they just rank lower.

## Built with

| Part | Technology |
|------|------------|
| Website | React, TypeScript, Vite, Tailwind CSS, React Query, React Router |
| API | Node.js, Express, TypeScript, Zod |
| Database | PostgreSQL, Drizzle ORM |
| Search | PostgreSQL full-text search |
| Scheduling | node-cron |
| Tests | Vitest |
| Local database | Docker |

## Run it on your computer

**What you need:**

- Node.js 20 or newer
- Docker Desktop (for the local database)

### 1. Start the database

From the project root:

```bash
docker compose up -d
```

### 2. Set up and start the API

```bash
cd apps/api
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run db:migrate
npm run ingest
npm run dev
```

The API now runs at **http://localhost:3000**.

### 3. Start the website

Open a second terminal:

```bash
cd apps/web
npm install
npm run dev
```

The website now runs at **http://localhost:5173**. Open that address in your browser.

### Want a quick check?

Open http://localhost:3000/api/health. You should see something like:

```json
{ "status": "ok", "database": "ok" }
```

## Settings (`apps/api/.env`)

| Name | What it means | Default |
|------|---------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | none (required) |
| `CONTACT_EMAIL` | Your email. It is sent to job sources so they can contact you. | empty |
| `PORT` | Port the API runs on | `3000` |
| `CORS_ORIGIN` | Website address allowed to call the API | `http://localhost:5173` |
| `NODE_ENV` | Set to `production` when hosting | `development` |
| `RATE_LIMIT_PER_MINUTE` | API requests allowed per visitor per minute | `120` |
| `ENABLE_SCHEDULER` | `true` = fetch new jobs automatically | `false` |
| `INGEST_CRON` | When to fetch jobs (cron format) | `0 */6 * * *` |

## Useful API commands

Run these inside `apps/api`:

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the API and reload it when files change |
| `npm start` | Start the API normally (used when hosting) |
| `npm run ingest` | Fetch jobs from all sources once |
| `npm run accuracy:sample` | Export a random CSV sample so you can review how accurate the labels are |
| `npm run reprocess` | Re-run the level, remote, and skill detection on saved jobs (no internet needed) |
| `npm run dedupe` | Recalculate duplicates |
| `npm run db:generate` | Create a new database migration |
| `npm run db:migrate` | Apply database migrations |
| `npm test` | Run the tests |
| `npm run typecheck` | Check TypeScript |

## Project structure

```text
careerlens/
  docker-compose.yml     Local PostgreSQL database
  plan.md                The original project plan
  docs/                  Notes about sources and design decisions
  apps/
    api/                 The backend
      src/ingestion/     Fetchers, detection rules, duplicates, expiry, scheduler
      src/services/      Search logic
      src/routes/        API routes
      src/db/            Database schema and migrations
    web/                 The React website
  Images and videos/     Logos and the project banner
```

## Where the jobs come from

Jobs come from public APIs. Every listing links back to its original posting, and the source is always shown.

- [Remotive](https://remotive.com): remote jobs. Their terms ask for a link back and do not allow republishing their jobs on other job sites or using them to collect sign-ups.
- [Arbeitnow](https://www.arbeitnow.com): jobs in Europe, including remote roles. It is a free public API, so please do not abuse it.

**We fetch gently:** at most once every 6 hours per source, with pauses between pages, and no retries after a 403 or 429 response. More details are in [`docs/sources.md`](docs/sources.md).

Before a public launch, confirm with Arbeitnow that its API terms allow this kind of public listing. Their terms require a link back but do not clearly explain redistribution.

## Tests

```bash
cd apps/api
npm test
```

The tests cover level detection, remote scope, skill extraction, the tech filter, duplicates, expiry rules, the adapters, and the scheduler.

## Deployment

CareerLens can run as **one Node service**: it serves the built React website and the Express API together, plus a hosted PostgreSQL database.

1. Create a PostgreSQL database with your hosting provider and save its connection string as `DATABASE_URL`.
2. Build the website and install the API dependencies:

   ```bash
   cd apps/web && npm ci && npm run build
   cd ../api && npm ci
   ```

3. Set these on your hosting service: `NODE_ENV=production`, `DATABASE_URL`, `CORS_ORIGIN` (your public website address), and the `PORT` your provider gives you. Also set `CONTACT_EMAIL`.
4. Run `npm run db:migrate` from `apps/api` as a release step, then start the service with `npm start`. The API serves the website from `apps/web/dist` when that build exists.
5. Set `ENABLE_SCHEDULER=true` on **only one** running instance. If you run more than one copy of the website service, turn the scheduler off there and run job fetching from a single scheduled worker instead.

Keep database credentials in your hosting provider's secret manager. Do not use the local Docker password in production. After deploying, check `/api/health`, run the first job fetch, and review a few listings before sharing the site.

Want to add more job sources? See the [source shortlist](docs/source-candidates.md). Provider rules are in [`docs/sources.md`](docs/sources.md). To check label accuracy, follow the [manual review guide](docs/accuracy-review.md).

## Roadmap

- Deploy the site publicly
- Add more job sources (such as Greenhouse and Lever company boards)
- Add saved jobs and accounts (search and listings stay public)
- Add email or Telegram alerts

## Disclaimer

CareerLens collects job listings from other websites. Always check the original posting and make sure you are eligible before applying.
