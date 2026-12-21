KABUKI WATCH LOG — MAIN & SUPPORTING CHARACTERS UPDATE

WHAT CHANGED
- The single cast input is now two separate text areas: Main characters and Supporting characters.
- Both fields use one assignment per line: role = actor.
- The placeholder in each field is exactly: 白拍子花子 = 坂東玉三郎(5代目)
- Markdown actor links remain supported when pasted into either field.
- Entries from the previous combined cast field are preserved and appear under Main characters when edited.
- Older entries using the original separate actor and role fields are also preserved and mapped to Main characters by default.
- Actor Profiles and Role Profiles include assignments from both fields.
- Saved records retain the main/supporting distinction, while a combined cast index remains available for actor/role profile generation, search and CSV export.

INSTALLATION
1. Download a JSON backup from the app before replacing files.
2. Extract this ZIP.
3. Upload all extracted files and folders into the root of your existing GitHub Pages repository (the same folder as index.html), replacing matching files.
4. Keep your existing firebase-config.js unchanged. It is intentionally not included in this ZIP.
5. Do not change Firebase Authentication, Firestore rules or Storage settings.
6. Reload the website. The service-worker cache version has been updated to make the new form load.

DATA / COMPATIBILITY
- No new Firestore collections are required. Main and supporting assignments are saved inside each performance record.
- Existing role and actor records are not removed.
- Actor and Role Profiles are generated from assignments in both fields and sync through the existing Firebase record sync.
