// Kaffee-Fachlogik: Ruhezeit, Frische-Hinweis, Ratio, Dial-in-Faustregeln, Plausibilitätsprüfung.
// Die Funktionen liefern Schlüssel statt Text; die Oberfläche übersetzt sie mit t() (siehe i18n/).

const DAY = 86400000;

export function parseDate(isoDate) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toIso(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function todayIso() {
  return toIso(new Date());
}

// Eine Bohne (Produkt, z. B. "Milano" von Rast) hat mehrere Röstungen (Packungen) mit je eigenem Röstdatum.
// Aktuell ist die Röstung mit dem jüngsten Röstdatum.
export function batchesOf(bean) {
  return [...(bean?.batches || [])].sort((a, b) => String(b.roastDate).localeCompare(String(a.roastDate)));
}

export function currentBatch(bean) {
  return batchesOf(bean)[0] || null;
}

export const normName = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

// Gleiche Bohne: gleicher Name, und gleiche Rösterei (oder bei einer von beiden keine Angabe).
export function findSameBean(beans, name, roaster, exceptId) {
  const n = normName(name);
  if (!n) return null;
  const r = normName(roaster);
  return beans.find((b) => b.id !== exceptId && normName(b.name) === n && (!r || !normName(b.roaster) || normName(b.roaster) === r)) || null;
}

export function daysSince(isoDate, at = Date.now()) {
  if (!isoDate) return null;
  const start = parseDate(isoDate);
  const now = new Date(at);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((today - start) / DAY);
}

// Frische-Stufe für Espresso. Die Tagesgrenzen sind Erfahrungswerte für mittlere
// Röstungen (typisch für Espresso-Blends), keine Messwerte. Hellere Röstungen brauchen oft länger.
// Texte: fresh.<level>.label / .short / .text
export function freshness(days) {
  if (days == null || Number.isNaN(days)) return null;
  if (days < 0) return 'future';
  if (days <= 4) return 'young';
  if (days <= 6) return 'resting';
  if (days <= 21) return 'sweet';
  if (days <= 35) return 'aging';
  return 'old';
}

export function ratio(dose, out) {
  if (!dose || !out) return null;
  return out / dose;
}

export function formatRatio(r) {
  return r ? `1:${r.toFixed(1)}` : '–';
}

export function tempLabel(level, t) {
  const n = Number(level) || 0;
  if (n === 0) return t('temp.standard');
  return n < 0 ? t('temp.low', { n: Math.abs(n) }) : t('temp.high', { n });
}

export function timeStatus(time, recipe) {
  const s = Number(time);
  if (!s) return 'unknown';
  if (s < recipe.time - recipe.timeTolerance) return 'fast';
  if (s > recipe.time + recipe.timeTolerance) return 'slow';
  return 'ok';
}

// Dial-in-Faustregeln: Geschmack + Zeit -> Richtung für den nächsten Bezug.
// Logik nach gängiger Extraktionslehre (sauer = eher unterextrahiert, bitter/adstringierend = eher
// überextrahiert). Bei Blends mit Robusta-Anteil oder dunkler Röstung kann Bitterkeit auch von der Bohne kommen.
// Rückgabe: Liste von { key, vars } für t().
export function dialInAdvice({ tags = [], time, dose, out, recipe }) {
  const has = (id) => tags.includes(id);
  const ts = timeStatus(time, recipe);
  const r = ratio(dose, out);
  const tips = [];
  const add = (key, vars) => tips.push({ key, vars });

  if (has('sauer') && has('bitter')) add('advice.channeling');
  else if (has('sauer')) add(ts === 'fast' ? 'advice.sourFast' : ts === 'slow' ? 'advice.sourSlow' : 'advice.sourOk');
  else if (has('bitter') || has('adstringierend')) add(ts === 'slow' ? 'advice.bitterSlow' : ts === 'fast' ? 'advice.bitterFast' : 'advice.bitterOk');

  if (has('duenn')) add('advice.thin');
  if (has('flach') && !has('bitter') && !has('sauer')) add('advice.flat');

  const good = tags.some((x) => POSITIVE_TAGS.includes(x));
  if (!tips.length && good) add('advice.good');

  if (!tips.length) {
    if (ts === 'fast') add('advice.timeFast', { s: recipe.time - recipe.timeTolerance });
    if (ts === 'slow') add('advice.timeSlow', { s: recipe.time + recipe.timeTolerance });
  }
  if (r && (r < 1.7 || r > 3.0) && !tips.length) add('advice.ratio', { ratio: formatRatio(r) });
  return tips;
}

// Plausibilitätsprüfung: Geschmacks-Tags und Note widersprechen sich.
// Gute Note (ab 7) mit Fehler-Tag oder schwache Note (bis 4) mit nur positiven Tags.
export const NEGATIVE_TAGS = ['sauer', 'bitter', 'adstringierend', 'duenn', 'flach'];
export const POSITIVE_TAGS = ['ausgewogen', 'suess', 'koerper'];

export function plausibility({ rating, tags = [] }) {
  if (!rating) return null;
  const neg = tags.filter((x) => NEGATIVE_TAGS.includes(x));
  const pos = tags.filter((x) => POSITIVE_TAGS.includes(x));
  if (rating >= 7 && neg.length) return { type: 'highNeg', tags: neg };
  if (rating <= 4 && pos.length && !neg.length) return { type: 'lowPos', tags: pos };
  return null;
}
