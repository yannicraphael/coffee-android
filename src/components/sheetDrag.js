// Zieh-Logik für Fenster (Sheets), ohne React, damit sie testbar ist.
// Schliessen, wenn das Fenster beim Loslassen weit genug unten ist oder schnell nach unten gewischt wurde.
export const CLOSE_PX = 80; // so weit gezogen schliesst auch langsames Ziehen
export const FLICK_PX = 20; // so viel Weg braucht ein schnelles Wischen mindestens
export const FLICK_SPEED = 0.5; // px pro ms
const SAMPLE_MS = 100; // Tempo aus den letzten 100 ms

export function createSheetDrag() {
  let y0 = null;
  let samples = [];
  return {
    get active() { return y0 !== null; },
    down(y, at) { y0 = y; samples = [{ y, at }]; },
    // Ergebnis: wie weit das Fenster nach unten verschoben ist (nie nach oben).
    move(y, at) {
      if (y0 === null) return 0;
      samples = [...samples.filter((s) => at - s.at <= SAMPLE_MS), { y, at }];
      return Math.max(0, y - y0);
    },
    // Ergebnis: true = schliessen, false = zurückfedern.
    up(y, at) {
      if (y0 === null) return false;
      const dy = this.move(y, at);
      const first = samples[0];
      const speed = at > first.at ? (y - first.y) / (at - first.at) : 0;
      y0 = null;
      if (speed <= -FLICK_SPEED) return false; // im letzten Moment wieder hochgeschoben
      return dy >= CLOSE_PX || (dy >= FLICK_PX && speed >= FLICK_SPEED);
    },
    cancel() { y0 = null; },
  };
}
