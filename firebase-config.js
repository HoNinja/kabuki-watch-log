// Firebase web app configuration.
// Fill this in from Firebase Console > Project settings > Your apps > Web app.
// These web configuration values identify your Firebase project; they are not server secrets.
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY_HERE",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  appId: "PASTE_APP_ID_HERE"
};

export const firebaseIsConfigured =
  !firebaseConfig.apiKey.includes("PASTE_") &&
  !firebaseConfig.projectId.includes("PASTE_") &&
  !firebaseConfig.appId.includes("PASTE_");
