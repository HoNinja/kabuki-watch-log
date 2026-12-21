# Kabuki Watch Log — Combined Post-war Production Lookup Update

This ZIP is a combined update based on the existing `Kabuki-Watch-Log-Auto-Theatre-Map-Mobile-Fix` website package, with the post-war production lookup integrated into the performance-entry form.

## What changed

- Added a post-war lookup panel (1945 onward) directly in the Add Entry form.
- Search inputs are the play / production title, original production year, and original production month.
- Added pre-filled site-restricted web-result links for the Kabuki Performance Database, Japan Arts Council Cultural Digital Library, Waseda JDTA, Ritsumeikan ARC audio catalogues, the National Diet Library Rekion collection, and Japan Actors’ Association resources. Each query uses the entered title and production year/month (including Japanese era notation where applicable), plus a separate link to the archive website.
- Added manual source-record capture and a confirmation step. Confirmed fields populate the existing entry form: title, original production month, theatre, cast, roles, production company, and source provenance.
- Kept the exact original performance date (day-level, when known) separate from the original production month (`YYYY-MM`). No day is fabricated when only a month is known.
- Added source name, source URL, confirmation time and confidence to saved entries and CSV export. Existing Firebase sync preserves these extra record fields.
- Updated the service-worker cache for the new lookup files.

## Important: source access

This module does **not** scrape third-party archive pages. The primary source buttons open pre-filled web search results restricted to the archive’s own website. These are search-engine index results, not native archive results or a direct API query, and may not include unindexed records. A secondary link opens the archive website itself. Users can capture a candidate record manually before confirming it. The adapter slot supports an official API, licensed dataset, or backend endpoint that you are authorised to use. No automatic import from those public archive pages is claimed by this package.

## Install on GitHub Pages

1. Keep a backup of your current GitHub repository.
2. Download and extract this ZIP. Its contents are the complete website update.
3. Upload the extracted files and folders into the **root of the same GitHub repository** (the folder containing `index.html`). Allow GitHub to replace files with matching names.
4. **Do not delete or replace your existing `firebase-config.js`.** It is intentionally not included in this ZIP because it contains your own Firebase web app configuration. Leave it in your repository unchanged.
5. Keep the existing Firebase Authentication settings and Firestore rules. This update does not require changing either.
6. Wait for the GitHub Pages deployment to finish, then reload the site. On iPhone, close the old installed web app completely and reopen it once so the new service-worker cache can install.

## Saved production fields

- `productionMonth`: original production month as `YYYY-MM`.
- `productionYear`: numeric year, for convenient filtering.
- `productionMonthNumber`: numeric month, 1–12.
- `productionSceneTitle`: alternate / scene title when present.
- `productionSourceName` and `productionSourceUrl`: where the candidate was found.
- `productionConfirmedAt`, `productionMatchConfidence`, `productionConfirmedByUser`: confirmation provenance.
- `originalPerformanceDate`: remains the exact original performance date (`YYYY-MM-DD`) only when known.
- `date`: remains the date you watched or attended.

The new fields are compatible with the existing Firestore sync, which stores the full entry object. No Firebase credentials or rules are bundled or changed.
