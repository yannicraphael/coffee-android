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
import { SCHEMA_VERSION, migrate } from '../data/model.js';
import { freshSync, normalizeSync } from '../sync/syncState.js';

const KEY = 'barista.data';
const PREFS_KEY = 'barista.prefs';
const SYNC_KEY = 'barista.sync';
const BROKEN_KEY = 'barista.data.broken'; // beschädigter Stand, aufgehoben vor dem Neuanfang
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
    // Scheitert das Laden, kommt nie ein leerer Datenstand zurück: Die App würde ihn sonst speichern und die
    // echten Daten überschreiben (Audit gesamt, R1). error: 'read' (Speicher nicht lesbar),
    // 'newer' (Daten aus einer neueren App-Version) oder 'broken' (beschädigt).
    async load() {
      let raw;
      try {
        raw = await adapter.getItem(KEY);
      } catch (err) {
        console.warn('Speicher nicht lesbar', err);
        return { data: null, fresh: false, error: 'read' };
      }
      if (!raw) return { data: null, fresh: true };
      try {
        const input = JSON.parse(raw);
        if (!input || typeof input !== 'object' || Array.isArray(input)) return { data: null, fresh: false, error: 'broken' };
        if (input.schemaVersion > SCHEMA_VERSION) return { data: null, fresh: false, error: 'newer' };
        return { data: migrate(input), fresh: false };
      } catch (err) {
        console.warn('Laden fehlgeschlagen', err);
        return { data: null, fresh: false, error: 'broken' };
      }
    },
    // Gespeicherter Text, so wie er ist (für «Daten sichern», auch wenn er sich nicht laden lässt).
    async loadRaw() {
      return adapter.getItem(KEY);
    },
    // Beschädigten Stand unter eigenem Schlüssel aufheben, bevor neu begonnen wird.
    async keepBroken() {
      try {
        const raw = await adapter.getItem(KEY);
        return Boolean(raw) && await adapter.setItem(BROKEN_KEY, raw);
      } catch {
        return false;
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
