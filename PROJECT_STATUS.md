# Project status — 2026-10-28

## Current work: cross-browser property synchronization

- Baseline commit: 7e6c26b on main. Changes below are local and not deployed.
- Public production GET /api/properties returned HTTP 200, configured=false,
  storage=cache and zero records. No production writes were performed.
- Root issue: missing durable KV binding, browser-local fallback, and ignored
  server-save failures. Edge's localStorage cannot be read from Chrome.
- Local fix: require KV for successful writes; check response body and storage;
  preserve local entries on save failure; remove automatic uploads on admin load;
  back up local records before replacing them with a server snapshot; provide an
  explicit recovery sync button that merges IDs, preferring server records on conflicts.
- Successful public reads use the server snapshot even when empty, avoiding stale
  local entries. Existing sample listings remain unchanged.
- Existing full-list save API still has a concurrent-edit risk. Avoid simultaneous
  admin edits until a versioned/per-record persistence design is implemented.

## Release prerequisites (require user authorization)

1. Preserve/export Edge's existing properties localStorage and any existing remote
   records before making operational changes. Do not clear browser data.
2. In the existing Cloudflare Pages project, inspect bindings first. Connect an
   approved durable namespace as PROPERTIES_KV without replacing existing bindings.
   Verify production ADMIN_PASSWORD is configured; do not record secret values here.
3. Deploy this reviewed change only after explicit approval. KV connection is also
   an operational configuration change requiring approval.
4. In Edge on the same canonical production origin, use the explicit existing-property
   sync button. It preserves remote records and prefers the remote version of an
   existing ID. Recovery backup remains in properties_recovery_backup.
5. Verify public API reports storage=kv and expected records, then compare Edge and
   Chrome, including reloads and an independent session. Do not create dummy live
   listings or send notifications without authorization.

## Validation

Run from the parent workspace:
`./node-v22.14.0-win-x64/node.exe cheonansangga-site/tests/property-sync.mjs`

Tests use isolated in-memory storage and mocked browser contexts; they do not
validate actual Edge/Chrome sessions or deployed Cloudflare bindings.

## Other known follow-up work

General inquiry submission can display success after server failure. Reports authored
in admin are browser-local. Admin HTML output/authentication need security review.
These concerns are outside this property-sync change.

## Recovery incident
- Production binding PROPERTIES_KV -> sangkwon-properties and deployment 0e743c3 verified.
- User reported empty admin list after sync; production KV reads zero records.
- Recovery fix preserves local rows when KV is empty, reads legacy Cache API through an explicit recovery query, merges browser backup and server records, and refuses empty recovery writes.
- Browser backup contents and legacy cache availability remain unverified; do not claim recovery complete.


## SEO/GEO review branch — 2026-12-31

- Proposed scope: index.html, news.html, consulting.html copy, titles, descriptions, social metadata and contextual internal links only; existing report cards, navigation, scripts, forms, canonical URLs, CSS, listing/customer data and deployment settings remain unchanged.
- Nationwide editorial audience is distinguished from the local Cheonan/Asan brokerage and consulting service area. No keyword stuffing, fake search volume or ranking guarantees.
- Isolated snapshot validation passed: tests/property-sync.mjs, tests/report-automation.mjs, node --check scripts/append-report.mjs and scripts/generate-report-seo.mjs. Production/visual checks not performed.
- Review branch only. Main merge and live deployment require separate explicit approval; compare against current main again and retest before release. The existing report autopublishing permission remains limited to its six artifacts.

## SEO/GEO release authorization — 2026-12-31

- User explicitly approved release of the reviewed three-page SEO/GEO changes. Re-tested the same branch snapshot (property-sync, report-automation, and both generator syntax checks): PASS. No scripts, listing/customer data, settings or infrastructure changes.
- Production deployment will be requested by a non-forced fast-forward of main after verifying the expected SHA. Live-page verification is a separate post-release step.
