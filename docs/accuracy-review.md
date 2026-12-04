# Job data accuracy review

CareerLens's main promise depends on correct labels. Review a random sample before changing detection rules or claiming accuracy.

## Export a sample

With PostgreSQL running, migrations applied, and `apps/api/.env` configured:

```bash
cd apps/api
npm run accuracy:sample
```

This writes `docs/accuracy-review.csv` with up to 50 randomly selected stored jobs, sampling each source evenly where possible and filling remaining slots from the larger source. Hidden duplicate rows include their primary listing's title, company, location, description, and source link for comparison. Pass a row count and output path to customize it:

```bash
npm run accuracy:sample -- 100 ../../docs/accuracy-review.csv
```

For a targeted check, add a title fragment as a third argument after the output path:

```bash
npm run accuracy:sample -- 10 ../../docs/targeted-review.csv "Stage Frontend"
```

The export includes job descriptions and source links. Keep the review file local, do not commit it, and delete it after review. The exporter prefixes spreadsheet formula-like values so untrusted job text is not interpreted as a formula.

## Label each row

- `human_experience_level`: `intern`, `entry`, `junior`, `mid`, `senior`, or `unknown`. Judge from the original posting, prioritizing explicit title and requirements. Use `unknown` when the posting does not support a level.
- `human_remote_scope`: `worldwide`, `region-limited`, or `unknown`. Check the actual country, residency, and work-authorization restrictions. For non-remote roles, leave it blank.
- `human_is_duplicate`: `true` only if another listing is the same opening; compare company, title, location, and description. Similar titles alone are not enough.
- `human_is_tech_role`: `true` if the role fits CareerLens's engineering/IT/software scope; `false` for unrelated or adjacent roles such as business development. Judge the role, not just the employer's industry.
- `source_posting_open`: `true` if the source's listing is still open at review time, otherwise `false`. Record uncertainty in `review_notes`.
- `review_notes`: capture the evidence for ambiguous labels and any suspected missing or stale information.

## Summarize

Report counts and accuracy separately for experience level, remote scope, and duplicate detection. For experience level, include both overall accuracy and accuracy among rows labeled high or medium confidence. For remote scope, call out any false `worldwide` claims separately because those can mislead applicants. For freshness, report how many source postings are closed while CareerLens still marks them active. Do not claim tech-filter recall from this export: rejected raw source items are not stored, so false negatives need a separate review of a fresh source feed before it is filtered.

Record the sample size, review date, metrics, and rule changes in [the decisions log](decisions.md). Treat a small sample as a diagnostic, not proof of broad accuracy.

## Current review status

On 2026-12-04, the first random export returned 50 real rows from Arbeitnow. The baseline distribution was 33 labeled levels (26 senior, 4 mid, 1 junior, 1 entry, 1 intern) and 17 unknown; 3 rows were marked remote and region-limited, while 47 were not remote. One sampled row was hidden as a duplicate, but its primary listing was outside the sample.

A targeted manual review of the sample found these concrete rule errors:

| Listing | Baseline output | Review finding | Change made |
|---|---|---|---|
| Stage Frontend Developer | Unknown, low confidence | The Dutch description calls it a frontend internship (`Frontend-stagiair`, `Type stage: Meewerkstage`). | Added a tech-title `stage` internship pattern. |
| Partner Manager, AI Governance | Senior, high confidence | Its description calls it a commercial partner role; the word `Manager` alone does not establish seniority. | Removed generic `manager` from the automatic senior-title rule. |
| System Engineer - Electrical (Control Node) | Passed the tech filter; labeled mid | The description is about electrical systems for missile launchers and control nodes, not software or IT. The title also produced a false `node.js` skill. | Removed generic `system engineer` from the tech-title allowlist and made Node.js extraction require `Node.js`/`NodeJS`. |
| Business Developer - France | Passed the tech filter | Its description is a sales/business-development role for livestock-sector customers, not a software developer role. | Removed bare `developer` as a tech signal; a tech token or source tech tag is now required. |
| Principal Product Security Engineer | Worldwide | The posting says remote work is available across the Netherlands, Germany, and Poland; “work from anywhere for 4 weeks per year” is a temporary benefit, not global eligibility. | Region limits now win, temporary anywhere benefits do not establish worldwide scope. |
| Senior AI Engineer | Worldwide | “Globally distributed” describes the team, not where applicants may live. | Worldwide detection now requires explicit applicant eligibility language or a clear worldwide location. |
| Account Executive, Sales Specialist (Cloud) - DACH | Unknown | The remote role is explicitly assigned to the DACH region. | Added DACH as a region-limited signal. |

This is a targeted review, not a full 50-row gold-standard adjudication. No overall accuracy percentage is claimed. Source-posting availability still needs checking against the original pages. The sample exporter now includes a hidden duplicate's primary title and company; the duplicate decision still needs manual comparison. Tech-filter recall also needs a separate review of raw source items that were rejected before storage.

The detection changes were reprocessed against stored jobs. A follow-up source-balanced export returned 50 rows: 44 Arbeitnow and all 6 Remotive rows currently stored. This shows a substantial source-coverage imbalance; the first sample did not represent both sources. The sample file is local and ignored by Git. Complete the blank human-label columns and record exact metrics here and in [the decisions log](decisions.md).

After changing level, remote-scope, or skill rules, run `npm run reprocess` from `apps/api` to update those derived fields for jobs already stored in PostgreSQL. Tech-filter corrections affect future ingestion; source tags are not stored, so do not retroactively classify a saved role from title alone.
