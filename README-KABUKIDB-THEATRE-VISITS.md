# Kabuki Watch Log — KabukiDB & Theatre Visit Update

This update is designed for the existing GitHub Pages + Firebase website. It preserves the existing local-storage key (`kabuki-watch-log-v1`), Firestore path (`users/{uid}/entries/{entryId}`), compressed keepsake storage and kumadori design.

## What's new

- **KabukiDB quick lookup link:** When a play title and viewing date are entered, the app automatically creates a search link using the title and year/month, restricted to KabukiDB performance pages (`kabukidb.net/show`). The link opens a ready-made web search so you do not need to type the title/date again. A specific KabukiDB record link saved in older entries is retained when possible.
- **No city/area/address field:** The performance form asks for the theatre name only. Theatre map links search Maps using the venue name.
- **Theatre visit records:** Choose “A theatre visit (no performance)” to record a visit without entering a play or cast. Record the date, theatre, visit type, notes and keepsake photos. Visit entries appear in the archive, theatre map and timeline, and are excluded from performance / actor / production statistics.
- **Archive filters:** Filter between performances and theatre visits.
- **Theatre map:** Includes venues from both performance entries and standalone theatre visits. Each venue opens a Google Maps search using the theatre name.
- **Dashboard:** Adds a theatre-visits statistic and recent theatre visits.

## Important KabukiDB limitation

KabukiDB's public documentation describes human-facing searches by play/scene, text, theatre + performance period, and actor. The public data description says records are generally organised by theatre and month, with performance titles/scene names and principal roles; the show pages display actor-role pairings. I did not find a documented public API for third-party automatic lookups or a supported endpoint to retrieve a matching record's fields directly. For that reason this version prepares a title + year/month search link automatically, but does **not** scrape or silently import cast, roles, producer, theatre, or style tags. Select the matching KabukiDB result and verify it against the programme or the theatre's own publication before recording details.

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
- Existing `venueLocation` values are ignored by this update; the form no longer asks for city/area/address and the map now searches using theatre name only.
- Existing local entries, watchlist, actor/production pages, keepsake images and backups remain supported.
- This package does not include `firebase-config.js` to protect your project configuration.

## Automatic metadata import

A fully automatic cast/role/theatre import would require a KabukiDB-provided API or permission for an integration service. A static GitHub Pages app cannot safely call a third-party private endpoint or bypass browser cross-origin controls. No unverified API or page-scraper has been added. If KabukiDB provides an API or written permission/data feed, the app can be extended to map its fields into records.
