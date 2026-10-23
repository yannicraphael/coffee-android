// Unterbau für die APK: Capacitor Preferences (Android SharedPreferences) statt localStorage der WebView.
// Vorteil: überlebt das Leeren der WebView-Daten und wird von der automatischen Android-Sicherung erfasst.
// Beim ersten Start nach dem Umstieg werden vorhandene Daten aus localStorage einmalig übernommen und dort gelöscht.
import { Preferences } from '@capacitor/preferences';

export function createPreferencesAdapter(legacy) {
  return {
    name: 'preferences',
    persistent: true,
    async getItem(key) {
      const { value } = await Preferences.get({ key });
      if (value != null) return value;
      const old = await legacy.getItem(key);
      if (old != null) {
        await Preferences.set({ key, value: old });
        try { window.localStorage.removeItem(key); } catch { /* nicht verfügbar */ }
      }
      return old;
    },
    async setItem(key, value) {
      try {
        await Preferences.set({ key, value });
        return true;
      } catch {
        return false;
      }
    },
  };
}
