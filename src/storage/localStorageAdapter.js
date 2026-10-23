// Unterbau für Browser und Artefakt: localStorage.
// Jeder Zugriff steckt in try/catch. Ist localStorage gesperrt (privates Fenster,
// Vorschau, voller Speicher), läuft die App mit einem Zwischenspeicher im Arbeitsspeicher weiter.

export function createLocalStorageAdapter() {
  const memory = new Map();
  let available = true;

  try {
    const probe = '__barista_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
  } catch {
    available = false;
  }

  return {
    name: 'localStorage',
    get persistent() {
      return available;
    },
    async getItem(key) {
      if (available) {
        try {
          return window.localStorage.getItem(key);
        } catch {
          available = false;
        }
      }
      return memory.has(key) ? memory.get(key) : null;
    },
    async setItem(key, value) {
      memory.set(key, value);
      if (!available) return false;
      try {
        window.localStorage.setItem(key, value);
        return true;
      } catch {
        available = false;
        return false;
      }
    },
  };
}
