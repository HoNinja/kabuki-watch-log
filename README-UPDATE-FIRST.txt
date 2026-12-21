KABUKI WATCH LOG — MANUAL CAST & ROLE PROFILES UPDATE

WHAT CHANGED
- Removed the post-war production lookup and archive-search interface.
- Removed the Production company / troupe field.
- Combined actor and role entry into one text area: role = actor.
- Supports one cast assignment per line and Markdown actor links, for example:
  白拍子花子 = [坂東玉三郎(5代目)](http://www.kabuki.ne.jp/meikandb/meikan/actor/182)
  白拍子花子 = [尾上菊之助(5代目)](http://www.kabuki.ne.jp/meikandb/meikan/actor/78)
- Saves each role, actor name and actor reference URL in the performance record.
- Automatically builds Actor Profiles and a separate Role Profiles directory from saved cast assignments.
- A single role can be associated with multiple actors; an actor profile can show multiple roles.
- The new castAssignments field is stored with each entry in local storage and is carried through the existing Firebase sync and JSON backup/export.
- Existing entries created with the former separate Actors and Role fields remain readable. When edited, old actor names are converted into the new cast text area; entries that have no old role remain as actor-only assignments until you add a role.
- Production history now groups by play and original production month, not production company.

INSTALLATION
1. Back up your GitHub repository and download a JSON backup from the app before replacing files.
2. Extract this ZIP.
3. Upload all extracted files and folders to the root of your existing GitHub Pages repository (same folder as index.html), replacing matching files.
4. KEEP your existing firebase-config.js unchanged. It is intentionally not included in this ZIP.
5. Do not change Firebase Authentication, Firestore rules or Firebase Storage settings for this update.
6. After GitHub Pages publishes, reload the site. If an old page remains cached, close the site and reopen it once; this update includes a new service-worker cache version.

DATA / SYNC NOTES
- No separate Firestore collections are required. The role and actor assignments are saved inside each performance entry document. Actor and Role Profiles are generated from those synced records, so the directories stay consistent across devices.
- Existing actor and role data is not erased by this update. Legacy fields are retained for backward compatibility, but the new form no longer asks for Production company.
- Firestore sync continues to use the existing firebase-sync.js and the existing per-user entries collection.
