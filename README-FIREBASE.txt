KABUKI WATCH LOG — GITHUB PAGES + GOOGLE CLOUD SYNC

This version uses GitHub Pages to host the website and Firebase Authentication + Cloud Firestore for private, per-account cloud sync.

IMPORTANT BEFORE MOVING FROM AN EXISTING WEBSITE
- If your current watch records are on a Netlify site or another domain, open THAT OLD WEBSITE on the device/browser containing your records.
- Tap “Backup data” and save the downloaded JSON backup somewhere safe.
- Browser storage is isolated by website origin. Your Netlify records will NOT automatically appear on the new github.io address.
- Do not upload your JSON backup to GitHub. It may contain personal viewing history.
- This package fixes the Firestore rules file syntax and refreshes the service-worker cache version.

PART 1 — PUBLISH ON GITHUB PAGES
1. Download and extract this ZIP on your computer.
2. Open the extracted folder. The website files are at the top level: index.html, firebase-config.js, firebase-sync.js, firestore.rules, sw.js, manifest.webmanifest, icon.svg, and apple-touch-icon.png.
3. Sign in at https://github.com/ and create a repository named kabuki-watch-log. With GitHub Free, make the repository Public to use GitHub Pages.
4. Open the repository. Choose Add file > Upload files. Upload the CONTENTS of the extracted folder, not the ZIP archive. Make sure index.html is directly in the repository root, not inside a nested kabuki-watch-log-web folder.
5. Enter a commit message such as “Add Kabuki Watch Log website” and click Commit changes.
6. In the repository, open Settings > Pages.
7. Under Build and deployment, set Source to “Deploy from a branch”. Set Branch to “main” and Folder to “/(root)”. Click Save.
8. Wait for the Pages deployment to finish. The site address will be https://YOUR-GITHUB-USERNAME.github.io/kabuki-watch-log/ .

PART 2 — CREATE / CONFIGURE FIREBASE
1. Open https://console.firebase.google.com/ and create a Firebase project (or use your existing project).
2. In Project Overview, click the Web icon (</>) to register a Web App. Give it a name such as “Kabuki Watch Log Web”. You do not need to enable Firebase Hosting.
3. Copy the Firebase web app configuration. You can find it later at Project settings (gear icon) > General > Your apps > your Web App > SDK setup and configuration > Config.
4. Enable Google sign-in: Authentication > Get started (if shown) > Sign-in method (or “Sign-in providers”) > Google > Enable. Select a Project support email and Save.
5. Create Cloud Firestore: Build > Firestore Database (sometimes shown under Databases & Storage) > Create database. Choose Standard edition and Production mode. Choose a location carefully; it cannot be changed after the database is created. For users in the Netherlands, europe-west4 (Netherlands) is a nearby regional option if offered. The eur3 multi-region option includes Belgium and the Netherlands.
6. In Firestore > Rules, replace the editor contents with the full contents of the firestore.rules file in this folder, then click Publish. These rules restrict each signed-in user to their own users/{UID}/entries records. Do not use open/test rules for the live site.
7. In Firebase Authentication > Settings > Authorized domains, click Add domain. Add YOUR-GITHUB-USERNAME.github.io. Enter only the hostname: no https://, no repository path, and no trailing slash. If you use a custom domain later, add that hostname too.

PART 3 — PUT YOUR FIREBASE WEB CONFIG INTO THE WEBSITE
1. On your computer, open firebase-config.js in a plain-text editor.
2. In Firebase Project settings > General > Your apps > your Web App > Config, copy the exact values for apiKey, authDomain, projectId, and appId.
3. Replace the four placeholders in firebase-config.js, keeping the quotes and commas. Example structure (these are NOT real credentials):

export const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_ACTUAL_APP_ID"
};

export const firebaseIsConfigured =
  !firebaseConfig.apiKey.includes("PASTE_") &&
  !firebaseConfig.projectId.includes("PASTE_") &&
  !firebaseConfig.appId.includes("PASTE_");

Keep the rest of the file unchanged. Do not paste a service-account key, private key, or OAuth client secret into the website. The Firebase web config is intended for browser code; Firestore Security Rules protect the data.
4. Save firebase-config.js.
5. Return to your GitHub repository. Choose Add file > Upload files. Upload the changed firebase-config.js into the repository root, replacing the existing file. Commit the change. GitHub Pages will redeploy automatically because it publishes from the main branch root.

PART 4 — MOVE YOUR OLD WATCH RECORDS AND TEST SYNC
1. After the new GitHub Pages site has deployed, open https://YOUR-GITHUB-USERNAME.github.io/kabuki-watch-log/ .
2. Before signing in, use “Restore backup” and select the JSON backup you exported from the old website. Confirm the restore.
3. Click “Continue with Google” and sign in with the Google account you enabled in Firebase. Your restored entries will upload to Firestore.
4. Open the same GitHub Pages address on your other devices and sign in with the same Google account. The watch log should sync across those devices.
5. Keep the JSON backup as an extra precaution.

UPDATES LATER
- Adding, editing, or deleting a Kabuki entry does not require publishing; those are data changes.
- Changing the website code, design, or features requires a new GitHub commit. Upload the changed file(s) to the same repository paths and commit. GitHub Pages will deploy the update automatically.
- Changing Firestore rules requires publishing the new rules in Firebase Console > Firestore > Rules as well; GitHub Pages does not publish database rules automatically.

PRIVACY
- GitHub Pages serves a public website. The web app source and Firebase web config are visible to visitors.
- Your watch entries are not stored in the repository. They are stored in Firestore under users/{your Firebase Auth UID}/entries and protected by the supplied rules.
- Do not commit backups, personal exports, service-account keys, or private credentials to GitHub.
