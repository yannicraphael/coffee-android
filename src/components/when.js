// Tag als Wort: «Heute», «Gestern», sonst Wochentag und Datum. Älter als ein Jahr mit Jahreszahl.
const start = (ts) => new Date(ts).setHours(0, 0, 0, 0);

export function isToday(ts, now = Date.now()) { return start(ts) === start(now); }

export function dayText(t, locale, ts, { now = Date.now(), short = false } = {}) {
  const d = new Date(ts);
  if (isToday(ts, now)) return t('day.today');
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  if (start(ts) === start(y)) return t('day.yesterday');
  const year = Math.abs(now - ts) > 300 * 86400000 ? { year: 'numeric' } : {};
  return d.toLocaleDateString(locale, short ? { day: 'numeric', month: 'numeric', ...year } : { weekday: 'long', day: 'numeric', month: 'long', ...year });
}

export const clockText = (locale, ts) => new Date(ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

export const whenText = (t, locale, ts, opts) => `${dayText(t, locale, ts, opts)}, ${clockText(locale, ts)}`;
