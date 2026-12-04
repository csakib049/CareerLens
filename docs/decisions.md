# Decisions Log

Write important choices here, plus results of the 50-job accuracy checks.

- Postgres full-text search instead of a separate search server.
- API sources first, no crawling.
- Accuracy review: targeted review found seven affected listings with eight incorrect or missing classification signals. A 50-row source-balanced export contained 44 Arbeitnow rows and all 6 Remotive rows currently stored; full adjudication and accuracy percentages remain pending. Details: [accuracy-review.md](accuracy-review.md).
