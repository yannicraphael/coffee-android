// Ablauf der Meldungen, ohne React (testbar). Gebraucht von Toast.jsx.
// Höchstens eine Meldung ist sichtbar. Eine Meldung mit Knopf («Rückgängig») bleibt stehen, bis ihre Zeit um ist,
// sie getippt oder weggenommen wird; eine neue Meldung ohne Knopf wartet so lange (die neueste wartende gewinnt).
// Eine neue Meldung mit Knopf ersetzt sofort.
export function createToastQueue({ onShow, timers = globalThis, now = Date.now }) {
  let current = null;
  let waiting = null;
  let timer = null;
  let seq = 0;

  const start = (item) => {
    timers.clearTimeout(timer);
    current = item;
    onShow(item);
    timer = timers.setTimeout(() => close(item.key), item.duration);
  };
  const close = (key) => {
    if (!current || current.key !== key) {
      if (waiting && waiting.key === key) waiting = null;
      return;
    }
    timers.clearTimeout(timer);
    timer = null;
    current = null;
    onShow(null);
    if (waiting) { const next = waiting; waiting = null; start(next); }
  };

  return {
    show(text, opts = {}) {
      seq += 1;
      const key = `${now()}-${seq}`;
      const fallback = opts.action ? 5000 : opts.detail ? 6000 : 2600;
      const item = { text, tone: opts.tone || 'ok', detail: opts.detail, action: opts.action || null, key, duration: opts.duration || fallback };
      if (current?.action && !item.action) waiting = item;
      else start(item);
      return key;
    },
    dismiss(key) { close(key); },
    get current() { return current; },
  };
}
