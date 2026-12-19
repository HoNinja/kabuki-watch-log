# Kabuki archive: metadata integration and map implementation plan

## Date model (the chosen “compare both sources” behaviour)

Each watched entry stores two separate dates:

- `date`: the user's own watch date. This is never treated as the original production date for online, DVD/Blu-ray, or TV recordings.
- `originalPerformanceDate`: the date (or best-known date) of the actual stage performance or original broadcast, when known.

For a live performance, the watch date is a possible production-date clue, but the app keeps the fields distinct. The user can correct the original date if the documented performance was on another date. For online/DVD records, the lookup must use the original-performance date only, or leave the date filter blank.

## Data enrichment strategy

The requested rule is to compare both KabukiDB and the video platform, show candidate matches, and suggest—not silently select—fields that are not confirmed. Store source/provenance per field, e.g. `{value, source, sourceUrl, confidence, confirmedAt}`.

Suggested processing pipeline:

1. User enters play title, watch date, medium and (for online) the video URL.
2. A small authenticated backend receives the request. GitHub Pages remains the static frontend; Firebase Authentication identifies the user.
3. A KabukiDB adapter is enabled only after KabukiDB grants API access or written permission for a compatible feed/integration. No undocumented endpoint scraping or database copying is included.
4. A YouTube adapter can parse a video ID and call the official YouTube Data API from the backend. `snippet.publishedAt` is the upload/publication date, not the original stage-performance date. `recordingDetails.recordingDate`, when populated and available, is stronger evidence; completed livestream `liveStreamingDetails.actualStartTime` can indicate the broadcast time, not necessarily the historical stage date. These fields must be labelled by meaning and source.
5. A Bilibili adapter requires an approved API or other authorised metadata mechanism. No unofficial endpoint or login-cookie scraping is included.
6. The backend returns candidate productions and metadata with provenance labels: Verified, Platform data, Suggested/unconfirmed, or Personal. The user selects the matching production and confirms suggestions before saving.
7. On conflicts, show both sources side by side and leave the original-performance date flagged for confirmation; never overwrite the watch date.

## Current capability vs. later integration

- The current web release adds an `originalPerformanceDate` field and keeps it separate from `date` (date watched/visited).
- KabukiDB opens directly from the app. It has no documented public API verified for this project, so automated import is not claimed or enabled. The KabukiDB play page describes a human-facing search form and coverage limitations.
- YouTube metadata automation is not enabled in this static-only release; an API key should not be embedded in public GitHub Pages code. The backend adapter is a separate implementation phase.
- Bilibili metadata import also remains pending an authorised access method.

## Interactive theatre map

- The app uses Leaflet 1.9.4 with OpenStreetMap map tiles.
- Theatre coordinates are stored as `venueLat` and `venueLng` on each record, so the existing Firestore path and security rules remain unchanged.
- The first pin for a venue is selected by the user on the map. All existing records whose venue name matches are updated with that point. Future entries at that venue reuse the saved point.
- Legacy entries without coordinates appear in a “Needs a map pin” list.
- The map is embedded in Explore → Theatre map; it is not a list of outbound Google Maps links.
- The app displays OpenStreetMap attribution. Public OSM tiles have best-effort availability and usage limits; this personal archive makes map requests only when the map is viewed. If use grows, switch to a suitable tile provider or hosted service.
- The map and tiles require an internet connection. Other archive features remain available offline, subject to normal PWA caching.

## Deployment

Upload the contents of this folder to the existing GitHub Pages repository, replacing files with matching names. Keep the existing `firebase-config.js` unchanged. No Firestore rules or indexes need to change. The existing Firestore rules allow each user to read/write only their own `users/{uid}/entries/{entryId}` documents.
