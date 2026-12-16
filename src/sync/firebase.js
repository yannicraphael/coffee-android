// Dünne Anbindung an Firebase (Login und Datenbank). Wird erst geladen, wenn der Sync eingeschaltet ist.
import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, doc, initializeFirestore, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { firebaseConfig } from './firebaseConfig.js';

const app = initializeApp(firebaseConfig);
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
// Long-Polling automatisch erkennen: im WebView von Android ist das robuster als WebSockets.
const db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });

export const watchAuth = (cb) => onAuthStateChanged(auth, cb);
export const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
export const logout = () => signOut(auth);

// Meldet nur Dokumente, die vom Server stammen (nicht unsere eigenen, noch nicht bestätigten Schreibvorgänge).
// onDocs(docs, fromCache): fromCache = nur aus dem Zwischenspeicher des Handys, nicht vom Server.
// onReady kommt einmal, sobald der Stand vollständig vom Server (nicht nur aus dem Zwischenspeicher) da ist.
export function watch(kind, since, onDocs, onError, onReady = () => {}) {
  let ready = false;
  const markReady = (snap) => {
    if (!ready && !snap.metadata.fromCache) { ready = true; onReady(); }
  };
  const opts = { includeMetadataChanges: true };
  if (kind === 'meta') {
    return onSnapshot(doc(db, 'meta', 'shared'), opts, (snap) => {
      if (snap.exists() && !snap.metadata.hasPendingWrites) onDocs([snap.data()], snap.metadata.fromCache);
      markReady(snap);
    }, onError);
  }
  const q = query(collection(db, kind), where('updatedAt', '>', since));
  return onSnapshot(q, opts, (snap) => {
    const docs = snap.docChanges().filter((c) => c.type !== 'removed' && !c.doc.metadata.hasPendingWrites).map((c) => c.doc.data());
    if (docs.length) onDocs(docs, snap.metadata.fromCache);
    markReady(snap);
  }, onError);
}

export function push({ kind, id, doc: data }) {
  return setDoc(doc(db, kind, id), data);
}
