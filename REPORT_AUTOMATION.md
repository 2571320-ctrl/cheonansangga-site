# Report publication automation

The existing public report pages and navigation remain unchanged. New research-backed reports may be prepared in an isolated local copy using the following command.

```sh
node scripts/append-report.mjs path/to/article.json
node tests/report-automation.mjs
```

The input contains id (insight-YYYY-MM-DD-slug), date, title, subtitle, category, point, heading, lead, area, check, body (section heading and paragraph or list pairs), sources (label, https URL and checked date), image (images/reports/<id>.webp) and imageAlt (accurate visual description). A newly generated, article-specific WebP must exist at that exact path and be 500 KB or smaller. The script refuses reused paths and missing assets. Use a new editorial illustration for every article, never an old cover or fictional real-location photo. The detail page labels the image as AI-generated. Verify content, thumbnail legibility, originality, actual format/dimensions and image loading before releasing. The script guards against duplicate titles and routes, invalid data, and unsafe links. Source content must be verified independently; input validation does not establish factual accuracy. Dates use Korea time. No new image or view-count claim is invented.

The generator produces a standalone crawlable report, updates the news index and busts its report-data cache, regenerates sitemap and RSS. Generate in a temporary worktree only; preserve existing content, and check every changed file. New articles should have at least two credible public sources and must not imply unverified field observations or numerical data. Clearly separate measured figures (source, baseline, definition and date), interpretations, and recommendations. Specify the area, time window, unit, comparison basis and limitations. If actual local statistics have not been computed, identify the article as a methodology or practical guide in its title or lead, not as a measured market report.

Release only after validation and appropriate authorization. For recurring report publication, publish only the six report artifacts (new HTML, new unique WebP image, news data, news index, sitemap and RSS), preserving all existing article source and public pages. Re-read the latest main before preparing changes; use a separate branch and an atomic, non-forced main ref update guarded by the expected parent commit. If the branch has changed, stop and re-prepare rather than overriding. Never modify listings, customer information, storage, credentials, settings or endpoints through this workflow. Confirm the live article and index after deployment, and report failures honestly.

Property-specific indexing is out of scope until existing published inventory can be reliably verified.
