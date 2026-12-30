// Eine Tages-Hilfe für alle Tageszählungen (Audit FM-27Q1-025): Ein Tag wechselt um Mitternacht nach der Uhr
// des Handys, nicht nach 24-Stunden-Blöcken. Gerundet wegen Sommerzeit (23 oder 25 Stunden).
export const DAY = 86400000;

// Mitternacht des Tages von ts, minus minusDays ganze Tage.
export function dayStart(ts, minusDays = 0) {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - minusDays).getTime();
}

// Ganze Kalendertage von a bis b (gleicher Tag = 0).
export const daysBetween = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY);

export const sameDay = (a, b) => dayStart(a) === dayStart(b);
