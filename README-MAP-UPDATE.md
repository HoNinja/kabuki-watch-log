# Version update: interactive theatre map

1. Download and extract this ZIP.
2. Open the existing `HoNinja/kabuki-watch-log` GitHub repository.
3. Choose Add file → Upload files.
4. Upload all files inside this folder to the repository root and replace same-named files.
5. **Keep the existing `firebase-config.js` unchanged** (it is intentionally not bundled).
6. Commit with message `Add interactive Kabuki theatre map`.
7. Wait for GitHub Pages to finish deploying, then close and reopen the Home Screen web app on iPhone.

No new Firestore rules or database indexes are required. The new coordinates are stored on the existing entry documents. Existing entries keep all their data; theatres without coordinates appear under “Needs a map pin”.

To pin a theatre: Explore → Theatre map → Pin on map. Pan/zoom to the correct theatre and tap the building. Save the pin. Matching existing entries are updated and future records at that venue reuse it.

The map uses Leaflet and OpenStreetMap tiles, so map viewing needs an internet connection. OpenStreetMap attribution is shown below the map.

This release also adds a separate Original performance date field. For online/DVD records, the app does not infer the original performance date from the date you watched it.
