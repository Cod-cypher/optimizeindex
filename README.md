# SEO pipeline state

Written by the page pipeline (`scripts/seo-daily/` on `main`). Do not merge this branch.

- `backlog.json`: topic candidates with their source, evidence and status
- `rejected.jsonl`: topics that failed the quality gate twice, with the full report
- `declined.json`: pull requests closed without merging, which the pipeline treats as rejections
- `refresh-log.json`: when each page was last refreshed, or last failed a refresh
- `reports/`: performance reviews
