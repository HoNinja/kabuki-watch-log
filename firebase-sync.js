import { firebaseConfig, firebaseIsConfigured } from "./firebase-config.js";

const statusEl = document.getElementById("cloudStatus");
const badgeEl = document.getElementById("cloudBadge");
const signInButton = document.getElementById("googleSignIn");
const signOutButton = document.getElementById("googleSignOut");
const STORAGE_KEY = "kabuki-watch-log-v1";

function setStatus(message, state = "neutral") {
  if (statusEl) statusEl.textContent = message;
  if (badgeEl) {
    badgeEl.textContent = state === "connected" ? "Connected" : state === "working" ? "Syncing…" : state === "error" ? "Needs attention" : "Not connected";
    badgeEl.style.color = state === "connected" ? "#58715d" : state === "error" ? "#9e3d32" : "";
  }
}

function localRecords() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(r => r && typeof r.id === "string") : [];
  } catch {
    return [];
  }
}

function normaliseRecord(record) {
  const now = new Date().toISOString();
  const createdAt = typeof record.createdAt === "string" ? record.createdAt : now;
  return { ...record, createdAt, updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : createdAt };
}

function newestRecord(a, b) {
  const aa = normaliseRecord(a);
  const bb = normaliseRecord(b);
  return (aa.updatedAt || "") >= (bb.updatedAt || "") ? aa : bb;
}

function writeLocal(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  window.dispatchEvent(new CustomEvent("kabuki:cloud-update"));
}

function showError(error) {
  console.error("Kabuki cloud sync:", error);
  const messages = {
    "auth/unauthorized-domain": "This website address is not authorised for Google sign-in yet. Add its domain in Firebase Authentication settings.",
    "auth/popup-closed-by-user": "Google sign-in was closed before it finished. Please try again.",
    "permission-denied": "Firestore denied access. Check that the supplied security rules are published.",
    "unavailable": "Cloud service is temporarily unavailable. Your local copy is still saved."
  };
  setStatus(messages[error?.code] || `Cloud sync could not complete: ${error?.message || "unknown error"}. Your local copy remains on this device.`, "error");
}

if (!firebaseIsConfigured) {
  setStatus("One-time setup needed: create a Firebase project, enable Google sign-in and Firestore, then paste your web app config into firebase-config.js.");
  signInButton.disabled = true;
  signInButton.title = "Complete the Firebase setup described in README-FIREBASE.txt first.";
} else {
  try {
    const [appModule, authModule, firestoreModule] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js")
    ]);

    const app = appModule.initializeApp(firebaseConfig);
    const auth = authModule.getAuth(app);
    const db = firestoreModule.getFirestore(app);
    await authModule.setPersistence(auth, authModule.browserLocalPersistence);

    let stopSnapshot = null;
    let activeUser = null;
    let uploadQueue = Promise.resolve();
    let firstSnapshotHandled = false;

    async function uploadLocalRecords() {
      if (!activeUser) return;
      const entries = localRecords().map(normaliseRecord);
      uploadQueue = uploadQueue.then(async () => {
        for (const entry of entries) {
          const ref = firestoreModule.doc(db, "users", activeUser.uid, "entries", entry.id);
          await firestoreModule.setDoc(ref, entry);
        }
      });
      try {
        await uploadQueue;
        if (activeUser) setStatus(`Signed in as ${activeUser.email || "your Google account"}. Your watch log is synced.`, "connected");
      } catch (error) {
        showError(error);
      }
    }

    function startSync(user) {
      if (stopSnapshot) stopSnapshot();
      activeUser = user;
      firstSnapshotHandled = false;
      setStatus(`Signed in as ${user.email || "your Google account"}. Checking your cloud watch log…`, "working");
      const entriesRef = firestoreModule.collection(db, "users", user.uid, "entries");
      stopSnapshot = firestoreModule.onSnapshot(entriesRef, async snapshot => {
        try {
          const local = localRecords().map(normaliseRecord);
          const cloud = snapshot.docs.map(item => normaliseRecord({ ...item.data(), id: item.id }));
          const localById = new Map(local.map(item => [item.id, item]));
          const cloudById = new Map(cloud.map(item => [item.id, item]));
          const mergedById = new Map();

          for (const item of cloud) mergedById.set(item.id, item);
          for (const item of local) {
            const other = cloudById.get(item.id);
            mergedById.set(item.id, other ? newestRecord(item, other) : item);
          }
          const merged = [...mergedById.values()];
          writeLocal(merged);

          // Upload local-only records and local versions that are newer than the cloud copy.
          for (const item of merged) {
            const remote = cloudById.get(item.id);
            if (!remote || (item.updatedAt || "") > (remote.updatedAt || "")) {
              await firestoreModule.setDoc(firestoreModule.doc(db, "users", user.uid, "entries", item.id), item);
            }
          }
          firstSnapshotHandled = true;
          if (activeUser?.uid === user.uid) setStatus(`Signed in as ${user.email || "your Google account"}. Your watch log is synced across devices.`, "connected");
        } catch (error) {
          showError(error);
        }
      }, showError);
    }

    signInButton.addEventListener("click", async () => {
      try {
        signInButton.disabled = true;
        const provider = new authModule.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        await authModule.signInWithPopup(auth, provider);
      } catch (error) {
        // If a browser blocks the popup, fall back to Google's full-page redirect flow.
        if (error?.code === "auth/popup-blocked") {
          try { await authModule.signInWithRedirect(auth, new authModule.GoogleAuthProvider()); }
          catch (redirectError) { showError(redirectError); signInButton.disabled = false; }
        } else {
          showError(error);
          signInButton.disabled = false;
        }
      }
    });

    signOutButton.addEventListener("click", async () => {
      try { await authModule.signOut(auth); }
      catch (error) { showError(error); }
    });

    window.addEventListener("kabuki:data-changed", () => {
      if (activeUser && firstSnapshotHandled) uploadLocalRecords();
    });

    authModule.onAuthStateChanged(auth, user => {
      activeUser = user;
      signInButton.hidden = Boolean(user);
      signOutButton.hidden = !user;
      if (user) {
        startSync(user);
      } else {
        if (stopSnapshot) stopSnapshot();
        stopSnapshot = null;
        firstSnapshotHandled = false;
        signInButton.disabled = false;
        setStatus("Not signed in. Your entries remain saved on this device. Sign in with Google to enable cloud sync.");
      }
    });

    authModule.getRedirectResult(auth).catch(showError);
  } catch (error) {
    showError(error);
  }
}
