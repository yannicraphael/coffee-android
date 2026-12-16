// Rückgängig beim Löschen (Brief Schritt 8, Entscheid C1).
// Löschen merkt sich den Eintrag zuerst nur als «vorgemerkt»: Listen blenden ihn sofort aus,
// die Daten bleiben aber unverändert. Erst nach Ablauf (5 s), beim nächsten Löschen oder wenn die
// App in den Hintergrund geht, wird wirklich gelöscht. Erst dann entsteht der Löschmarker und der
// Sync sendet. Rückgängig = Vormerkung verwerfen, es ist nie etwas gesendet worden.

export const UNDO_MS = 5000;

// Daten so, wie die Bildschirme sie sehen sollen: ohne den vorgemerkten Eintrag.
// Bei einer Bohne verschwinden auch ihre Bezüge (deleteBean löscht sie ebenfalls).
export function hidePending(data, pending) {
  if (!data || !pending) return data;
  if (pending.kind === 'shot') {
    return { ...data, shots: data.shots.filter((s) => s.id !== pending.id) };
  }
  if (pending.kind === 'bean') {
    return {
      ...data,
      beans: data.beans.filter((b) => b.id !== pending.id),
      shots: data.shots.filter((s) => s.beanId !== pending.id),
      lastBeanId: data.lastBeanId === pending.id ? null : data.lastBeanId,
    };
  }
  return data;
}

// Steuerung ohne React, damit sie testbar ist.
// commit(pending) löscht wirklich, onChange(pending|null) meldet den Zustand an die Oberfläche.
export function createPendingDelete({ commit, onChange = () => {}, delay = UNDO_MS, timers = globalThis }) {
  let pending = null;
  let timer = null;

  const set = (p) => { pending = p; onChange(p); };
  const stop = () => { if (timer != null) timers.clearTimeout(timer); timer = null; };

  // Vorgemerktes sofort ausführen (Ablauf, App im Hintergrund, nächstes Löschen).
  const flush = () => {
    stop();
    if (!pending) return;
    const p = pending;
    set(null);
    commit(p);
  };

  return {
    request(kind, id) {
      flush();
      set({ kind, id, until: Date.now() + delay });
      timer = timers.setTimeout(flush, delay);
    },
    undo() {
      stop();
      if (!pending) return false;
      set(null);
      return true;
    },
    flush,
    get pending() { return pending; },
  };
}
