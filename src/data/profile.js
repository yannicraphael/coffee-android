// Die App lernt mit: Bohnenprofil (bester Bezug, Tendenzen) und Startvorschlag aus ähnlichen Bohnen.
// Alles hier sind Auswertungen deiner eigenen Bezüge und Faustregeln, keine Messungen. Je mehr bewertete Bezüge, desto besser.
import { currentBatch, daysSince, roastGroup, sameDrinkGroup, sameGrinder } from './coffee.js';
import { fullShots } from './quick.js';
import { MILK_DRINKS } from './model.js';
import { countryKey, fold } from './names.js';
import { makerOf } from './who.js';

// Note in fünf Wörtern (Schlecht · Geht so · Gut · Sehr gut · Top, Audit 2026-12-27 Nr. 3): ab «Gut» ist ein Bezug gut.
export const GOOD_RATING = 3;
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const num = (x) => (x == null || x === '' ? null : Number(x));
const round1 = (n) => Math.round(n * 10) / 10;

// Woraus die App lernt (Audit 2026-12-27, Nr. 1 und 15): nur vollständige Bezüge derselben Getränke-Gruppe
// und, sobald es um den Mahlgrad geht, derselben Mühle.
export function learnPool(shots, { drink = 'espresso', grinderId = null } = {}) {
  return sameGrinder(sameDrinkGroup(fullShots(shots || []), drink), grinderId);
}

// Sagt der Geschmack etwas über den Espresso? Bei Milchgetränken nur, wenn der Espresso pur probiert wurde
// (shot.pure, 2026-12-27): Milch dämpft sauer und bitter, süsse Proteinmilch hebt die Note.
export const tasteReliable = (s) => !MILK_DRINKS.includes(s?.drink) || Boolean(s?.pure);
// Pur probierte Bezüge zuerst: nur wenn es davon mindestens min gibt, sonst alle.
export const preferReliable = (shots, min = 1) => {
  const sure = shots.filter(tasteReliable);
  return sure.length >= min ? sure : shots;
};

// Bester Bezug: zuerst Bezüge mit verlässlichem Geschmack (kein Milchgetränk mit nur einer Note),
// dann höchste Note, bei Gleichstand der ausgewogenste (Regler nahe 0), dann der neueste.
export function bestShot(shots) {
  const good = shots.filter((s) => s.rating >= GOOD_RATING);
  return good.sort((a, b) => Number(tasteReliable(b)) - Number(tasteReliable(a))
    || b.rating - a.rating
    || Math.abs(a.balance ?? 0) - Math.abs(b.balance ?? 0)
    || b.createdAt - a.createdAt)[0] || null;
}

// Tendenzen einer Bohne aus ihren guten Bezügen, verglichen mit deinen guten Bezügen anderer Bohnen
// (beim Mahlgrad) bzw. mit dem Rezept (Zeit) und der Standardtemperatur. Mindestens zwei gute Bezüge nötig.
export function beanProfile(bean, allShots, { recipe, finerIsLower = true, grinderId = null } = {}) {
  const shots = learnPool(allShots, { grinderId });
  const own = shots.filter((s) => s.beanId === bean.id && s.rating);
  const good = own.filter((s) => s.rating >= GOOD_RATING);
  const profile = { ratedCount: own.length, goodCount: good.length, best: bestShot(own), tendency: null, group: bean.roastLevel ? roastGroup(bean.roastLevel) : null };
  if (good.length < 2) return profile;

  const others = shots.filter((s) => s.beanId !== bean.id && s.rating >= GOOD_RATING && s.grind != null);
  const tendency = {};
  const g = mean(good.map((s) => Number(s.grind)));
  if (others.length >= 3) {
    const base = mean(others.map((s) => Number(s.grind)));
    const diff = (g - base) * (finerIsLower ? -1 : 1); // positiv = feiner als sonst
    if (Math.abs(diff) >= 1.5) tendency.grind = { dir: diff > 0 ? 'finer' : 'coarser', own: round1(g), base: round1(base) };
  }
  const tm = mean(good.map((s) => Number(s.time)).filter(Boolean));
  if (recipe?.time && tm && Math.abs(tm - recipe.time) >= 2) tendency.time = { dir: tm > recipe.time ? 'longer' : 'shorter', own: Math.round(tm) };
  const tt = mean(good.map((s) => Number(s.temperature || 0)));
  if (Math.abs(tt) >= 0.75) tendency.temperature = { dir: tt > 0 ? 'warmer' : 'cooler', own: round1(tt) };
  profile.tendency = Object.keys(tendency).length ? tendency : {};
  // Paar-Aussage: feiner und länger bzw. gröber und kürzer.
  if (tendency.grind && tendency.time) {
    if (tendency.grind.dir === 'finer' && tendency.time.dir === 'longer') tendency.pair = 'finerLonger';
    else if (tendency.grind.dir === 'coarser' && tendency.time.dir === 'shorter') tendency.pair = 'coarserShorter';
  }
  return profile;
}

// Ähnlichkeit zweier Bohnen: Röstgrad (Skala 1–5), Herkunft, Aufbereitung, Rösterei, Sorte.
// Liefert Punkte und die Merkmale, die übereinstimmen (für die Erklärung in der Oberfläche).
export function similarityDetail(a, b) {
  let score = 0;
  const matches = [];
  const la = num(a.roastLevel);
  const lb = num(b.roastLevel);
  if (la && lb) {
    const d = Math.abs(la - lb);
    score += d === 0 ? 3 : d === 1 ? 2 : -2;
    if (d <= 1) matches.push('roast');
  }
  // Herkunft: gleiches Land genügt, auch in anderer Sprache («Äthiopien, Guji» und «Ethiopia»), siehe data/names.js.
  if (countryKey(a.origin) && countryKey(a.origin) === countryKey(b.origin)) { score += 2; matches.push('origin'); }
  if (a.process && a.process === b.process) { score += 2; matches.push('process'); }
  if (fold(a.roaster) && fold(a.roaster) === fold(b.roaster)) { score += 1; matches.push('roaster'); }
  if (fold(a.variety) && fold(a.variety) === fold(b.variety)) { score += 1; matches.push('variety'); }
  return { score, matches };
}
export const similarity = (a, b) => similarityDetail(a, b).score;

// Bohnenalter beim Startvorschlag: Der beste Bezug war bei einem anderen Alter der Bohne (Tage seit Röstung) als heute.
// Ältere Bohnen geben weniger Widerstand (weniger CO2), darum meist feiner mahlen; frischere eher gröber.
//  curve   : eigene Alterungskurve der Bohne (agingCurve), wenn es sie gibt. Heute wird dabei höchstens
//            7 Tage über die gemessene Spanne hinaus gerechnet, damit die Gerade nicht ins Blaue zeigt.
//  Faustregel sonst: 1 Stufe pro 10 Tage Unterschied, ab 7 Tagen, höchstens 2 Stufen.
// Rückgabe { then, now, diff, steps, source: 'curve'|'rule', dir: 'finer'|'coarser' } oder null (kein Unterschied von Belang).
// steps ist in Stufen der Mühle (positiv = feiner), höchstens 3.
export const AGE_MIN_DAYS = 4;
export function ageShift(shot, nowDays, { curve = null, finerIsLower = true, grind = null } = {}) {
  const then = shot?.daysSinceRoast;
  if (then == null || nowDays == null || shot.grind == null) return null;
  const diff = nowDays - Number(then);
  if (Math.abs(diff) < AGE_MIN_DAYS) return null;
  const step = grind?.step || 1;
  let finer = 0; // positiv = feiner, in Stufen
  let source = 'rule';
  if (curve && curve.dir !== 'flat') {
    const clamp = (d) => Math.min(curve.max + 7, Math.max(curve.min - 7, d));
    const delta = curve.at(clamp(nowDays)) - curve.at(clamp(Number(then))); // in Mühlenzahlen
    finer = (finerIsLower ? -delta : delta) / step;
    source = 'curve';
  } else if (curve && curve.dir === 'flat') {
    finer = 0;
    source = 'curve';
  } else {
    if (Math.abs(diff) < 7) return null;
    finer = Math.sign(diff) * Math.min(2, Math.max(1, Math.round(Math.abs(diff) / 10)));
  }
  const steps = Math.max(-3, Math.min(3, Math.round(finer)));
  return { then: Number(then), now: nowDays, diff, steps, source, dir: diff > 0 ? 'finer' : 'coarser', finerIsLower };
}

// Rechnet die Altersanpassung in den Mahlgrad des Vorschlags ein (in den Grenzen der Mühle).
function withAge(suggestion, age, grind) {
  if (!age) return { ...suggestion, age: null };
  const step = grind?.step || 1;
  const finerIsLower = age.finerIsLower !== false;
  const base = Number(suggestion.values.grind);
  let next = base + (finerIsLower ? -1 : 1) * age.steps * step;
  next = Math.min(grind?.max ?? 100, Math.max(grind?.min ?? 0, next));
  next = Math.round(next / step) * step;
  return { ...suggestion, values: { ...suggestion.values, grind: Number(next.toFixed(2)) }, age: { ...age, from: base } };
}

const settings = (s) => ({ grind: s.grind, temperature: s.temperature ?? 0, time: s.time, dose: s.dose, yield: s.yield });

// Startvorschlag für den nächsten Bezug einer Bohne. Rückgabe { kind, values, shot?, from?, rule?, by? } oder null.
// Pro Person (me): zuerst deine eigenen Bezüge, dann die der anderen Person. by = Personen-ID, wenn der Bezug nicht von dir ist.
//  own     : bester Bezug dieser Bohne (by gesetzt = von der anderen Person)
//  similar : bester Bezug einer ähnlichen Bohne (zuerst deine, sonst die aller)
//  rule    : nur Faustregel nach Röstgrad (hell: wärmer und etwas länger, dunkel: kühler und kürzer)
//  age     : Mahlgrad nach Bohnenalter angepasst (siehe ageShift), sonst null. values.grind ist dann schon angepasst.
// grind: Mühlen-Einstellung { min, max, step }, finerIsLower: kleinere Zahl = feiner (Smart Grinder Pro).
export function suggestStart(bean, { beans, shots: allShots, recipe, me = null, grind = null, finerIsLower = true, at = Date.now(), drink = 'espresso', grinderId = null }) {
  const shots = learnPool(allShots, { drink, grinderId });
  const mine = me ? shots.filter((s) => makerOf(s) === me) : shots;
  const by = (shot) => (me && makerOf(shot) && makerOf(shot) !== me ? makerOf(shot) : null);
  const beanShots = shots.filter((s) => s.beanId === bean.id);
  const own = bestShot(mine.filter((s) => s.beanId === bean.id)) || bestShot(beanShots);
  const batch = currentBatch(bean);
  const nowDays = batch?.roastDate ? daysSince(batch.roastDate, at) : null;
  if (own) {
    const age = ageShift(own, nowDays, { curve: agingCurve(bean, shots, { finerIsLower, drink, grinderId }), finerIsLower, grind });
    return withAge({ kind: 'own', values: settings(own), shot: own, by: by(own) }, age, grind);
  }

  const similarFrom = (pool) => {
    let pick = null;
    for (const other of beans) {
      if (other.id === bean.id || other.demo) continue;
      const best = bestShot(pool.filter((s) => s.beanId === other.id));
      if (!best) continue;
      const { score, matches } = similarityDetail(bean, other);
      if (score < 3) continue;
      if (!pick || score > pick.score || (score === pick.score && best.rating > pick.shot.rating)) pick = { score, matches, from: other, shot: best };
    }
    return pick;
  };
  const pick = similarFrom(mine) || (me ? similarFrom(shots) : null);
  if (pick) {
    const age = ageShift(pick.shot, nowDays, { finerIsLower, grind });
    return withAge({ kind: 'similar', values: settings(pick.shot), shot: pick.shot, from: pick.from, score: pick.score, matches: pick.matches, by: by(pick.shot) }, age, grind);
  }

  const group = bean.roastLevel ? roastGroup(bean.roastLevel) : null;
  if (group === 'light' || group === 'dark') {
    const last = (mine.length ? mine : shots).slice().sort((a, b) => b.createdAt - a.createdAt)[0];
    const sign = group === 'light' ? 1 : -1;
    return { kind: 'rule', rule: group, values: { grind: last?.grind ?? null, temperature: 2 * sign, time: (recipe?.time ?? 25) + 3 * sign, dose: recipe?.dose, yield: null } };
  }
  return null;
}

// Alterungskurve einer Bohne: welcher Mahlgrad bei welchem Alter (Tage seit Röstung) gut war.
// Gerade durch die guten Bezüge (kleinste Quadrate). Nur mit mindestens 4 Bezügen über mindestens 6 Tage Spanne.
export function agingCurve(bean, allShots, { finerIsLower = true, grinderId = null, drink = 'espresso' } = {}) {
  const pts = learnPool(allShots, { drink, grinderId })
    .filter((s) => s.beanId === bean.id && s.rating >= GOOD_RATING && s.daysSinceRoast != null && s.grind != null)
    .map((s) => ({ x: Number(s.daysSinceRoast), y: Number(s.grind) }));
  if (pts.length < 4) return null;
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  if (maxX - minX < 6) return null;
  const mx = mean(pts.map((p) => p.x));
  const my = mean(pts.map((p) => p.y));
  const sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  if (!sxx) return null;
  const slope = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / sxx;
  const slope10 = round1(slope * 10);
  const finer = (slope10 < 0) === finerIsLower; // Zahl sinkt und kleiner = feiner
  return {
    n: pts.length, min: minX, max: maxX, slope10, slope7: round1(slope * 7),
    dir: Math.abs(slope10) < 0.5 ? 'flat' : finer ? 'finer' : 'coarser',
    at: (day) => round1(my + slope * (day - mx)),
  };
}

// Wiederholbarkeit: Wie stark streut der Ertrag bei identischer Einstellung? Zeigt, ob Unterschiede von der Zubereitung kommen.
// Stichproben-Standardabweichung (durch n−1): bei wenigen Bezügen ehrlicher als durch n.
const sd = (list) => {
  if (list.length < 2) return 0;
  const m = mean(list);
  return Math.sqrt(list.reduce((a, v) => a + (v - m) ** 2, 0) / (list.length - 1));
};
export function repeatability(allShots) {
  const shots = fullShots(allShots);
  const groups = new Map();
  for (const s of shots) {
    if (s.grind == null || !s.yield) continue;
    const key = [s.drink || 'espresso', s.grind, s.temperature || 0, s.time, s.dose].join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  const same = [...groups.values()].filter((g) => g.length >= 2).sort((a, b) => b.length - a.length).slice(0, 3).map((g) => {
    const ys = g.map((s) => Number(s.yield));
    const ratings = g.map((s) => s.rating).filter(Boolean);
    return {
      n: g.length, grind: g[0].grind, temperature: g[0].temperature || 0, time: g[0].time, dose: g[0].dose, drink: g[0].drink,
      yieldMean: round1(mean(ys)), yieldSd: round1(sd(ys)),
      ratingMin: ratings.length ? Math.min(...ratings) : null, ratingMax: ratings.length ? Math.max(...ratings) : null,
    };
  });
  const doses = shots.map((s) => Number(s.dose)).filter(Boolean);
  return { same, doseN: doses.length, doseMean: doses.length ? round1(mean(doses)) : null, doseSd: doses.length >= 5 ? round1(sd(doses)) : null };
}
