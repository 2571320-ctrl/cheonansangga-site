# Report publication automation

The existing public report pages and navigation remain unchanged. New research-backed reports may be prepared in an isolated local copy using the following command.

```sh
node scripts/append-report.mjs path/to/article.json
node tests/report-automation.mjs
```

The input contains id (insight-YYYY-MM-DD-slug), date, title, subtitle, category, point, heading, lead, area, check, body (section heading and paragraph or list pairs), and sources (label, https URL and checked date). The script guards against duplicate titles and routes, invalid data, and unsafe links. Source content must be verified independently; input validation does not establish factual accuracy. Dates use Korea time. No new image or view-count claim is invented.

The generator produces a standalone crawlable report, updates the news index and busts its report-data cache, regenerates sitemap and RSS. Generate in a temporary worktree only; preserve existing content, and check every changed file. New articles should have at least two credible public sources and must not imply unverified field observations or numerical data.

Release only after validation and appropriate authorization. For recurring report publication, publish only the five report artifacts (new HTML, news data, news index, sitemap and RSS), preserving all existing article source and public pages. Re-read the latest main before preparing changes; use a separate branch and an atomic, non-forced main ref update guarded by the expected parent commit. If the branch has changed, stop and re-prepare rather than overriding. Never modify listings, customer information, storage, credentials, settings or endpoints through this workflow. Confirm the live article and index after deployment, and report failures honestly.

Property-specific indexing is out of scope until existing published inventory can be reliably verified.
