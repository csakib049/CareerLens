# Data Sources

Checked on 2026-11-27 using Remotive's public API README on GitHub (remotive-com/remote-jobs-api).
**You must still open the official page yourself and confirm.** Rules can change.

## Remotive

- API docs: https://remotive.com/api-documentation
- GitHub README: https://github.com/remotive-com/remote-jobs-api

**Checklist**

- Allowed to use data? **Yes, to share jobs further, under their rules.** Access is given so developers can share their jobs.
- Credit / link back required? **Yes.** Link to the Remotive job URL and mention Remotive as the source. If we do not, API access can be terminated. (We store Remotive's URL as `apply_url` and always show "via Remotive".)
- Rate limit? **More than 2 requests per minute is blocked**, and they say there is no need to request often. Our safe mode: 1 request per run, minimum 6 hours between runs, 12 hours after a failure, and no retry on HTTP 403 or 429.
- Fields we get: id, url, title, company_name, category, tags, job_type, publication_date, candidate_required_location, salary, description
- Tells us when a job is closed? **No explicit flag.** The API lists "active" jobs, so a missing job may be closed. We use the `missed_runs` rule (expire only after 3 successful runs without it).

**Rules we must follow**

1. Do NOT submit Remotive jobs to third-party job sites (for example Jooble, Neuvoo, Google Jobs, LinkedIn Jobs).
2. Do NOT use their jobs to collect signups or email addresses in order to show a listing. **So listings and search must stay public with no login wall.** Login is only for extras like saved jobs.
3. Jobs are delayed by 24 hours on purpose. Do not try to bypass that.
4. They offer a paid private API if we ever need more.

**Things to watch**

- One third-party tool reported (about 2026-11-15) that the public endpoint returned only a small sample (around 16 jobs) and seemed to ignore some parameters. This is NOT confirmed. After your first run, check how many jobs you really got. If it is small, Remotive alone cannot reach the 100+ jobs goal, so add Arbeitnow and others earlier.

## Arbeitnow

- Endpoint (reported): https://www.arbeitnow.com/api/job-board-api
- Their API notice says: free public API, please do not abuse it, and linking back is appreciated. By using it you agree to the terms on arbeitnow.com. Data is reported to update hourly.
- (Confirm and fill in the checklist before adding this source.)


- Our usage: up to 3 pages per run (about 300 jobs per page), 3 seconds apart, and at least 6 hours between runs. Their API says jobs update hourly and are ordered by created_at, and asks users not to abuse it and to link back.

