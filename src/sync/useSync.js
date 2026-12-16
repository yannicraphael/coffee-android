// Sync-Motor: Anmeldung, Änderungen vom anderen Handy einspielen, eigene Änderungen hochladen.
// Die Daten bleiben lokal die Wahrheit (offline-first); der Server ist der Treffpunkt.
import { useCallback, useEffect, useRef, useState } from 'react';
import { storage } from '../storage/storage.js';
import { KINDS, pendingPushes } from './merge.js';
import { canPush, freshSync, needsAttention, noteRemote, watchSince } from './syncState.js';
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
  const [state, setState] = useState({ status: 'off', user: null, uid: null, error: null, lastSync: prefs?.lastSync || 0, contact: false });
  const startedAt = useRef(Date.now());
  const [, setTick] = useState(0); // für den Sync-Punkt: regelmässig neu prüfen
  const dataRef = useRef(data);
  dataRef.current = data;
  const syncRef = useRef(null); // { pushed, seen }
  const live = useRef({ user: false, flushing: false, again: false, timer: null, ready: new Set() });
  const [gen, setGen] = useState(0); // erhöht nach «Alles löschen»/Import: Abgleich startet neu
  const apply = useRef(applyRemote);
  apply.current = applyRemote;

  const patch = useCallback((p) => setState((s) => ({ ...s, ...p })), []);
  const persist = () => storage.saveSync(syncRef.current);
  // Bestätigter Kontakt zum Server (nicht nur Zwischenspeicher): «Zuletzt abgeglichen» nachführen.
  const contact = useCallback(() => {
    const now = Date.now();
    updatePrefs({ lastSync: now });
    patch({ lastSync: now, contact: true });
  }, [patch, updatePrefs]);

  const flush = useCallback(async () => {
    const l = live.current;
    if (!l.user || !syncRef.current) return;
    // Nach einem Neuanfang erst senden, wenn alles vom Server geladen ist (sonst überschreibt Altes Neueres).
    if (!canPush(syncRef.current, l.ready, WATCHED)) return;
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
    else { patch({ status: 'ok', error: null }); contact(); }
    if (l.again) { l.again = false; flush(); }
  }, [patch, contact]);

  // Änderungen vom Server einspielen und merken, was dort schon steht.
  const onDocs = useCallback((kind, docs, fromCache) => {
    noteRemote(syncRef.current, kind, docs);
    persist();
    apply.current(kind === 'meta' ? { meta: docs[0] } : { [kind]: docs });
    patch({ status: 'ok', error: null });
    if (!fromCache) contact();
  }, [patch, contact]);

  // Eine Sammlung ist vollständig vom Server da. Sind es alle, ist der Neuanfang abgeschlossen.
  const onReady = useCallback((kind) => {
    const l = live.current;
    l.ready.add(kind);
    contact();
    const sync = syncRef.current;
    if (sync.fullPull && WATCHED.every((k) => l.ready.has(k))) {
      sync.fullPull = false;
      persist();
      flush();
    }
  }, [flush, contact]);

  useEffect(() => {
    if (!available || !prefs?.syncOn) { patch({ status: 'off', user: null, uid: null }); return undefined; }
    let cancelled = false;
    let unsubAuth = () => {};
    let unsubs = [];
    // Neustart nach «Alles löschen»/Import: angemeldet bleiben, kein Startbildschirm.
    setState((st) => ({ ...st, status: st.user ? 'syncing' : 'connecting' }));
    (async () => {
      if (!syncRef.current) syncRef.current = await storage.loadSync();
      const fb = await loadFirebase();
      if (cancelled) return;
      unsubAuth = fb.watchAuth((user) => {
        unsubs.forEach((u) => u());
        unsubs = [];
        live.current.user = Boolean(user);
        live.current.ready = new Set();
        if (!user) { patch({ status: 'signedout', user: null, uid: null }); return; }
        patch({ status: 'syncing', user: user.email, uid: user.uid });
        unsubs = WATCHED.map((kind) => fb.watch(kind, watchSince(syncRef.current, kind), (docs, fromCache) => onDocs(kind, docs, fromCache),
          (err) => patch({ status: 'error', error: errorKey(err) }), () => onReady(kind)));
        flush();
      });
    })().catch((err) => patch({ status: 'error', error: errorKey(err) }));
    return () => { cancelled = true; unsubAuth(); unsubs.forEach((u) => u()); live.current.user = false; };
  }, [available, prefs?.syncOn, gen, patch, onDocs, onReady, flush]);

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
      updatePrefs({ syncOn: true, localOnly: false });
      return null;
    } catch (err) {
      return { key: errorKey(err), code: err?.code || err?.message || '' };
    }
  }, [updatePrefs]);

  const signOut = useCallback(async () => {
    try { const fb = await loadFirebase(); await fb.logout(); } catch { /* egal */ }
    updatePrefs({ syncOn: false });
  }, [updatePrefs]);

  // Nach «Alles löschen» oder dem Einlesen eines Backups: Sync-Stand vergessen. Beim nächsten Abgleich
  // kommt alles vom Server (neuere Änderung gewinnt), erst danach wird gesendet. Wirkt auch ohne Anmeldung.
  const restart = useCallback(() => {
    live.current.user = false;
    live.current.ready = new Set();
    syncRef.current = freshSync();
    setGen((g) => g + 1);
    return persist();
  }, []);

  // Sync-Punkt: einmal kurz nach Ablauf der Schonfrist und danach jede Minute neu prüfen.
  useEffect(() => {
    if (!available || !prefs?.syncOn) return undefined;
    const id = setInterval(() => setTick((n) => n + 1), 60000);
    const first = setTimeout(() => setTick((n) => n + 1), 61000);
    return () => { clearInterval(id); clearTimeout(first); };
  }, [available, prefs?.syncOn]);
  // prefs sind beim allerersten Aufruf noch nicht geladen: gespeicherten Stand hier nachziehen.
  const lastSync = Math.max(state.lastSync || 0, prefs?.lastSync || 0);
  const attention = needsAttention({
    on: available && Boolean(prefs?.syncOn), status: state.status, lastSync,
    contact: state.contact, startedAt: startedAt.current,
  });

  return { available, ...state, lastSync, attention, signIn, signOut, syncNow: flush, restart };
}
