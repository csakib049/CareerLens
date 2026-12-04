# Source candidates for Bangladesh-focused tech roles

Reviewed on 2026-12-04. This is a shortlist for investigation, not a claim that any provider has granted CareerLens permission to republish its listings.

## Best next path: company career boards

Greenhouse and Lever provide documented public job-board APIs intended to let employers build their own public career sites. Their feeds are per-company, so CareerLens would need a curated list of employers whose boards contain roles open to candidates in Bangladesh. A feed being public does not itself settle the terms for a third-party aggregator; review the relevant terms and retain each employer's apply link before ingesting.

- Greenhouse Job Board API: https://docs.greenhouse.io/job-board.html
- Greenhouse API overview: https://support.greenhouse.io/hc/en-us/articles/10568627186203-Greenhouse-API-overview
- Lever Postings API: https://github.com/lever/postings-api

The official Greenhouse overview describes its Job Board API as exporting public boards and posts for custom career sites. Lever documents listing published postings by company site and says those published jobs are publicly viewable. Neither is a global search endpoint, so first inventory Bangladesh-based tech employers and remote-friendly employers that actually use these systems. Count eligible junior/intern roles before implementing adapters.

## Bangladesh-specific channels

- Bangladesh National Portal: https://bangladesh.gov.bd/ — its service directory links to government recruitment/application portals. This may add public-sector ICT roles, but notices are fragmented across agencies and are not a ready-made tech-job feed. Use official notices and links; do not scrape without checking each portal's terms.
- Bdjobs: https://www.bdjobs.com/ — likely relevant for local employers, but this review did not find a public jobs API or a clear permission to republish listings. Ask Bdjobs for an API or written permission before integrating it.
- JobDataAPI: https://jobdataapi.com/ — a commercial third-party API advertises a Bangladesh country filter. It may be useful for coverage, but price, freshness, source attribution, and redistribution rights need review before use.

## Recommendation

Keep Remotive and Arbeitnow for now. Prototype a small Greenhouse/Lever employer registry as the next engineering source, selected by real role eligibility rather than ATS popularity. In parallel, request permission or an API from Bdjobs. Do not make a new source live until its terms, rate policy, source attribution, and expiry behavior are written into [sources.md](sources.md).
