// Sync-Motor: Anmeldung, Änderungen vom anderen Handy einspielen, eigene Änderungen hochladen.
// Die Daten bleiben lokal die Wahrheit (offline-first); der Server ist der Treffpunkt.
import { useCallback, useEffect, useRef, useState } from 'react';
import { storage } from '../storage/storage.js';
import { KINDS, pendingPushes } from './merge.js';

const DAY = 86400000; // Sicherheitsabstand für leicht abweichende Handy-Uhren
const PUSH_TIMEOUT = 15000;
const WATCHED = [...KINDS, 'meta'];

let fbPromise = null;
const loadFirebase = () => (fbPromise ||= (__SYNC__ ? import('./firebase.js') : Promise.reject(new Error('sync off'))));

// Übersetzt Firebase-Fehlercodes in Schlüssel (sync.err.*).
export function errorKey(err) {
  const code = err?.code || '';
  if (/invalid-credential|wrong-password|user-not-found|invalid-email|missing-password/.test(code)) return 'sync.err.credentials';
  if (/network|unavailable|timeout/.test(code) || err?.message === 'timeout') return 'sync.err.network';
  if (/permission-denied/.test(code)) return 'sync.err.denied';
  if (/too-many-requests/.test(code)) return 'sync.err.tooMany';
  return 'sync.err.other';
}

export function useSync({ data, prefs, updatePrefs, applyRemote }) {
  const available = typeof __SYNC__ !== 'undefined' && __SYNC__;
  const [state, setState] = useState({ status: 'off', user: null, error: null, lastSync: prefs?.lastSync || 0 });
  const dataRef = useRef(data);
  dataRef.current = data;
  const syncRef = useRef(null); // { pushed, seen }
  const live = useRef({ user: false, flushing: false, again: false, timer: null });
  const apply = useRef(applyRemote);
  apply.current = applyRemote;

  const patch = useCallback((p) => setState((s) => ({ ...s, ...p })), []);
  const persist = () => storage.saveSync(syncRef.current);

  const flush = useCallback(async () => {
    const l = live.current;
    if (!l.user || !syncRef.current) return;
    if (l.flushing) { l.again = true; return; }
    const todo = pendingPushes(dataRef.current, syncRef.current.pushed);
    if (!todo.length) { patch({ status: 'ok', error: null }); return; }
    l.flushing = true;
    patch({ status: 'syncing' });
    const fb = await loadFirebase();
    const results = await Promise.allSettled(todo.map((item) => Promise.race([
      fb.push(item).then(() => item),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), PUSH_TIMEOUT)),
    ])));
    let failed = null;
    for (const r of results) {
      if (r.status === 'fulfilled') syncRef.current.pushed[r.value.key] = Math.max(syncRef.current.pushed[r.value.key] ?? -1, r.value.ts);
      else failed = failed || r.reason;
    }
    persist();
    l.flushing = false;
    if (failed) patch({ status: 'error', error: errorKey(failed) });
    else { const now = Date.now(); updatePrefs({ lastSync: now }); patch({ status: 'ok', error: null, lastSync: now }); }
    if (l.again) { l.again = false; flush(); }
  }, [patch, updatePrefs]);

  // Änderungen vom Server einspielen und merken, was dort schon steht.
  const onDocs = useCallback((kind, docs) => {
    const sync = syncRef.current;
    for (const d of docs) {
      const key = kind === 'meta' ? 'meta' : `${kind}/${d.id}`;
      sync.pushed[key] = Math.max(sync.pushed[key] ?? -1, d.updatedAt || 0);
      sync.seen[kind] = Math.max(sync.seen[kind] || 0, d.updatedAt || 0);
    }
    persist();
    apply.current(kind === 'meta' ? { meta: docs[0] } : { [kind]: docs });
    const now = Date.now();
    updatePrefs({ lastSync: now });
    patch({ status: 'ok', error: null, lastSync: now });
  }, [patch, updatePrefs]);

  useEffect(() => {
    if (!available || !prefs?.syncOn) { patch({ status: 'off', user: null }); return undefined; }
    let cancelled = false;
    let unsubAuth = () => {};
    let unsubs = [];
    patch({ status: 'connecting' });
    (async () => {
      syncRef.current = await storage.loadSync();
      syncRef.current.pushed ||= {};
      syncRef.current.seen ||= {};
      const fb = await loadFirebase();
      if (cancelled) return;
      unsubAuth = fb.watchAuth((user) => {
        unsubs.forEach((u) => u());
        unsubs = [];
        live.current.user = Boolean(user);
        if (!user) { patch({ status: 'signedout', user: null }); return; }
        patch({ status: 'syncing', user: user.email });
        unsubs = WATCHED.map((kind) => fb.watch(kind, Math.max(0, (syncRef.current.seen[kind] || 0) - DAY), (docs) => onDocs(kind, docs),
          (err) => patch({ status: 'error', error: errorKey(err) })));
        flush();
      });
    })().catch((err) => patch({ status: 'error', error: errorKey(err) }));
    return () => { cancelled = true; unsubAuth(); unsubs.forEach((u) => u()); live.current.user = false; };
  }, [available, prefs?.syncOn, patch, onDocs, flush]);

  // Eigene Änderungen kurz sammeln und dann hochladen.
  useEffect(() => {
    if (!live.current.user) return undefined;
    clearTimeout(live.current.timer);
    live.current.timer = setTimeout(flush, 1200);
    return () => clearTimeout(live.current.timer);
  }, [data, flush]);

  const signIn = useCallback(async (email, password) => {
    try {
      const fb = await loadFirebase();
      await fb.login(email.trim().toLowerCase(), password);
      updatePrefs({ syncOn: true });
      return null;
    } catch (err) {
      return { key: errorKey(err), code: err?.code || err?.message || '' };
    }
  }, [updatePrefs]);

  const signOut = useCallback(async () => {
    try { const fb = await loadFirebase(); await fb.logout(); } catch { /* egal */ }
    updatePrefs({ syncOn: false });
  }, [updatePrefs]);

  return { available, ...state, signIn, signOut, syncNow: flush };
}
