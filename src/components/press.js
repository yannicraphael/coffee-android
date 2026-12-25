// Tipp-Logik für Plus/Minus (ohne React, damit sie testbar ist).
// Ein Tipp zählt erst beim Loslassen, und nur wenn sich der Finger kaum bewegt hat.
// So verstellt Scrollen, das auf einer Taste beginnt, keinen Wert.
// Gedrückt halten ohne Bewegung startet nach `delay` ms das schnelle Zählen.
export const PRESS_SLOP = 10; // px Bewegung, ab der es als Scrollen gilt
export const PRESS_DELAY = 420; // ms bis zum schnellen Zählen
export const PRESS_INTERVAL = 90; // ms zwischen zwei Schritten beim Halten

export function createPress(onStep, { slop = PRESS_SLOP, delay = PRESS_DELAY, interval = PRESS_INTERVAL } = {}) {
  let state = 'idle'; // idle | pending | repeat
  let x0 = 0;
  let y0 = 0;
  let timer = null;

  const clear = () => {
    clearTimeout(timer);
    clearInterval(timer);
    timer = null;
  };
  const reset = () => { clear(); state = 'idle'; };

  return {
    down(x, y) {
      reset();
      state = 'pending';
      x0 = x;
      y0 = y;
      timer = setTimeout(() => {
        if (state !== 'pending') return;
        state = 'repeat';
        onStep();
        timer = setInterval(onStep, interval);
      }, delay);
    },
    move(x, y) {
      if (state === 'idle') return;
      if (Math.hypot(x - x0, y - y0) > slop) reset();
    },
    up() {
      const wasPending = state === 'pending';
      reset();
      if (wasPending) onStep();
    },
    cancel: reset,
    get state() { return state; },
  };
}
