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

// Regler "sauer bis bitter": -2 sehr sauer, -1 leicht sauer, 0 ausgewogen, 1 leicht bitter, 2 sehr bitter.
export const BALANCE_LEVELS = [-2, -1, 0, 1, 2];

// Dial-in-Faustregeln: Geschmack + Zeit -> Richtung für den nächsten Bezug.
// Logik nach gängiger Extraktionslehre (sauer = eher unterextrahiert, bitter/adstringierend = eher
// überextrahiert). Bei Blends mit Robusta-Anteil oder dunkler Röstung kann Bitterkeit auch von der Bohne kommen.
// Mit Regler (balance) wird die Richtung direkt abgeleitet, sonst aus den Geschmacks-Tags.
// Rückgabe: Liste von { key, vars, action? } für t(). action sagt, was sich für den nächsten Bezug ändert:
//   { grind: { dir: 'finer' | 'coarser', steps } } | { temperature: +1 | -1 } | { yield: +3 | -3 }
export function dialInAdvice({ tags = [], balance = null, time, dose, out, recipe, temperature = 0, tempRange = null }) {
  const has = (id) => tags.includes(id);
  const ts = timeStatus(time, recipe);
  const r = ratio(dose, out);
  const tips = [];
  const add = (key, vars, action) => tips.push(action ? { key, vars, action } : { key, vars });
  const canTemp = (d) => !tempRange || (d > 0 ? temperature < tempRange.max : temperature > tempRange.min);
  const warmer = () => (canTemp(1) ? { temperature: 1 } : { yield: 3 });
  const cooler = () => (canTemp(-1) ? { temperature: -1 } : { yield: -3 });
  const hasBalance = balance !== null && balance !== undefined;

  if (hasBalance && balance !== 0) {
    const steps = Math.abs(balance) >= 2 ? 2 : 1;
    if (balance < 0) {
      if (ts === 'fast') add('advice.bal.sourFast', { n: steps }, { grind: { dir: 'finer', steps } });
      else if (ts === 'slow') add('advice.bal.sourSlow');
      else add(canTemp(1) ? 'advice.bal.sourOkTemp' : 'advice.bal.sourOkYield', undefined, warmer());
    } else if (ts === 'slow') add('advice.bal.bitterSlow', { n: steps }, { grind: { dir: 'coarser', steps } });
    else if (ts === 'fast') add('advice.bal.bitterFast', undefined, cooler());
    else add(canTemp(-1) ? 'advice.bal.bitterOkTemp' : 'advice.bal.bitterOkYield', undefined, cooler());
  } else if (!hasBalance) {
    if (has('sauer') && has('bitter')) add('advice.channeling');
    else if (has('sauer')) add(ts === 'fast' ? 'advice.sourFast' : ts === 'slow' ? 'advice.sourSlow' : 'advice.sourOk');
    else if (has('bitter') || has('adstringierend')) add(ts === 'slow' ? 'advice.bitterSlow' : ts === 'fast' ? 'advice.bitterFast' : 'advice.bitterOk');
  }

  if (has('duenn')) add('advice.thin');
  if (has('flach') && !has('bitter') && !has('sauer') && !(hasBalance && balance !== 0)) add('advice.flat');

  const good = tags.some((x) => POSITIVE_TAGS.includes(x)) || (hasBalance && balance === 0);
  if (!tips.length && good) add('advice.good');

  if (!tips.length) {
    if (ts === 'fast') add('advice.timeFast', { s: recipe.time - recipe.timeTolerance });
    if (ts === 'slow') add('advice.timeSlow', { s: recipe.time + recipe.timeTolerance });
  }
  if (r && (r < 1.7 || r > 3.0) && !tips.length) add('advice.ratio', { ratio: formatRatio(r) });
  return tips;
}

// Wendet die Aktion eines Hinweises auf Werte an. finerIsLower: bei der Smart Grinder Pro ist eine kleinere Zahl feiner.
export function applyAction(action, values, { grind, tempRange, finerIsLower = true } = {}) {
  if (!action) return {};
  const out = {};
  if (action.grind) {
    const sign = (action.grind.dir === 'finer') === finerIsLower ? -1 : 1;
    const step = grind?.step || 1;
    const next = Number(values.grind) + sign * action.grind.steps * step;
    out.grind = Math.min(grind?.max ?? 100, Math.max(grind?.min ?? 0, next));
  }
  if (action.temperature) {
    const next = (values.temperature || 0) + action.temperature;
    out.temperature = Math.min(tempRange?.max ?? 4, Math.max(tempRange?.min ?? -4, next));
  }
  if (action.yield) out.yield = Math.max(5, Number((Number(values.yield) + action.yield).toFixed(1)));
  return out;
}

// Plausibilitätsprüfung: Geschmack, Note und Zahlen widersprechen sich oder sehen nach Tippfehler aus.
export const NEGATIVE_TAGS = ['sauer', 'bitter', 'adstringierend', 'duenn', 'flach'];
export const POSITIVE_TAGS = ['ausgewogen', 'suess', 'koerper'];

// Liefert eine Liste von Auffälligkeiten { type, ...vars }. Nur Hinweise, nie ein Speicherverbot.
export function checkShot(shot, { recipe, previous = null } = {}) {
  const issues = [];
  const tags = shot.tags || [];
  const { rating, balance } = shot;
  if (rating) {
    const neg = tags.filter((x) => NEGATIVE_TAGS.includes(x));
    const pos = tags.filter((x) => POSITIVE_TAGS.includes(x));
    if (rating >= 7 && neg.length) issues.push({ type: 'highNeg', tags: neg });
    else if (rating <= 4 && pos.length && !neg.length) issues.push({ type: 'lowPos', tags: pos });
    if (balance != null && Math.abs(balance) === 2 && rating >= 8) issues.push({ type: 'balanceHigh', balance });
  }
  if (balance != null) {
    if (balance <= -1 && (tags.includes('bitter') || tags.includes('adstringierend'))) issues.push({ type: 'balanceTag', balance, tag: tags.includes('bitter') ? 'bitter' : 'adstringierend' });
    if (balance >= 1 && tags.includes('sauer')) issues.push({ type: 'balanceTag', balance, tag: 'sauer' });
  }
  const dose = Number(shot.dose);
  const out = Number(shot.yield);
  const r = ratio(dose, out);
  if (dose && out && out < dose) issues.push({ type: 'yieldBelowDose', dose, out });
  else if (r && (r < 1 || r > 4.5)) issues.push({ type: 'ratioOdd', ratio: formatRatio(r) });
  if (recipe?.dose && dose && Math.abs(dose - recipe.dose) / recipe.dose > 0.25) issues.push({ type: 'doseOdd', dose, usual: recipe.dose });
  const time = Number(shot.time);
  if (time && (time < 12 || time > 60)) issues.push({ type: 'timeOdd', time });
  if (previous && previous.grind != null && Math.abs(Number(shot.grind) - Number(previous.grind)) > 6) {
    issues.push({ type: 'grindJump', from: previous.grind, to: shot.grind, n: Math.abs(Number(shot.grind) - Number(previous.grind)) });
  }
  return issues;
}

// Ältere Schreibweise: nur Tag gegen Note.
export function plausibility(shot) {
  return checkShot(shot).find((i) => i.type === 'highNeg' || i.type === 'lowPos') || null;
}

// Kosten pro Bezug aus Packungspreis und Packungsgrösse der Röstung. null, wenn eine Angabe fehlt.
export function costPerShot(batch, dose) {
  const price = Number(batch?.price);
  const grams = Number(batch?.grams);
  if (!price || !grams || !dose) return null;
  return (price / grams) * dose;
}
