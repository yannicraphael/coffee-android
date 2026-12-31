// Zeitpunkt eines Bezugs nachträglich ändern (Audit FM-27Q1-062): Datum und Uhrzeit getrennt setzen, ohne React (testbar).
const pad = (n) => String(n).padStart(2, '0');

export const clockText = (ts) => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

// Neuer Tag (ISO-Text JJJJ-MM-TT), Uhrzeit bleibt.
export function withDay(ts, iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return ts;
  const x = new Date(ts);
  x.setFullYear(y, m - 1, d);
  return x.getTime();
}

// Neue Uhrzeit (HH:MM), Tag bleibt. Sekunden fallen weg.
export function withClock(ts, hhmm) {
  const [h, min] = String(hhmm).split(':').map(Number);
  if (!Number.isInteger(h) || !Number.isInteger(min) || h > 23 || min > 59) return ts;
  const x = new Date(ts);
  x.setHours(h, min, 0, 0);
  return x.getTime();
}

// Eine Minute Spielraum, damit «jetzt» nicht als Zukunft gilt.
export const inFuture = (ts, now = Date.now()) => ts > now + 60000;
