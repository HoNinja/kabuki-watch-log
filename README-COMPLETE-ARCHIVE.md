# Kabuki Watch Log — KabukiDB & Theatre Visit Update

This update is designed for the existing GitHub Pages + Firebase website. It preserves the existing local-storage key (`kabuki-watch-log-v1`), Firestore path (`users/{uid}/entries/{entryId}`), compressed keepsake storage and kumadori design.

## What's new

- **Direct KabukiDB access:** The app opens KabukiDB’s own play-search page (not Google). On supported browsers, the play title is copied so it can be pasted into KabukiDB. No automatic import is claimed; that still requires an authorised data interface.
- **No city/area/address field:** The entry form asks only for the theatre name. A map pin is selected once in the app and saved as venue coordinates.
- **Theatre visit records:** Choose “A theatre visit (no performance)” to record a visit without entering a play or cast. Record the date, theatre, visit type, notes and keepsake photos. Visit entries appear in the archive, theatre map and timeline, and are excluded from performance / actor / production statistics.
- **Archive filters:** Filter between performances and theatre visits.
- **Interactive theatre map:** Shows all pinned venues from performance entries and standalone visits on one embedded Leaflet/OpenStreetMap map. Unpinned existing venues appear in a queue. The first pin is placed and confirmed by the user; repeated records at the same venue reuse it.
- **Dashboard:** Adds a theatre-visits statistic and recent theatre visits.

## Important KabukiDB limitation

KabukiDB's public documentation describes human-facing searches by play/scene, text, theatre + performance period, and actor. The public data description says records are generally organised by theatre and month, with performance titles/scene names and principal roles; the show pages display actor-role pairings. I did not find a documented public API for third-party automatic lookups or a supported endpoint to retrieve a matching record's fields directly. For that reason this version opens KabukiDB’s own play-search page directly, but does **not** scrape or silently import cast, roles, producer, theatre, or style tags. Select the matching KabukiDB result and verify it against the programme or the theatre's own publication before recording details.

KabukiDB itself says its coverage is chiefly post-1945 performances at listed theatres and that the database is a curated compilation; not all performances or all title variants are covered. Its public guidance recommends checking theatre leaflets and programmes for final confirmation.

Relevant source pages:
- Play/scene search: https://kabukidb.net/play
- Search policy and methods: https://kabukidb.net/static/policy.html
- Theatre + performance month search: https://kabukidb.net/theater
- Example show record with theatre, month, roles and performers: https://kabukidb.net/show/543

## Deploy to existing GitHub Pages site

1. Extract the ZIP.
2. Open the existing GitHub repository (`HoNinja/kabuki-watch-log`).
3. Choose **Add file → Upload files**.
4. Upload the files inside the extracted folder to the repository root, replacing files with matching names.
5. **Keep the existing `firebase-config.js` unchanged.** It is intentionally not included in this package.
6. Commit the changes. GitHub Pages publishes the new commit automatically.
7. Refresh the site on your iPhone. If an old PWA version remains, close it and reopen the site after the deployment completes.

## Data compatibility

- Existing performance records migrate automatically as `recordType: "performance"`.
- New theatre visits use `recordType: "theatreVisit"` and the same Firestore document path, so no Firestore rules or indexes need to change.
- The form does not ask for a city/area/address. Coordinates are saved as `venueLat` and `venueLng` after a user confirms the pin on the map.
- Existing local entries, watchlist, actor/production pages, keepsake images and backups remain supported.
- This package does not include `firebase-config.js` to protect your project configuration.

## Automatic metadata import

A fully automatic cast/role/theatre import would require a KabukiDB-provided API or permission for an integration service. A static GitHub Pages app cannot safely call a third-party private endpoint or bypass browser cross-origin controls. No unverified API or page-scraper has been added. If KabukiDB provides an API or written permission/data feed, the app can be extended to map its fields into records.


## Interactive theatre map and separate performance date

See `README-METADATA-INTEGRATION-PLAN.md`. The release adds `originalPerformanceDate`, an embedded Leaflet/OpenStreetMap theatre map, and one-time map pinning per venue. The watch date remains separate. KabukiDB opens directly; automatic data import is not enabled pending authorised API access.
