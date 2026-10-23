// Speicherschicht der App. Die Oberfläche spricht nur mit dieser Datei.
// Der Unterbau (adapter) ist austauschbar und muss nur zwei asynchrone Funktionen haben:
//   getItem(key) -> string | null
//   setItem(key, value) -> true (dauerhaft gespeichert) | false (nur im Arbeitsspeicher)
// Im Artefakt/Browser: localStorageAdapter. In der APK (Phase 4): ein Capacitor-Adapter
// mit derselben Form, die Oberfläche bleibt unverändert.
//
// Zwei getrennte Einträge: "data" (Bohnen, Bezüge, Geräte; wird später synchronisiert)
// und "prefs" (Einstellungen nur für dieses Handy, z. B. die Sprache).

import { createLocalStorageAdapter } from './localStorageAdapter.js';
import { emptyData, migrate } from '../data/model.js';

const KEY = 'barista.data';
const PREFS_KEY = 'barista.prefs';

export function createStorage(adapter = createLocalStorageAdapter()) {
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
