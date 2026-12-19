KABUKI WATCH LOG — WEBSITE / IPHONE HOME SCREEN APP

WHAT'S INCLUDED
- Responsive mobile-first Kabuki watch tracker.
- Date, play name, actors and medium fields.
- Search, medium filter, summary counts, edit and delete.
- CSV export and JSON backup/restore.
- Optional Google sign-in and cloud sync using Firebase Authentication + Cloud Firestore.
- User-scoped Firestore security rules are included in firestore.rules.
- Offline app shell after first visit (cloud sync needs an internet connection).
- PWA manifest and app icons for iPhone Home Screen.

BEFORE CLOUD SYNC WORKS
Follow README-FIREBASE.txt. Create your own Firebase project, enable Google sign-in and Firestore, publish the supplied rules, and add your web app config to firebase-config.js. This package cannot connect to your Google account until you complete that one-time setup.

PUBLISH WITH NETLIFY
- Drag-and-drop publishing is a manual deploy. To update the live site, upload the updated website folder to the existing site's Deploys page.
- For automatic deployments, connect the Netlify site to a Git repository. New pushes to the connected repository can trigger new deployments.

IPHONE INSTALL
1. Open the published HTTPS URL in Safari.
2. Tap Share > Add to Home Screen.
3. Turn on Open as Web App if shown, then tap Add.

DATA
Without Google sign-in, records stay in localStorage on that device/browser. With Firebase configured and Google sign-in active, records sync through your private Firestore user path. Keep periodic JSON backups as an extra precaution.
