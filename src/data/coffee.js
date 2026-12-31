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
// Aktuell ist die Röstung mit dem jüngsten Röstdatum. Röstdatum unbekannt (roastDate null, Schema 7):
// dann zählt der Tag, an dem die Röstung erfasst wurde.
const batchKey = (b) => b?.roastDate || (b?.createdAt ? toIso(new Date(b.createdAt)) : '');
export function batchesOf(bean) {
  return [...(bean?.batches || [])].sort((a, b) => batchKey(b).localeCompare(batchKey(a)) || (b.createdAt || 0) - (a.createdAt || 0));
}

// Röstdatum bekannt? Ohne Datum gibt es keinen Frische-Hinweis und keinen Punkt in der Mahlgrad-Kurve.
export function roastKnown(batch) {
  return Boolean(batch?.roastDate);
}

// Bewertet ist ein Bezug, sobald Note ODER Regler (sauer bis bitter) ODER «Sauer und bitter zugleich» gesetzt ist.
// Regler und Chip genügen allein, weil sie den Hinweis für den nächsten Bezug auslösen.
export function isRated(shot) {
  return Boolean(shot) && (Boolean(shot.rating) || (shot.balance != null && shot.balance !== '') || Boolean(shot.channel));
}

// Getränke-Gruppen fürs Lernen (Audit 2026-12-27, Nr. 1): Nur Bezüge derselben Gruppe sagen etwas über die Einstellung.
// Espresso, Americano und Milchgetränke haben denselben Espresso; Ristretto und Lungo sind eigene Bezüge.
export function drinkGroup(drink) {
  return drink === 'ristretto' || drink === 'lungo' ? drink : 'espresso';
}
export function sameDrinkGroup(shots, drink) {
  const g = drinkGroup(drink);
  return shots.filter((s) => drinkGroup(s.drink) === g);
}

// Mahlgrade lassen sich nur innerhalb derselben Mühle vergleichen (Nr. 15). Ohne Angabe zählt der Bezug mit.
export function sameGrinder(shots, grinderId) {
  if (!grinderId) return shots;
  return shots.filter((s) => !s.grinderId || s.grinderId === grinderId);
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

// Tage seit Röstung, wie sie an einem Bezug gespeichert werden: nie unter 0 (Audit FM-27Q1-027).
// Liegt das Röstdatum nach dem Bezug (nachträglich korrigiert), zählt der Bezug als Tag 0.
export function roastAge(isoDate, at = Date.now()) {
  const n = daysSince(isoDate, at);
  return n == null ? null : Math.max(0, n);
}

// Röstgrad wie auf Packungen: Skala 1 (hell) bis 5 (dunkel). Für die Logik zählt die Gruppe.
export function roastGroup(level) {
  const n = Number(level);
  if (!n) return 'medium';
  return n <= 2 ? 'light' : n >= 4 ? 'dark' : 'medium';
}

// Frische-Stufe für Espresso. Die Tagesgrenzen sind Erfahrungswerte (Faustregeln), keine Messwerte:
// hellere Röstungen gasen länger aus und brauchen mehr Ruhe, dunkle altern schneller.
// Grenzen je Gruppe: [bis young, bis resting, bis sweet, bis aging]. Texte: fresh.<level>.label / .short / .text
// Mittlere Röstung wie im Wissen: am besten etwa Tag 7 bis 28 (Entscheid FM-27Q1-046).
const FRESH_LIMITS = { light: [7, 12, 35, 50], medium: [4, 6, 28, 42], dark: [3, 4, 17, 28] };
export function freshness(days, group = 'medium') {
  if (days == null || Number.isNaN(days)) return null;
  if (days < 0) return 'future';
  const [young, resting, sweet, aging] = FRESH_LIMITS[group] || FRESH_LIMITS.medium;
  if (days <= young) return 'young';
  if (days <= resting) return 'resting';
  if (days <= sweet) return 'sweet';
  if (days <= aging) return 'aging';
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

// Regler "sauer bis bitter": -2 sehr sauer, -1 leicht sauer, 0 ausgewogen, 1 leicht bitter, 2 sehr bitter.
export const BALANCE_LEVELS = [-2, -1, 0, 1, 2];

// Dial-in-Faustregeln: Regler (sauer bis bitter) + Ertrag -> Richtung für den nächsten Bezug.
// Wichtig für diesen Aufbau: An der Barista Touch wird die Zeit eingestellt, der Ertrag ergibt sich. Die Zeit ist
// also der Hebel, der Ertrag (im Verhältnis zur Dosis) der Messwert für den Fluss. Viel Ertrag in der gleichen
// Zeit = schneller Fluss (Regel: feiner mahlen), wenig Ertrag = Wasser staut (Regel: gröber mahlen).
// Logik nach gängiger Extraktionslehre (sauer = eher unterextrahiert, bitter = eher überextrahiert).
// Bei Blends mit Robusta-Anteil oder dunkler Röstung kann Bitterkeit auch von der Bohne kommen.
// Rückgabe: Liste von { key, vars, action? } für t(). action sagt, was sich für den nächsten Bezug ändert:
//   { grind: { dir: 'finer' | 'coarser', steps } } | { temperature: ±1 } | { time: ±2 } | { yield: ±3 }
//   | { set: { grind?, temperature?, time? }, time?: ±1 } (aus data/memory.js)
// Zielfenster für den Ertrag je Getränk (Faustregeln): Ristretto kurz, Lungo lang, alles andere wie dein Rezept.
// Das Fenster wird mit der Dosis skaliert. min/max sind für die Anzeige auf 0,5 g gerundet; verglichen wird
// mit den ungerundeten Rändern lo/hi, sonst gilt genau 1,7 × 18 g = 30,6 g als «zu viel» (Audit FM-27Q1-031).
export const DRINK_RATIOS = { ristretto: [1.0, 1.7], lungo: [3.0, 4.0] };
export function yieldWindow(drink, dose, recipe) {
  const d = Number(dose) || recipe?.dose || 18;
  const r = DRINK_RATIOS[drink];
  const round = (n) => Math.round(n * 2) / 2;
  const base = recipe?.dose || d;
  // Ohne Rezept gilt das Standardrezept 1:2 bis 1:2,5 (FM-27Q1-068).
  const lo = r ? d * r[0] : ((recipe?.yieldMin ?? base * 2) / base) * d;
  const hi = r ? d * r[1] : ((recipe?.yieldMax ?? base * 2.5) / base) * d;
  // Kleine Toleranz gegen Rechenfehler mit Kommazahlen (1,7 × 18 ergibt 30,599999…).
  return { min: round(lo), max: round(hi), lo: Math.round(lo * 1000) / 1000, hi: Math.round(hi * 1000) / 1000 };
}

// Liegt der Ertrag im Fenster? Mit den ungerundeten Rändern.
export function yieldStatus(out, w) {
  const o = Number(out);
  if (o < w.lo) return 'low';
  if (o > w.hi) return 'high';
  return 'ok';
}

export function flowStatus(dose, out, recipe, drink = 'espresso') {
  const o = Number(out);
  if (!o || !Number(dose) || !recipe) return 'ok';
  return yieldStatus(o, yieldWindow(drink, dose, recipe));
}

export function dialInAdvice({ balance = null, channel = false, dose, out, recipe, drink = 'espresso', temperature = 0, tempRange = null, yieldOnly = false }) {
  // Sauer und bitter zugleich: ungleichmässiger Fluss (Kanalbildung). Der Puck ist das Problem, nicht der Mahlgrad.
  if (channel) return [{ key: 'advice.channel' }];
  const flow = flowStatus(dose, out, recipe, drink);
  // Milchgetränk ohne pur probierten Espresso: kein Geschmack, nur der Ertrag zählt.
  if (yieldOnly && (balance === null || balance === undefined)) {
    if (flow === 'high') return [{ key: 'advice.yieldHigh', action: { time: -2 } }];
    if (flow === 'low') return [{ key: 'advice.yieldLow', action: { time: 2 } }];
    return [];
  }
  if (balance === null || balance === undefined) return [];
  const canTemp = (d) => !tempRange || (d > 0 ? temperature < tempRange.max : temperature > tempRange.min);
  const steps = Math.abs(balance) >= 2 ? 2 : 1;
  const tip = (key, action, vars) => [{ key, ...(vars ? { vars } : {}), ...(action ? { action } : {}) }];
  if (balance < 0) {
    if (flow === 'high') return tip('advice.sourHigh', { grind: { dir: 'finer', steps } }, { n: steps });
    if (flow === 'low') return tip('advice.sourLow');
    return canTemp(1) ? tip('advice.sourOkTemp', { temperature: 1 }) : tip('advice.sourOkTime', { time: 2 });
  }
  if (balance > 0) {
    if (flow === 'low') return tip('advice.bitterLow', { grind: { dir: 'coarser', steps } }, { n: steps });
    if (flow === 'high' && canTemp(-1)) return tip('advice.bitterHigh', { temperature: -1 });
    return canTemp(-1) ? tip('advice.bitterOkTemp', { temperature: -1 }) : tip('advice.bitterOkTime', { time: -2 });
  }
  if (flow === 'high') return tip('advice.yieldHigh', { time: -2 });
  if (flow === 'low') return tip('advice.yieldLow', { time: 2 });
  return tip('advice.good');
}

// Wendet die Aktion eines Hinweises auf Werte an. finerIsLower: bei der Smart Grinder Pro ist eine kleinere Zahl feiner.
export function applyAction(action, values, { grind, tempRange, finerIsLower = true } = {}) {
  if (!action) return {};
  const out = {};
  // set: feste Werte (Gedächtnis beim Hinweis, data/memory.js), z. B. zurück zum besten Bezug.
  if (action.set) {
    for (const [k, v] of Object.entries(action.set)) if (v != null) out[k] = v;
  }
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
  if (action.time) out.time = Math.max(5, Number(values.time || 0) + action.time);
  if (action.yield) out.yield = Math.max(5, Number((Number(values.yield) + action.yield).toFixed(1)));
  return out;
}

// Plausibilitätsprüfung: Regler, Note und Zahlen widersprechen sich oder sehen nach Tippfehler aus.
// Liefert eine Liste von Auffälligkeiten { type, ...vars }. Nur Hinweise, nie ein Speicherverbot.
// yieldTouched=false: Ertrag stammt noch aus der Vorlage (nicht gewogen). Steht zuoberst, weil er am häufigsten vergessen geht.
// undefined (z. B. beim nachträglichen Bewerten): keine Prüfung des Ertrags.
export function checkShot(shot, { recipe, previous = null, yieldTouched } = {}) {
  const issues = [];
  const { rating, balance } = shot;
  if (yieldTouched === false && shot.yield != null) issues.push({ type: 'yieldUntouched', out: Number(shot.yield) });
  if (rating && balance != null) {
    if (Math.abs(balance) === 2 && rating >= 4) issues.push({ type: 'balanceHigh', balance });
    else if (balance === 0 && !shot.channel && rating <= 1) issues.push({ type: 'balanceLow', rating });
  }
  const dose = Number(shot.dose);
  const out = Number(shot.yield);
  const r = ratio(dose, out);
  if (dose && out && out < dose) issues.push({ type: 'yieldBelowDose', dose, out });
  else if (r && (r < 1 || r > 4.5)) issues.push({ type: 'ratioOdd', ratio: formatRatio(r) });
  if (recipe?.dose && dose && Math.abs(dose - recipe.dose) / recipe.dose > 0.25) issues.push({ type: 'doseOdd', dose, usual: recipe.dose });
  const time = Number(shot.time);
  if (time && (time < 12 || time > 60)) issues.push({ type: 'timeOdd', time });
  if (previous && previous.grind != null && (!previous.grinderId || !shot.grinderId || previous.grinderId === shot.grinderId) && Math.abs(Number(shot.grind) - Number(previous.grind)) > 6) {
    issues.push({ type: 'grindJump', from: previous.grind, to: shot.grind, n: Math.abs(Number(shot.grind) - Number(previous.grind)) });
  }
  return issues;
}

// Kosten pro Bezug aus Packungspreis und Packungsgrösse der Röstung. null, wenn eine Angabe fehlt.
export function costPerShot(batch, dose) {
  const price = Number(batch?.price);
  const grams = Number(batch?.grams);
  if (!price || !grams || !dose) return null;
  return (price / grams) * dose;
}

// Kosten eines Bezugs: Packung des Bezugs × seine Dosis. Ein alter Bezug ohne Packung zählt mit der aktuellen.
// Eine Regel für Bezug-Fenster, Auswertung und Monate (Audit FM-27Q1-013).
export function shotCost(shot, bean) {
  if (!shot) return null;
  const batch = shot.batchId ? (bean?.batches || []).find((b) => b.id === shot.batchId) : currentBatch(bean);
  return costPerShot(batch, Number(shot.dose));
}

// Was wurde gegenüber dem vorigen Bezug geändert? Nur die Stellgrössen, nicht das Ergebnis.
// Eine Variable pro Bezug ist die wichtigste Dial-in-Regel: nur dann weiss man, was gewirkt hat.
// WDT und Leveler werden seit 2026-12-27 nicht mehr erfasst (Nr. 14), darum keine Hebel mehr.
export const LEVERS = ['grind', 'temperature', 'time', 'dose'];
export function changedLevers(prev, cur) {
  if (!prev || !cur) return [];
  const out = [];
  for (const key of LEVERS) {
    const a = prev[key] ?? null;
    const b = cur[key] ?? null;
    if (a === null || b === null) continue;
    if (Number(a) !== Number(b)) out.push({ key, from: a, to: b });
  }
  return out;
}

// Sweet Spot ab: erstes Datum nach der Ruhezeit, abhängig von der Röstgruppe (Faustregel, siehe freshness).
export function sweetSpotFrom(roastDate, group = 'medium') {
  const limit = (FRESH_LIMITS[group] || FRESH_LIMITS.medium)[1];
  const d = parseDate(roastDate);
  d.setDate(d.getDate() + limit + 1);
  return d;
}

// Umgekehrt: Welches Röstdatum muss eine Packung spätestens haben, damit sie an diesem Tag im Sweet Spot ist?
export function sweetSpotRoast(day, group = 'medium') {
  const d = new Date(day);
  d.setDate(d.getDate() - (FRESH_LIMITS[group] || FRESH_LIMITS.medium)[1] - 1);
  return d;
}

// Sweet Spot bis: letzter Tag des Fensters «sweet» (Faustregel, siehe freshness).
export function sweetSpotUntil(roastDate, group = 'medium') {
  const limit = (FRESH_LIMITS[group] || FRESH_LIMITS.medium)[2];
  const d = parseDate(roastDate);
  d.setDate(d.getDate() + limit);
  return d;
}

// Vorrat einer Packung aus Packungsgrösse minus erfasste Dosen (Schätzung, Ausschuss und Reinigung zählen nicht).
export function stockLeft(batch, shots, dose) {
  const grams = Number(batch?.grams);
  if (!grams) return null;
  const used = shots.filter((s) => s.batchId === batch.id).reduce((a, s) => a + (Number(s.dose) || 0), 0);
  const left = Math.max(0, Math.round(grams - used));
  return { left, shots: dose ? Math.floor(left / dose) : null, used: Math.round(used) };
}
