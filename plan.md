# CareerLens: Project Plan

**Tagline:** See opportunities. Discover your next career.
**Project type:** Portfolio project / small search engine
**Owner:** (your name)
**Version:** 1.0
**Status:** Planning

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Goals and Non-Goals](#2-goals-and-non-goals)
3. [Target Users](#3-target-users)
4. [What Makes CareerLens Different](#4-what-makes-careerlens-different)
5. [Scope of Version 1 (MVP)](#5-scope-of-version-1-mvp)
6. [Data Sources](#6-data-sources)
7. [Technology Stack](#7-technology-stack)
8. [System Architecture](#8-system-architecture) 
9. [Database Design](#9-database-design)
10. [Data Pipeline in Detail](#10-data-pipeline-in-detail)
11. [Search Design](#11-search-design)
12. [Backend API Design](#12-backend-api-design)
13. [Frontend Design](#13-frontend-design)
14. [Folder Structure](#14-folder-structure)
15. [Development Timeline](#15-development-timeline)
16. [Testing Plan](#16-testing-plan)
17. [Deployment Plan](#17-deployment-plan)
18. [Legal and Ethical Rules](#18-legal-and-ethical-rules)
19. [Risks and Solutions](#19-risks-and-solutions)
20. [Launch and Getting Users](#20-launch-and-getting-users)
21. [Future Roadmap](#21-future-roadmap)
22. [Definition of Done](#22-definition-of-done)
23. [Daily Working Rules](#23-daily-working-rules)

---

## 1. Project Overview

CareerLens is a small search engine for **technology jobs and internships**. It collects job listings from different legal sources, cleans them, removes duplicates, and lets users search them in one place.

Many job websites show too many senior roles. A fresh graduate has to scroll through hundreds of results to find one useful job. CareerLens fixes this by putting **junior, entry-level, and internship roles first**.

### In one sentence

> CareerLens helps students and junior developers, especially from Bangladesh, find relevant tech jobs, internships, and remote roles from many sources in one place.

### Why this project is worth building

- It solves a real problem that you and your friends face.
- It teaches real engineering skills: data collection, cleaning, database design, search, APIs, and deployment.
- It is easy to explain in interviews ("How does your search work?", "How do you remove duplicates?").
- It is not a common fresher project like a to-do app.

---

## 2. Goals and Non-Goals

### Main goals

| # | Goal | How we measure it |
|---|------|-------------------|
| 1 | Users can search tech jobs and internships quickly | Search results appear in under 1 second |
| 2 | Junior and intern roles appear first | A search for "developer" shows junior roles near the top |
| 3 | Results are fresh and trustworthy | Jobs older than 30 days are hidden or marked |
| 4 | No duplicate listings | The same job does not appear twice |
| 5 | The project is live and usable | A public link works for anyone |

### Non-goals for Version 1

We will **not** build these in the first version. They can wait.

- AI job recommendations
- Resume upload or analysis
- Recruiter accounts or job posting
- Email alerts
- Complex analytics dashboards
- Mobile app
- Scraping websites that forbid it (LinkedIn, Indeed, Glassdoor)

Keeping this list clear protects us from trying to build too much.

---

## 3. Target Users

| User type | What they need |
|-----------|----------------|
| University students | Internships and part-time tech roles |
| Fresh graduates | Entry-level jobs with 0 to 1 year experience |
| Junior developers | Junior roles with 1 to 2 years experience |
| Remote job seekers | Remote jobs that accept applicants from Bangladesh |

### Example user stories

- As a student, I want to search "React internship" so that I can find an internship that matches my skills.
- As a fresh graduate, I want to filter by "entry level" so that I do not see senior jobs.
- As a job seeker in Bangladesh, I want to filter "remote" jobs so that I can work for international companies.
- As a user, I want to click "Apply" and go to the original job page so that I can apply easily.

---

## 4. What Makes CareerLens Different

CareerLens should not be "just another job list". These are its special features:

1. **Junior-first ranking.** Internship, entry-level, and junior jobs get a higher score in search results.
2. **Quality over quantity.** We return 20 useful jobs, not 1,000 random ones.
3. **Freshness tracking.** Every job has a "last seen" date. Old jobs are flagged or hidden.
4. **Duplicate merging.** If the same job comes from two sources, we show it once.
5. **Remote-friendly filter.** Users can filter jobs that are remote and open to worldwide applicants.

> **The most important feature is junior detection.** If this works well, CareerLens stands out.

---

## 5. Scope of Version 1 (MVP)

### Must have (Week 1)

- Fetch jobs from **2 to 3 API sources**
- Save jobs in PostgreSQL
- Clean and normalize job data
- Detect experience level (intern, entry, junior, mid, senior)
- Search by keyword
- Filters: experience level, remote/on-site, location, job type
- Job details page
- "Apply" button that links to the original source
- Source credit on every job (for example, "via Remotive")
- Simple duplicate detection
- Basic freshness handling (hide jobs older than 30 days)

### Should have (Week 2)

- Save/bookmark jobs (needs simple login)
- Skills/technology filter
- Sorting (relevance, newest)
- Better duplicate detection
- A third and fourth data source
- Scheduled data fetching (every 6 hours)

### Could have (Later)

- Salary filter
- Email alerts
- Company pages
- Bangladesh-specific sources

---

## 6. Data Sources

We use **APIs and public feeds first**, not crawling. This is safer, faster, and cleaner.

### Source list (to be verified)

| Source | Type | Notes |
|--------|------|-------|
| Remotive | Public API | Remote tech jobs |
| Arbeitnow | Public API | Jobs with visa and remote tags |
| RemoteOK | Public feed | Remote jobs, credit is required |
| Himalayas | Public API/feed | Remote jobs, check terms |
| Greenhouse job boards | Public company job API | Needs a list of company board names |
| Lever postings | Public company job API | Needs a list of company names |

> **Important:** Before using any source, read its **terms of use** and **API documentation**. Rules can change. Write down the result in a file called `docs/sources.md`.

### Source checklist (do this for each source)

- [ ] Does it allow us to use its data?
- [ ] Does it require us to give credit or link back?
- [ ] Does it have rate limits?
- [ ] How often should we fetch from it?
- [ ] What fields does it give us?

### Sources we will NOT scrape

- LinkedIn
- Indeed
- Glassdoor

These sites forbid scraping and will block us. We will not build the project around them.

### Later: Crawling company career pages

After the API version works, we can add **Crawlee + Cheerio** to read career pages of companies that allow it. Always check `robots.txt` first.

---

## 7. Technology Stack

| Layer | Technology | Why we chose it |
|-------|-----------|-----------------|
| Frontend | React + TypeScript + Vite | You already know React and TypeScript. Vite is fast. |
| Styling | Tailwind CSS | Quick, clean design without writing much CSS |
| Backend | Node.js + Express + TypeScript | You already know it |
| Database | PostgreSQL | Strong database with built-in full-text search |
| ORM | Drizzle ORM | Light, type-safe, works well with TypeScript |
| Search | PostgreSQL Full-Text Search | No extra server needed, good enough for this size |
| Data collection | Native `fetch` or `axios` (APIs), Crawlee + Cheerio (later) | APIs first, crawling later |
| Validation | Zod | Checks API data and user input |
| Background jobs | `node-cron` first, then Redis + BullMQ | Start simple, upgrade later |
| Testing | Vitest | Fast and works with TypeScript |
| Deployment | Docker + Render (or Railway/Fly.io) | Easy hosting for small projects |

### Note about MongoDB

You know MongoDB, but PostgreSQL is better here because:

- Job data is structured (title, company, location, and so on).
- We need filters and full-text search, and Postgres does both well.
- Learning PostgreSQL is a useful skill for job interviews.

---

## 8. System Architecture

### Big picture

```
 External Sources (APIs / Feeds)
            |
            v
   +-------------------+
   |  Ingestion Worker |   fetch raw data
   +-------------------+
            |
            v
   +-------------------+
   |  Processing Layer |   clean, normalize, detect level, dedupe
   +-------------------+
            |
            v
   +-------------------+
   |    PostgreSQL     |   jobs table + search index
   +-------------------+
            |
            v
   +-------------------+
   |   Express API     |   search, filters, job details
   +-------------------+
            |
            v
   +-------------------+
   |   React Frontend  |   search page, results, details
   +-------------------+
            |
            v
   User clicks "Apply" -> goes to the original job page
```

### Main parts

1. **Ingestion Worker:** a script that runs on a schedule. It calls each source and gets raw jobs.
2. **Processing Layer:** turns messy data into a clean, common format.
3. **Database:** stores clean jobs and the search index.
4. **API Server:** answers search requests from the frontend.
5. **Frontend:** the website the user sees.

### Important design rule

Each data source gets its own small file called an **adapter**. An adapter turns that source's format into our common format. This way, adding a new source is easy: write one new adapter and nothing else changes.

```
sources/
  remotive.adapter.ts
  arbeitnow.adapter.ts
  greenhouse.adapter.ts
```

---

## 9. Database Design

### Table: `jobs`

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (primary key) | Unique ID |
| `source` | text | Where the job came from (for example, "remotive") |
| `source_job_id` | text | The job's ID in the original source |
| `title` | text | Job title |
| `company` | text | Company name |
| `description` | text | Job description (cleaned text) |
| `location` | text | Location as text (for example, "Berlin, Germany") |
| `country` | text, nullable | Country if we can find it |
| `is_remote` | boolean | Remote or not |
| `remote_scope` | text, nullable | "worldwide", "region-limited", or unknown |
| `experience_level` | text | intern, entry, junior, mid, senior, unknown |
| `job_type` | text | full-time, part-time, contract, internship |
| `skills` | text[] | List of detected skills (react, node, python, and so on) |
| `salary_min` | integer, nullable | Minimum salary |
| `salary_max` | integer, nullable | Maximum salary |
| `salary_currency` | text, nullable | Currency |
| `apply_url` | text | Link to the original job page |
| `posted_at` | timestamp | When the job was posted |
| `first_seen_at` | timestamp | When we first found it |
| `last_seen_at` | timestamp | The last time we saw it in the source |
| `status` | text | active, expired |
| `dedupe_hash` | text | Fingerprint used to find duplicates |
| `search_vector` | tsvector | Search index column |

### Important rules

- **Unique rule:** `(source, source_job_id)` must be unique. This stops us from saving the same job twice from the same source.
- **Indexes:**
  - GIN index on `search_vector` (fast text search)
  - Index on `experience_level`
  - Index on `is_remote`
  - Index on `posted_at`
  - Index on `dedupe_hash`

### Search vector example (SQL)

```sql
ALTER TABLE jobs
ADD COLUMN search_vector tsvector
GENERATED ALWAYS AS (
  setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(company, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(description, '')), 'C')
) STORED;

CREATE INDEX jobs_search_idx ON jobs USING GIN (search_vector);
```

Weights mean: a match in the **title (A)** is worth more than a match in the **company (B)** or **description (C)**.

### Other tables (added later)

- `users`: for login (Week 2)
- `saved_jobs`: links a user to a job
- `ingestion_runs`: logs each fetch (source, start time, jobs found, errors)

---

## 10. Data Pipeline in Detail

Every time the worker runs, each job goes through these steps:

### Step 1: Fetch

- Call the source API.
- Respect rate limits. Add a delay between requests.
- Use a timeout and retry once or twice if it fails.

### Step 2: Validate

- Use **Zod** to check that the data has the fields we need.
- If a job is missing a title or URL, skip it and log a warning.

### Step 3: Normalize

Turn each source's format into our common format:

- Trim extra spaces
- Remove HTML tags from descriptions
- Convert dates to one format (UTC)
- Convert job type names to our list (full-time, part-time, contract, internship)
- Keep the original `apply_url`

### Step 4: Detect experience level

This is the **key feature**. Use simple rules first.

| Level | Keywords in title or description |
|-------|----------------------------------|
| intern | "intern", "internship", "trainee", "apprentice", "co-op" |
| entry | "entry level", "entry-level", "graduate", "fresher", "0-1 years" |
| junior | "junior", "jr.", "associate", "1-2 years", "0-2 years" |
| mid | "mid-level", "3+ years", "2-5 years" |
| senior | "senior", "sr.", "lead", "principal", "staff", "architect", "head of", "manager" |

**Rules for choosing the level:**

1. Check the **title first**. The title is the most reliable.
2. If the title has no clue, check the **description** for years of experience.
3. If still unclear, set the level to `unknown`.
4. If the title has both "senior" and "junior" (rare), pick `senior` to be safe.

**Years-of-experience pattern:** use a regular expression to find text like "3+ years", "2-4 years", "5 years of experience". Then:

- 0 to 1 years: entry
- 1 to 2 years: junior
- 3 to 5 years: mid
- 5 or more years: senior

> Write unit tests for this function. It is the heart of the project.

### Step 5: Detect remote scope

- Look for words like "remote", "work from anywhere", "worldwide", "anywhere".
- Look for restrictions like "US only", "EU only", "must be located in".
- Set `remote_scope` to `worldwide`, `region-limited`, or `unknown`.
- This helps Bangladeshi users find jobs they can actually apply for.

### Step 6: Extract skills

- Keep a list of known skills (react, node, typescript, python, java, docker, aws, sql, and so on).
- Check if each skill appears in the title or description.
- Save matches in the `skills` array.

### Step 7: Remove duplicates

**Simple version (Week 1):**

Create a fingerprint (hash) from:

```
lowercase(company) + lowercase(title) + lowercase(location)
```

If the same `dedupe_hash` already exists, do not create a new row. Keep the first one, and optionally save the second source link in an `alternative_sources` field.

**Better version (later):**

- Compare titles with fuzzy matching.
- Compare descriptions with similarity checks.

### Step 8: Save to database

- Use an **upsert** (insert, or update if it already exists).
- Always update `last_seen_at` when we see the job again.

### Step 9: Mark expired jobs

After each full run for a source:

- If a job from that source was **not seen** in the latest run, and `last_seen_at` is older than 7 days, set `status = expired`.
- Jobs with `posted_at` older than 30 days are hidden from search by default.

### Logging

For every run, save: source name, start time, end time, jobs fetched, jobs saved, jobs skipped, and errors. This helps with debugging.

---

## 11. Search Design

### How the search works

1. The user types a query, for example "react intern".
2. The backend turns it into a PostgreSQL query using `websearch_to_tsquery`.
3. The database finds matching jobs using the `search_vector` index.
4. Filters are applied (level, remote, location, and so on).
5. Results are ranked and returned in pages.

### Query example

```sql
SELECT
  id, title, company, location, experience_level, is_remote, apply_url, posted_at,
  ts_rank(search_vector, query) AS text_score
FROM jobs, websearch_to_tsquery('english', 'react intern') AS query
WHERE search_vector @@ query
  AND status = 'active'
  AND posted_at > now() - interval '30 days'
ORDER BY final_score DESC
LIMIT 20 OFFSET 0;
```

### Ranking formula (simple and easy to explain)

```
final_score = text_score
            + junior_boost
            + freshness_boost
```

| Part | How it works |
|------|--------------|
| `text_score` | `ts_rank` result from PostgreSQL |
| `junior_boost` | intern +1.0, entry +0.8, junior +0.6, unknown 0, mid -0.2, senior -0.5 |
| `freshness_boost` | Newer jobs get more. For example, posted in the last 3 days +0.5, last 7 days +0.3, last 14 days +0.1 |

> These numbers are a starting point. Test with real searches and adjust them.

### Filters

| Filter | Values |
|--------|--------|
| Experience level | intern, entry, junior, mid, senior |
| Work type | remote, on-site |
| Remote scope | worldwide only |
| Job type | full-time, part-time, contract, internship |
| Location / country | text or dropdown |
| Skills | one or more skills |
| Date posted | last 24 hours, 7 days, 30 days |

### Sorting

- **Relevance** (default)
- **Newest first**

### Pagination

- 20 results per page
- Use `page` and `limit` query parameters

### Search quality checklist

Test these searches by hand and check if the results make sense:

- "react"
- "internship"
- "junior backend"
- "node.js remote"
- "python entry level"
- "frontend developer"

---

## 12. Backend API Design

Base URL: `/api`

### Endpoints for Version 1

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs` | Search and filter jobs |
| GET | `/api/jobs/:id` | Get one job's details |
| GET | `/api/filters` | Get available filter options |
| GET | `/api/health` | Check that the server is running |

### Example: Search request

```
GET /api/jobs?q=react&level=intern,junior&remote=true&page=1&limit=20&sort=relevance
```

### Example: Search response

```json
{
  "data": [
    {
      "id": "b1f2...",
      "title": "Junior React Developer",
      "company": "Acme Inc",
      "location": "Remote",
      "isRemote": true,
      "remoteScope": "worldwide",
      "experienceLevel": "junior",
      "jobType": "full-time",
      "skills": ["react", "typescript"],
      "applyUrl": "https://example.com/jobs/123",
      "source": "remotive",
      "postedAt": "2026-11-20T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 134,
    "totalPages": 7
  }
}
```

### Endpoints for Week 2

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/saved` | List saved jobs |
| POST | `/api/saved/:jobId` | Save a job |
| DELETE | `/api/saved/:jobId` | Remove a saved job |

### Backend rules

- Validate all query parameters with **Zod**.
- Use clear error messages and correct status codes (400, 404, 500).
- Add **rate limiting** (for example, `express-rate-limit`) to protect the API.
- Add **CORS** rules so only your frontend can call the API.
- Never trust user input. Use parameterized queries (Drizzle does this for you).
- Use environment variables for secrets (`.env` file, never commit it).

---

## 13. Frontend Design

### Pages

| Page | Route | What it shows |
|------|-------|---------------|
| Home | `/` | Big search box, quick filter chips (Internships, Junior, Remote), short intro |
| Search results | `/search` | Filters on the left, job list on the right, pagination |
| Job details | `/jobs/:id` | Full details, skills, source, "Apply" button |
| Saved jobs | `/saved` | User's bookmarks (Week 2) |
| About | `/about` | What CareerLens is, data sources, credits |
| Not found | `*` | Friendly 404 page |

### Main components

- `SearchBar`
- `FilterSidebar`
- `JobCard`
- `JobList`
- `Pagination`
- `Badge` (for level, remote, source)
- `EmptyState` (when no results)
- `LoadingSkeleton`

### Job card should show

- Title
- Company
- Location and remote badge
- Experience level badge
- Top 3 skills
- Posted date (for example, "3 days ago")
- Source name

### UX rules

- Keep the search URL in sync with filters (for example, `/search?q=react&level=junior`). Users can then share links.
- Wait about 300 ms after typing before searching (debounce).
- Show loading skeletons, not blank screens.
- Show a clear message when there are no results.
- Make the site work well on phones. Many students use mobile.
- Keep it fast, simple, and clean.

### Useful frontend libraries

- `react-router` for pages
- `@tanstack/react-query` for fetching and caching data
- `zod` for shared types (optional)

---

## 14. Folder Structure

A simple **monorepo** with two apps.

```
careerlens/
├── plan.md
├── README.md
├── docker-compose.yml
├── docs/
│   ├── sources.md          # notes about each data source and its terms
│   └── decisions.md        # why we made important choices
├── apps/
│   ├── web/                # React + Vite frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   └── main.tsx
│   │   └── package.json
│   └── api/                # Express backend + ingestion worker
│       ├── src/
│       │   ├── routes/
│       │   ├── controllers/
│       │   ├── services/
│       │   ├── db/
│       │   │   ├── schema.ts
│       │   │   └── migrations/
│       │   ├── ingestion/
│       │   │   ├── adapters/        # one file per source
│       │   │   ├── normalize.ts
│       │   │   ├── detectLevel.ts
│       │   │   ├── detectRemote.ts
│       │   │   ├── extractSkills.ts
│       │   │   ├── dedupe.ts
│       │   │   └── runIngestion.ts
│       │   ├── middleware/
│       │   ├── utils/
│       │   └── server.ts
│       ├── tests/
│       └── package.json
```

---

## 15. Development Timeline

I recommend **2 weeks**. Week 1 builds a working MVP. Week 2 adds polish and extra features.

### Day 0: Preparation (half a day)

- [ ] Read the terms of use for each source
- [ ] Write findings in `docs/sources.md`
- [ ] Create the GitHub repo
- [ ] Set up the monorepo, TypeScript, ESLint, and Prettier
- [ ] Start PostgreSQL (Docker is easiest)

### Week 1: Working MVP

**Day 1: Database and first source**
- [ ] Set up Drizzle and the `jobs` table
- [ ] Write the first adapter (for example, Remotive)
- [ ] Save raw jobs into the database
- [ ] **Goal:** 100+ real jobs in your database

**Day 2: Cleaning and normalizing**
- [ ] Write `normalize.ts` (clean HTML, dates, job types)
- [ ] Add Zod validation
- [ ] Add the second adapter (for example, Arbeitnow)
- [ ] Add upsert logic and `last_seen_at`
- [ ] **Goal:** two sources saved in one clean format

**Day 3: Junior detection and extraction**
- [ ] Write `detectLevel.ts` and unit tests
- [ ] Write `detectRemote.ts`
- [ ] Write `extractSkills.ts`
- [ ] Review 50 jobs by hand to check accuracy
- [ ] **Goal:** at least 80% of levels look correct

**Day 4: Search API**
- [ ] Add the `search_vector` column and GIN index
- [ ] Build `GET /api/jobs` with query, filters, and pagination
- [ ] Add ranking with junior and freshness boosts
- [ ] Build `GET /api/jobs/:id`
- [ ] **Goal:** search works in Postman or a browser

**Day 5: Frontend search**
- [ ] Set up React, Vite, and Tailwind
- [ ] Build the home page and search bar
- [ ] Build the results page with the job list and filters
- [ ] Connect it to the API with React Query
- [ ] **Goal:** a user can search and see results

**Day 6: Job details and duplicates**
- [ ] Build the job details page and the "Apply" button
- [ ] Add duplicate detection (the simple hash version)
- [ ] Add expired job handling
- [ ] Add loading and empty states
- [ ] **Goal:** a full user flow from search to apply

**Day 7: Cleanup and review**
- [ ] Fix bugs
- [ ] Make it mobile friendly
- [ ] Write the README with screenshots
- [ ] Test 20 sample searches and tune ranking
- [ ] **Goal:** a clean, demo-ready MVP running on your laptop

### Week 2: Polish, extras, and launch

**Day 8: Scheduling and logging**
- [ ] Add `node-cron` to run ingestion every 6 hours
- [ ] Add the `ingestion_runs` log table
- [ ] Add error handling and retries

**Day 9: Third and fourth sources**
- [ ] Add Greenhouse or Lever adapters for chosen companies
- [ ] Improve duplicate detection across sources

**Day 10: Accounts and saved jobs**
- [ ] Add register and login (JWT with secure cookies)
- [ ] Add save/unsave jobs
- [ ] Build the saved jobs page

**Day 11: Quality and security**
- [ ] Add rate limiting, CORS, and security headers (`helmet`)
- [ ] Write API tests
- [ ] Add skills filter and "date posted" filter

**Day 12: Deployment**
- [ ] Write the Dockerfile
- [ ] Deploy database, API, and frontend
- [ ] Set environment variables
- [ ] Run the first live ingestion

**Day 13: Final polish**
- [ ] Add the About page with source credits
- [ ] Add a simple SEO title and description
- [ ] Add basic analytics (optional)
- [ ] Final bug fixing

**Day 14: Launch**
- [ ] Share with friends and communities
- [ ] Collect feedback
- [ ] Write a short blog post or LinkedIn post about what you built

> If you fall behind, **cut Week 2 features, not Week 1 quality.**

---

## 16. Testing Plan

### Unit tests (most important)

Test these functions with many examples:

- `detectLevel`: for example, "Senior React Developer" returns `senior`, "Software Engineering Intern" returns `intern`
- `detectRemote`: for example, "Remote (US only)" returns `region-limited`
- `extractSkills`
- `normalize` (HTML removal, date handling)
- `dedupe` hash creation

### Integration tests

- Search API returns correct results for a query
- Filters work together (level + remote + location)
- Pagination works
- Invalid parameters return a 400 error

### Manual tests

Before each release, check:

- [ ] Search with a normal word
- [ ] Search with a typo or an empty query
- [ ] Filters change the results
- [ ] The "Apply" link opens the right page
- [ ] The site looks fine on a phone
- [ ] No duplicate jobs on the first page

### Data quality checks

Once a week, take 30 random jobs and check:

- Is the experience level correct?
- Is the remote label correct?
- Is the apply link still working?

---

## 17. Deployment Plan

### Suggested setup

| Part | Where to host |
|------|---------------|
| Frontend | Vercel, Netlify, or Render Static Site |
| API + worker | Render, Railway, or Fly.io (Docker) |
| Database | Render Postgres, Neon, or Supabase |

> Free plans can sleep or have limits. This is fine for a portfolio project. Check each provider's current free tier before choosing.

### Steps

1. Write a `Dockerfile` for the API.
2. Create the production database and run migrations.
3. Set environment variables:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `CORS_ORIGIN`
   - `NODE_ENV=production`
4. Deploy the API and check `/api/health`.
5. Deploy the frontend with the API URL.
6. Run the first ingestion and confirm jobs appear.
7. Set up a scheduled run (cron inside the API, or the host's scheduled job feature).

### After deployment

- Add a free uptime monitor (for example, UptimeRobot).
- Check logs every few days.
- Back up the database if the plan allows it.

---

## 18. Legal and Ethical Rules

These rules keep the project safe and professional.

1. **Read the terms of every source** before using its data.
2. **Give credit.** Show the source name on every job and link to the original page.
3. **Do not copy full content unfairly.** Show a short description and send users to the original page to apply.
4. **Respect rate limits** and `robots.txt`.
5. **Do not scrape sites that forbid it.**
6. **Remove data on request.** If a company asks to remove its jobs, do it.
7. **Protect user data.** Hash passwords (bcrypt or argon2), use HTTPS, and never log secrets.
8. **Be honest.** Add a short note: "CareerLens collects listings from other websites. Always check the original posting."

---

## 19. Risks and Solutions

| Risk | How likely | Solution |
|------|-----------|----------|
| An API changes or stops working | Medium | Use adapters, log errors, keep a few sources |
| Too few junior jobs found | Medium | Add more sources, include Greenhouse/Lever company lists |
| Experience level detection is wrong | High | Start simple, test with real data, fix rules step by step |
| Duplicate jobs still appear | Medium | Start with the hash method, improve later |
| Free hosting is slow or sleeps | Medium | Accept it for now, add an uptime monitor |
| Project takes too long | High | Cut Week 2 features, keep the MVP small |
| Legal problems with a source | Low | Use only allowed sources, give credit, remove on request |
| Search quality feels poor | Medium | Test real searches, tune ranking weights |
| Losing motivation | Medium | Ship small, deploy early, show friends often |

---

## 20. Launch and Getting Users

A good product with no users is not a finished product. After Week 2:

1. **Share with friends and classmates.** Ask them to search for what they actually want.
2. **Post in Bangladeshi communities:**
   - Facebook groups for developers and students
   - University clubs and groups
   - Discord or Telegram tech groups
   - LinkedIn
3. **Write a short launch post** with a screenshot, the problem, and the link.
4. **Add a simple feedback form** (a Google Form is enough).
5. **Track simple numbers:** visitors, searches, and clicks on "Apply".
6. **Improve based on feedback.** Fix the top 3 complaints first.

### Ideas for portfolio and interviews

- Put the live link and GitHub link on your CV.
- Write a README that explains the architecture and your decisions.
- Prepare to explain: how junior detection works, how duplicates are found, and why you chose PostgreSQL full-text search.

---

## 21. Future Roadmap

**Phase 2: Better search**
- Better typo handling (PostgreSQL `pg_trgm`)
- Synonyms (for example, "JS" and "JavaScript")
- Search suggestions while typing

**Phase 3: More data**
- Bangladesh-focused sources
- Crawling company career pages (Crawlee + Cheerio)
- Redis + BullMQ for background jobs

**Phase 4: Better user features**
- Email or Telegram job alerts
- Saved searches
- Application tracker (applied, interview, offer)

**Phase 5: Smart features**
- Match jobs to a user's skills
- Salary insights
- Optional move to Meilisearch or Typesense if PostgreSQL search becomes limiting

---

## 22. Definition of Done

### MVP is done when:

- [ ] At least 2 sources feed jobs automatically
- [ ] At least 500 active jobs are in the database
- [ ] Search returns relevant results in under 1 second
- [ ] Junior, entry, and intern roles rank higher
- [ ] Filters work: level, remote, location, job type
- [ ] Job details page works with a working "Apply" link
- [ ] Source credit is shown on every job
- [ ] No obvious duplicates on the first page
- [ ] Expired jobs are hidden
- [ ] The site works on mobile
- [ ] Unit tests exist for the level detection logic
- [ ] README explains how to run the project
- [ ] The project is deployed with a public link

### Project is complete when:

- [ ] Everything in the MVP list is done
- [ ] Saved jobs and login work
- [ ] The scheduled ingestion runs by itself
- [ ] At least 10 real people have tried it
- [ ] You can explain every part of the project in an interview

---

## 23. Daily Working Rules

1. **Commit small and often.** Use clear messages (for example, `feat: add remotive adapter`).
2. **Use Git branches** for bigger features.
3. **Finish one thing before starting another.**
4. **Test with real data early.** Do not wait until the end.
5. **Write notes** in `docs/decisions.md` when you make an important choice.
6. **Deploy early.** A live ugly version beats a perfect local version.
7. **Do not add new features** until the current day's goal is done.
8. **Keep asking:** "Does this help a student find a good job faster?" If not, skip it.

---

*Remember: the goal is not to collect 100,000 jobs. The goal is to show 20 relevant, fresh, and trustworthy opportunities that a student can actually apply for.*
