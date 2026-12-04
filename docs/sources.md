# Data Sources

Reviewed on 2026-12-04 against the providers' official API and terms pages. Recheck before adding a source or materially changing use; providers can change access at any time.

## Remotive

- API docs and terms: https://remotive.com/remote-jobs/api
- Terms of use: https://remotive.com/terms-of-use

**Checklist**

- Allowed to use data? **The public API page says access is granted so developers can share jobs further, subject to the listed rules.**
- Credit / link back required? **Yes.** Link to the Remotive job URL and mention Remotive as the source. If we do not, API access can be terminated. (We store Remotive's URL as `apply_url` and always show "via Remotive".)
- Rate limit? **The API page warns that more than 2 requests per minute is blocked** and says frequent requests are unnecessary. Our conservative policy is 1 request per run, at least 6 hours between runs, 12 hours after a failure, and no retry on HTTP 403 or 429.
- Fields we get: id, url, title, company_name, category, tags, job_type, publication_date, candidate_required_location, salary, description
- Tells us when a job is closed? **No explicit flag.** The API lists "active" jobs, so a missing job may be closed. We use the `missed_runs` rule (expire only after 3 successful runs without it).

**Rules we must follow**

1. Do NOT submit Remotive jobs to third-party job sites (the API page names Jooble, Neuvoo, Google Jobs, and LinkedIn Jobs as examples).
2. Do NOT use their jobs to collect signups or email addresses in order to show a listing. **So listings and search must stay public with no login wall.** Login is only for extras like saved jobs.
3. Jobs are delayed by 24 hours on purpose. Do not try to bypass that.
4. They offer a paid private API if we ever need more.

**Things to watch**

- Verify actual feed volume during a real ingestion run; API output volume can change and should not be assumed.

## Arbeitnow

- API endpoint: https://www.arbeitnow.com/api/job-board-api
- Terms: https://www.arbeitnow.com/terms

**Checklist**

- Access: the API is provided on an "as is" and "as available" basis. The terms do not give a detailed redistribution license; get written clarification from Arbeitnow before public launch.
- Credit / link back: **Required.** The terms say API users must provide a link back to Arbeitnow.com. CareerLens links to each Arbeitnow posting and identifies the source.
- Rate limits: the terms page does not state a numeric request limit. CareerLens uses a conservative local policy of up to 3 pages per run, 3 seconds between pages, 6 hours between successful runs, 12 hours after a failure, and no retry after HTTP 403 or 429. This is our chosen limit, not a provider guarantee.
- Revocation: Arbeitnow says it may revoke API permission at any time.
- Job closure signal: no explicit closed flag is documented in the adapter's response shape; CareerLens uses the cautious missing-run expiry rule.

**Before public launch:** Ask Arbeitnow to confirm that displaying its API listings in this public, attributed portfolio search site is permitted. The terms page requires a link back and reserves the right to revoke API access, but does not spell out a detailed redistribution grant.

