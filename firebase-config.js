// Firebase web app configuration.
// Fill this in from Firebase Console > Project settings > Your apps > Web app.
// These web configuration values identify your Firebase project; they are not server secrets.
export const firebaseConfig = {
  apiKey: "AIzaSyBL98TnlGw1lCshbmfEnmUNQiTsdCGD720",
  authDomain: "kabuki-watch-log.firebaseapp.com",
  projectId: "kabuki-watch-log",
  appId: "1:215223408256:web:a00fefa878ad8a9550b865"
};

export const firebaseIsConfigured =
  !firebaseConfig.apiKey.includes("PASTE_") &&
  !firebaseConfig.projectId.includes("PASTE_") &&
  !firebaseConfig.appId.includes("PASTE_");
