KABUKI WATCH LOG — COMPLETE ARCHIVE UPDATE

1. Download and extract this ZIP.
2. Open your existing HoNinja/kabuki-watch-log GitHub repository.
3. Choose Add file > Upload files.
4. Upload the extracted files to the repository root and commit the changes.
5. GitHub Pages will deploy the update automatically. Wait for the deployment to finish, then refresh your iPhone website.

IMPORTANT — PRESERVE YOUR FIREBASE CONFIGURATION
This update intentionally does not include firebase-config.js. Keep the existing firebase-config.js in your GitHub repository exactly as it is. Do not delete it or replace it with a template.

The update keeps the existing local-storage key and Firestore collection path (users/{uid}/entries). Existing watch records and Firebase security rules remain compatible; you do not need to change the rules for this update.

If you have photos/keepsakes already attached in this new version, sign in with Google so they sync. If moving to a new browser/device, use the full JSON backup/restore to carry your archive and photo files.

See README-COMPLETE-ARCHIVE.md for feature descriptions, KabukiDB behavior, photo limits and update notes.
