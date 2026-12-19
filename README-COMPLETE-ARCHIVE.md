# Kabuki Watch Log — Complete Archive Edition

A mobile-friendly Kabuki performance journal for GitHub Pages, designed to work with the existing Firebase Authentication + Cloud Firestore setup.

## Features in this release

- **Want-to-watch list:** Save planned productions separately from watched performances; optionally add a target date; move an item to watched with one action.
- **Actor profiles:** A directory is generated automatically from performer names in watched entries. Open an actor profile to see every performance in your archive featuring that actor, with a direct KabukiDB actor-search link.
- **Production history:** Watched entries are grouped by play title and production company so repeated viewings and cast differences can be reviewed together.
- **Theatre map:** Build a directory of venues and locations from live entries. Each saved theatre opens in Google Maps using its venue name and city/address. KabukiDB's theatre-and-date search is linked alongside it.
- **Viewing timeline:** Browse watched performances by year and month.
- **Programme, ticket and poster collection:** Attach up to three image keepsakes to each entry. Images are resized and compressed to a maximum of approximately 90 KB each before saving. Locally, images are kept in IndexedDB; on Firebase sync, image data is stored alongside that entry's Firestore document. A full JSON backup includes the image data.
- **KabukiDB references:** Every entry has a KabukiDB play-search link. When adding a record, use the KabukiDB search link to open the play/scene search page (the play title is copied to the clipboard when browser permissions allow). You can paste a specific KabukiDB result URL into the optional reference field so the saved entry links directly to that result. Actor and theatre sections link to KabukiDB's actor and theatre searches.
- **Existing features retained:** Search, medium filters, favorites, ratings, streaming/performance URLs, personal notes, tags, CSV export, JSON backup/restore, offline PWA shell, and Google sign-in sync.

## KabukiDB links

KabukiDB's public search pages are:

- Play or scene search: https://kabukidb.net/play
- Actor search: https://kabukidb.net/actor
- Theatre and performance period search: https://kabukidb.net/theater

This app links to those pages; it does not scrape or automatically import KabukiDB data. Its search forms require the title, actor, or theatre to be entered on KabukiDB. Paste a specific result's URL into an entry if you want to save a direct link.

## Uploading this update to GitHub Pages

1. Extract the ZIP.
2. Open the existing `HoNinja/kabuki-watch-log` repository.
3. Choose **Add file → Upload files**.
4. Select every file inside the extracted folder and upload them to the repository root, replacing files with matching names.
5. **Keep the existing `firebase-config.js` file.** It is intentionally not included in this package, so your own Firebase configuration is not overwritten.
6. Commit the changes. GitHub Pages automatically deploys the new commit from the configured branch.
7. Refresh the site on your iPhone. If an older PWA shell appears, close it and reopen the site once so the versioned service worker cache can update.

## Firebase compatibility

This update deliberately retains:

- Local storage key: `kabuki-watch-log-v1`
- Firestore path: `users/{uid}/entries/{entryId}`
- Existing per-user Firestore security rules

All new information is stored as additional fields on the same entry documents. Watchlist items use `status: "planned"`; old entries without a status are migrated as `watched`. No new Firestore subcollections or Cloud Storage bucket are required, so no Firebase Storage billing-plan change is needed for keepsake photos.

### Photo size and Firestore document limit

Each performance can have up to three keepsake images, with each image compressed to around 90 KB or less. The images are embedded in that performance's Firestore document during sync. Firestore's maximum document size is 1 MiB; the app's per-image cap is intended to keep a three-image entry comfortably below that limit. The app does not upload original full-resolution photos. A full JSON backup contains the compressed images so they can be restored on another browser/device.

Firestore usage remains subject to Firebase's own quotas and pricing. Keep periodic JSON backups. Do not add a Firebase service-account key or OAuth client secret to this public repository.

## Data migration and backup

- Existing entries are retained using the same local storage key and Firestore path.
- Existing entries without a `status` are treated as watched.
- Existing entries automatically gain a general KabukiDB play-search link.
- Use **Backups → Download full JSON backup** to include all entries and keepsake photos.
- Use **Backups → Restore / import backup** on another device or browser to restore entries and photos.
- CSV export contains record fields and keepsake counts; use JSON for the actual image files.

## Notes and limitations

- Actor profiles are generated from the actor names typed into the Performers field. Separate names using commas, semicolons, Japanese commas, or new lines.
- Production histories group by the play title and production-company/troupe name. Use consistent spellings to group repeat viewings together.
- Theatre map links use the venue plus city/address that you enter. This is a Google Maps search link, not an embedded multi-pin map. For best results, enter a theatre name and city/area.
- The streaming/performance link is a bookmark. It does not host recordings or bypass the source provider's access requirements.
- The KabukiDB search pages are opened as links; no automated lookup or import is performed.
