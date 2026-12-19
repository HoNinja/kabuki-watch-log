# Kabuki Watch Log — automatic theatre location and map usability update

## Included

- Theatre name geocoding when the theatre field loses focus (one user-triggered Nominatim lookup, cached per venue).
- Existing unpinned theatres can be located with the **Find automatically** action in Explore → Theatre map.
- Ambiguous geocoder responses are presented for selection; the app does not silently pin a possibly wrong building.
- A manual **Adjust pin on map** control remains available.
- The map picker is full-screen on phones, with a persistent top Close map control and a second Close map button at the bottom. Escape and browser-back also close it.
- Map geocoding results and pins are saved on the existing entry records and therefore follow the current Firebase sync.
- Existing Firebase config, sync module, Firestore rules, storage key and database path are preserved.

## Automatic geocoding

The app uses the OpenStreetMap Nominatim public search service for one-off, user-triggered theatre-name lookups. Requests are not sent as autocomplete. Successful matches are cached locally, and theatre coordinates are saved to the archive. Nominatim is subject to its usage policy (including a maximum of one request per second and attribution); this client-side feature is appropriate only for a small personal archive with user-triggered lookups. For larger use, configure a dedicated geocoding provider or self-host/proxy service.

If a theatre name is ambiguous, choose a candidate or use Adjust pin on map.

## KabukiDB direct import status

This release does **not** scrape or parse KabukiDB. The official site documents user-facing searches for title/scene, text, theatre and performance month, and actor; it describes its curated data as a copyrighted work. I could not verify a documented public API or an explicit permission for automated third-party extraction. In addition, a GitHub Pages front end cannot read another origin's HTML with `fetch()` unless that origin allows it through CORS.

The app retains the official KabukiDB link and supports storing the exact record URL on a performance. A future automatic importer should be implemented as a server-side connector only after KabukiDB confirms permitted access or provides an API/export. The connector should retrieve one user-selected record at a time, show field-level source labels, preserve the original record link and avoid bulk copying.

## Update existing GitHub Pages site

1. Extract this ZIP.
2. Upload the extracted files to the root of the existing `HoNinja/kabuki-watch-log` repository.
3. Keep the existing `firebase-config.js` unchanged; it is intentionally omitted from this ZIP.
4. Commit the changes. GitHub Pages will deploy the update.
5. On iPhone, reload the site. If the old interface remains, close the Home Screen web app, reopen it in Safari once, and reload so the updated service worker can install.

## Attribution

The map uses OpenStreetMap tiles with visible attribution. Geocoding results are from OpenStreetMap Nominatim and should be attributed accordingly.
