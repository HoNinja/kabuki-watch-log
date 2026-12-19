import { firebaseConfig, firebaseIsConfigured } from "./firebase-config.js";

const statusEl = document.getElementById("cloudStatus");
const badgeEl = document.getElementById("cloudBadge");
const signInButton = document.getElementById("googleSignIn");
const signOutButton = document.getElementById("googleSignOut");
const STORAGE_KEY = "kabuki-watch-log-v1";
const MEDIA_DB_NAME = "kabuki-watch-log-media-v1";
let mediaDbPromise;

function setStatus(message, state = "neutral") {
  if (statusEl) statusEl.textContent = message;
  if (badgeEl) {
    badgeEl.textContent = state === "connected" ? "Connected" : state === "working" ? "Syncing…" : state === "error" ? "Needs attention" : "Not connected";
    badgeEl.style.color = state === "connected" ? "#c8e3c3" : state === "error" ? "#f2b7ad" : "";
  }
}

function openMediaDB() {
  if (!("indexedDB" in window)) return Promise.reject(new Error("Photo storage is unavailable in this browser."));
  if (!mediaDbPromise) mediaDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(MEDIA_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("attachments")) db.createObjectStore("attachments", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open photo storage."));
  });
  return mediaDbPromise;
}

async function getMedia(id) {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("attachments", "readonly");
    const request = tx.objectStore("attachments").get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

async function putMedia(item) {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("attachments", "readwrite");
    tx.objectStore("attachments").put(item);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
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
  const attachments = Array.isArray(record.attachments) ? record.attachments.map(({ dataUrl, ...meta }) => meta) : [];
  return {
    ...record,
    status: record.status === "planned" ? "planned" : "watched",
    attachments,
    createdAt,
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : createdAt
  };
}

function newestRecord(a, b) {
  const aa = normaliseRecord(a);
  const bb = normaliseRecord(b);
  return (aa.updatedAt || "") >= (bb.updatedAt || "") ? aa : bb;
}

function writeLocal(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records.map(normaliseRecord)));
  window.dispatchEvent(new CustomEvent("kabuki:cloud-update"));
}

async function localRecordForCloud(record) {
  const attachments = [];
  for (const meta of record.attachments || []) {
    const media = await getMedia(meta.id);
    if (!media?.dataUrl) {
      throw new Error(`The photo “${meta.name || meta.kind || "keepsake"}” is not available on this device. Restore a full JSON backup before syncing this entry.`);
    }
    attachments.push({ ...meta, dataUrl: media.dataUrl });
  }
  return { ...record, attachments };
}

async function cloudRecordForLocal(raw) {
  const attachments = [];
  for (const item of raw.attachments || []) {
    if (item.dataUrl) {
      await putMedia({ id: item.id, kind: item.kind || "Keepsake", name: item.name || "Kabuki keepsake", dataUrl: item.dataUrl, createdAt: item.createdAt || new Date().toISOString() });
    }
    const { dataUrl, ...meta } = item;
    attachments.push(meta);
  }
  return normaliseRecord({ ...raw, attachments });
}

function showError(error) {
  console.error("Kabuki cloud sync:", error);
  const messages = {
    "auth/unauthorized-domain": "This website address is not authorised for Google sign-in yet. Add its hostname in Firebase Authentication settings.",
    "auth/popup-closed-by-user": "Google sign-in was closed before it finished. Please try again.",
    "permission-denied": "Firestore denied access. Check that the supplied security rules are published.",
    "unavailable": "Cloud service is temporarily unavailable. Your local copy is still saved.",
    "resource-exhausted": "Firebase reported a size or quota limit. Your local copy is still saved."
  };
  setStatus(messages[error?.code] || `Cloud sync could not complete: ${error?.message || "unknown error"}. Your local copy remains on this device.`, "error");
}

if (!firebaseIsConfigured) {
  setStatus("One-time setup needed: configure Firebase Authentication and Firestore, then paste your web app config into firebase-config.js.");
  signInButton.disabled = true;
  signInButton.title = "Complete the Firebase setup described in your setup guide first.";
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

    async function uploadRecords(entries) {
      if (!activeUser) return;
      const user = activeUser;
      let failedUploads = 0;
      uploadQueue = uploadQueue.catch(() => {}).then(async () => {
        for (const entry of entries) {
          try {
            const cloudEntry = await localRecordForCloud(normaliseRecord(entry));
            const sizeBytes = new Blob([JSON.stringify(cloudEntry)]).size;
            if (sizeBytes > 900000) throw new Error("This entry is too large to fit safely in one Firestore document. Remove a keepsake photo and try again.");
            const ref = firestoreModule.doc(db, "users", user.uid, "entries", entry.id);
            await firestoreModule.setDoc(ref, cloudEntry);
          } catch (error) {
            failedUploads += 1;
            console.error("Kabuki record upload skipped:", entry.id, error);
            setStatus(`A record could not sync: ${error.message || "check its keepsake photos"}. Other records remain available locally.`, "error");
          }
        }
      });
      await uploadQueue;
      if (activeUser?.uid === user.uid && failedUploads === 0) setStatus(`Signed in as ${user.email || "your Google account"}. Your watch log and keepsake photos are synced.`, "connected");
    }

    async function uploadLocalRecords() {
      if (!activeUser) return;
      await uploadRecords(localRecords().map(normaliseRecord));
    }

    function startSync(user) {
      if (stopSnapshot) stopSnapshot();
      activeUser = user;
      firstSnapshotHandled = false;
      setStatus(`Signed in as ${user.email || "your Google account"}. Checking your cloud watch log…`, "working");
      const entriesRef = firestoreModule.collection(db, "users", user.uid, "entries");
      stopSnapshot = firestoreModule.onSnapshot(entriesRef, async snapshot => {
        try {
          // Download and store any cloud keepsake images in IndexedDB before merging records.
          const cloud = [];
          for (const docSnap of snapshot.docs) {
            cloud.push(await cloudRecordForLocal({ ...docSnap.data(), id: docSnap.id }));
          }

          const local = localRecords().map(normaliseRecord);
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

          // Upload local-only records and local versions newer than the cloud copy.
          const uploads = [];
          for (const item of merged) {
            const remote = cloudById.get(item.id);
            if (!remote || (item.updatedAt || "") > (remote.updatedAt || "")) uploads.push(item);
          }
          if (uploads.length) await uploadRecords(uploads);
          firstSnapshotHandled = true;
          if (activeUser?.uid === user.uid) setStatus(`Signed in as ${user.email || "your Google account"}. Your archive and keepsakes are synced across devices.`, "connected");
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
        if (error?.code === "auth/popup-blocked" || error?.code === "auth/operation-not-supported-in-this-environment") {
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
