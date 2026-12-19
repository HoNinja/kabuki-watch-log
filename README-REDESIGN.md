# Kabuki Watch Log — Artistic redesign

This update refreshes the existing GitHub Pages + Firebase website with a Kabuki-inspired visual identity and a more complete performance archive.

## What's new

- Illustrated Kumadori emblem in the masthead and iPhone icon.
- Lacquer-red, ink-black, washi-cream and antique-gold visual theme.
- Mobile navigation designed for an iPhone Home Screen web app.
- Expanded viewing record: date, title, performers, role/character, production company, venue, medium, external recording/streaming URL, tags, personal notes, rating and favourite flag.
- A validated external link on each performance card. The link opens in a new tab; it does not host or stream the content itself.
- Search across title, cast, roles, production, venue, tags, links and notes.
- Filters for medium, favourites and records with links; sorting by date, title or rating.
- Favorites page, archive statistics and a short Kabuki field guide.
- CSV export and JSON backup/restore, including the expanded fields.
- Preserves the existing local-storage key (`kabuki-watch-log-v1`) and existing record IDs so the current archive is retained when you replace the site files.
- Retains the Firebase Authentication + Firestore integration from the previous package.

## Updating your existing GitHub Pages site

1. Download and extract this ZIP on your computer.
2. Open your existing `HoNinja/kabuki-watch-log` repository.
3. Choose **Add file → Upload files**.
4. Upload the files from the extracted folder to the repository root, replacing files with the same names.
5. Commit with a message such as `Refresh Kabuki Watch Log design`.
6. GitHub Pages will deploy the committed changes automatically. Wait for the deployment to finish, then reload the site on your iPhone.

### Important: preserve your Firebase configuration

**This ZIP intentionally does not include `firebase-config.js`.** Keep the already-configured `firebase-config.js` in your GitHub repository exactly as it is. Do not delete it and do not replace it with a template or placeholder config. The updated `firebase-sync.js` still imports that existing file.

The `firestore.rules` file is included for reference, but this design update does not require changing the Firestore security rules. Do not republish rules unless you intentionally edit them.

## Existing data and cloud sync

- Existing browser records are read from the same local-storage key as the previous version.
- Existing fields (`date`, `play`, `actors`, `medium`, `id`, timestamps) remain supported. New fields are optional for old records.
- Do not clear Safari website data while updating.
- If you already use Firebase sync, sign in with the same Google account after the new version is deployed. The existing Firestore collection path remains unchanged (`users/{uid}/entries`).
- If you use an old browser-only archive on another website origin, export JSON from the old site first and import it in **Backups → Restore / import backup** on the new site.

## Streaming / online URLs

When adding a performance, paste an `https://` or `http://` address in **Recording / streaming link**. The archive displays an **Open recording** link. It is a bookmark only: the source provider controls access, sign-in requirements, and whether the recording remains available.

## Future feature ideas

The new archive creates a good foundation for:

1. A separate **Want to watch** list with planned plays and reminders.
2. Play pages with production histories, cast changes, and repeat viewings grouped under one production.
3. Poster, ticket and programme scans attached to each viewing.
4. Actor profiles showing every archived performance in which they appear.
5. Theatre map and visit history for live performances.
6. Custom collections (for example, *Chūshingura*, dance pieces, or a particular actor).

These are suggestions for a later update; they are not included in this release.
