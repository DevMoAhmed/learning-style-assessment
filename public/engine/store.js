// Progress storage: local-first, synced to Firestore one document per item.
//
// Fixes over the English app:
// - localStorage keys include the app AND the user, so one person's data never
//   reaches another account on the same browser,
// - every item has its own timestamp; sync merges item by item (newest wins),
//   so a cloud update can't wipe changes that aren't uploaded yet,
// - cloud path: learn/{uid}/{app}/{key}, readable and writable only by that uid
//   (see firestore.rules in the repo).
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore, collection, getDocs, onSnapshot, writeBatch, doc,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Public web config (safe to ship; access is controlled by Firestore rules).
export const firebaseConfig = {
  apiKey: "AIzaSyBuL9tK-UJ10HvzwPocXNIYjXGjDKtDB3E",
  authDomain: "englishboard-adc4c.firebaseapp.com",
  projectId: "englishboard-adc4c",
  storageBucket: "englishboard-adc4c.firebasestorage.app",
  messagingSenderId: "552512992591",
  appId: "1:552512992591:web:993f1a4aa9b9b61600813a",
};

const fbApp = getApps()[0] || initializeApp(firebaseConfig);
export const auth = getAuth(fbApp);
const db = getFirestore(fbApp);

export function createStore(appId) {
  let uid = "guest";
  let mem = {};          // key -> { v, t }
  let dirty = new Set(); // keys changed locally and not yet uploaded
  let unsub = null, flushTimer = null;
  let status = "local";  // local | syncing | synced | offline | denied
  const listeners = new Set();
  const statusListeners = new Set();

  const lsKey = () => `learn:${appId}:${uid}`;
  const setStatus = (s) => { status = s; statusListeners.forEach((f) => f(s)); };
  const emit = (keys) => listeners.forEach((f) => f(keys));

  function loadLocal() {
    try { mem = JSON.parse(localStorage.getItem(lsKey()) || "{}"); } catch { mem = {}; }
    try { dirty = new Set(JSON.parse(localStorage.getItem(lsKey() + ":dirty") || "[]")); } catch { dirty = new Set(); }
  }
  function saveLocal() {
    try {
      localStorage.setItem(lsKey(), JSON.stringify(mem));
      localStorage.setItem(lsKey() + ":dirty", JSON.stringify([...dirty]));
    } catch (e) { console.warn("local save failed", e); }
  }

  const colRef = () => collection(db, "learn", uid, appId);
  const docId = (key) => key.replace(/\//g, "_");

  async function flush() {
    clearTimeout(flushTimer);
    if (uid === "guest" || !dirty.size) return;
    const keys = [...dirty];
    setStatus("syncing");
    try {
      for (let i = 0; i < keys.length; i += 400) {
        const batch = writeBatch(db);
        keys.slice(i, i + 400).forEach((k) => {
          const it = mem[k];
          if (it) batch.set(doc(colRef(), docId(k)), { k, v: it.v === undefined ? null : it.v, t: it.t });
        });
        await batch.commit();
      }
      keys.forEach((k) => { if (mem[k]) dirty.delete(k); });
      saveLocal();
      setStatus("synced");
    } catch (e) {
      console.warn("sync failed", e);
      setStatus(e.code === "permission-denied" ? "denied" : "offline");
      flushTimer = setTimeout(flush, 30000);
    }
  }
  const scheduleFlush = () => { clearTimeout(flushTimer); flushTimer = setTimeout(flush, 1500); };

  function mergeRemote(items) {
    const changed = [];
    for (const { k, v, t } of items) {
      if (!k) continue;
      const local = mem[k];
      if (!local || (t > local.t && !dirty.has(k))) { mem[k] = { v, t }; changed.push(k); }
      else if (local.t > t) dirty.add(k);
    }
    if (dirty.size && uid !== "guest") scheduleFlush();
    if (changed.length) { saveLocal(); emit(changed); }
  }

  async function attach(newUid) {
    unsub?.(); unsub = null;
    uid = newUid || "guest";
    loadLocal();
    emit(null);
    if (uid === "guest") { setStatus("local"); return; }
    setStatus("syncing");
    try {
      const snap = await getDocs(colRef());
      const remote = snap.docs.map((d) => d.data());
      // Local items the cloud doesn't have yet get uploaded.
      const remoteKeys = new Set(remote.map((r) => r.k));
      Object.keys(mem).forEach((k) => { if (!remoteKeys.has(k)) dirty.add(k); });
      mergeRemote(remote);
      await flush();
      if (status === "syncing") setStatus("synced");
      unsub = onSnapshot(colRef(), (s) => {
        mergeRemote(s.docChanges().filter((c) => c.type !== "removed" && !c.doc.metadata.hasPendingWrites).map((c) => c.doc.data()));
      }, (e) => setStatus(e.code === "permission-denied" ? "denied" : "offline"));
    } catch (e) {
      console.warn("cloud load failed", e);
      setStatus(e.code === "permission-denied" ? "denied" : "offline");
    }
  }

  // Guest progress is only moved into an account when the person says so.
  function guestData() {
    try { return JSON.parse(localStorage.getItem(`learn:${appId}:guest`) || "{}"); } catch { return {}; }
  }
  function importGuest() {
    const g = guestData();
    for (const [k, it] of Object.entries(g)) {
      if (!mem[k] || it.t > mem[k].t) { mem[k] = it; dirty.add(k); }
    }
    saveLocal(); emit(null); scheduleFlush();
    localStorage.removeItem(`learn:${appId}:guest`);
  }

  window.addEventListener("online", () => dirty.size && flush());
  window.addEventListener("pagehide", () => { saveLocal(); flush(); });

  loadLocal();

  return {
    get: (key, def) => (mem[key] ? mem[key].v : def),
    set(key, value) {
      mem[key] = { v: value, t: Date.now() };
      dirty.add(key);
      saveLocal();
      emit([key]);
      scheduleFlush();
    },
    // All items whose key starts with prefix, as { restOfKey: value }.
    all(prefix) {
      const out = {};
      for (const k in mem) if (k.startsWith(prefix) && mem[k].v != null) out[k.slice(prefix.length)] = mem[k].v;
      return out;
    },
    attach, flush, importGuest,
    guestCount: () => Object.keys(guestData()).length,
    get uid() { return uid; },
    get status() { return status; },
    onChange: (f) => (listeners.add(f), () => listeners.delete(f)),
    onStatus: (f) => (statusListeners.add(f), () => statusListeners.delete(f)),
    exportJSON: () => JSON.stringify(Object.fromEntries(Object.entries(mem).map(([k, it]) => [k, it.v])), null, 1),
  };
}

// ---------- sign-in ----------
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export async function signIn() {
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    // Phones often block popups: fall back to a full-page redirect.
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") {
      await signInWithRedirect(auth, provider);
      return;
    }
    throw e;
  }
}
export const signOutUser = () => signOut(auth);
export const onUser = (f) => {
  getRedirectResult(auth).catch((e) => console.warn("redirect sign-in", e.code));
  return onAuthStateChanged(auth, f);
};
export const authMessage = (code) => ({
  "auth/popup-closed-by-user": "Sign-in was closed.",
  "auth/cancelled-popup-request": "",
  "auth/unauthorized-domain": "This web address isn't allowed in Firebase yet (Authentication → Settings → Authorized domains).",
  "auth/network-request-failed": "No connection. Try again.",
  "auth/too-many-requests": "Too many tries. Wait a minute.",
}[code] ?? ("Sign-in failed: " + code));
