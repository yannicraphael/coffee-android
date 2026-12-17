// Speicherschicht der App. Die Oberfläche spricht nur mit dieser Datei.
// Der Unterbau (adapter) ist austauschbar und muss nur zwei asynchrone Funktionen haben:
//   getItem(key) -> string | null
//   setItem(key, value) -> true (dauerhaft gespeichert) | false (nur im Arbeitsspeicher)
// Im Artefakt/Browser: localStorageAdapter. In der APK: Capacitor Preferences (preferencesAdapter)
// mit derselben Form, die Oberfläche bleibt unverändert.
//
// Zwei getrennte Einträge: "data" (Bohnen, Bezüge, Geräte; wird später synchronisiert)
// und "prefs" (Einstellungen nur für dieses Handy, z. B. die Sprache).

import { createLocalStorageAdapter } from './localStorageAdapter.js';
import { createPreferencesAdapter } from './preferencesAdapter.js';
import { isNative } from '../platform/native.js';
import { emptyData, migrate } from '../data/model.js';
import { freshSync, normalizeSync } from '../sync/syncState.js';

const KEY = 'barista.data';
const PREFS_KEY = 'barista.prefs';
const SYNC_KEY = 'barista.sync';
const SNAP_KEY = 'barista.snapshots'; // automatische Sicherungen im Handy (data/extras.js)

function defaultAdapter() {
  const local = createLocalStorageAdapter();
  return isNative ? createPreferencesAdapter(local) : local;
}

export function createStorage(adapter = defaultAdapter()) {
  return {
    get persistent() {
      return adapter.persistent !== false;
    },
    async load() {
      try {
        const raw = await adapter.getItem(KEY);
        if (!raw) return { data: null, fresh: true };
        return { data: migrate(JSON.parse(raw)), fresh: false };
      } catch (err) {
        console.warn('Laden fehlgeschlagen', err);
        return { data: emptyData(), fresh: true, error: true };
      }
    },
    async save(data) {
      try {
        return await adapter.setItem(KEY, JSON.stringify(data));
      } catch (err) {
        console.warn('Speichern fehlgeschlagen', err);
        return false;
      }
    },
    async loadPrefs() {
      try {
        const raw = await adapter.getItem(PREFS_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    },
    // Sync-Stand dieses Handys: was ist schon auf dem Server (pushed), bis wann wurde gelesen (seen),
    // muss alles neu geladen werden (fullPull). Details in sync/syncState.js.
    async loadSync() {
      try {
        const raw = await adapter.getItem(SYNC_KEY);
        return raw ? normalizeSync(JSON.parse(raw)) : freshSync();
      } catch {
        return freshSync();
      }
    },
    async saveSync(state) {
      try {
        return await adapter.setItem(SYNC_KEY, JSON.stringify(state));
      } catch {
        return false;
      }
    },
    async loadSnapshots() {
      try {
        const raw = await adapter.getItem(SNAP_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    async saveSnapshots(list) {
      try {
        return await adapter.setItem(SNAP_KEY, JSON.stringify(list));
      } catch {
        return false;
      }
    },
    async savePrefs(prefs) {
      try {
        return await adapter.setItem(PREFS_KEY, JSON.stringify(prefs));
      } catch {
        return false;
      }
    },
  };
}

export const storage = createStorage();
