// Die App lernt mit: Bohnenprofil (bester Bezug, Tendenzen) und Startvorschlag aus ähnlichen Bohnen.
// Alles hier sind Auswertungen deiner eigenen Bezüge und Faustregeln, keine Messungen. Je mehr bewertete Bezüge, desto besser.
import { roastGroup } from './coffee.js';

export const GOOD_RATING = 7;
const norm = (s) => String(s || '').toLowerCase().trim();
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const num = (x) => (x == null || x === '' ? null : Number(x));
const round1 = (n) => Math.round(n * 10) / 10;

// Bester Bezug: höchste Note, bei Gleichstand der ausgewogenste (Regler nahe 0), dann der neueste.
export function bestShot(shots) {
  const good = shots.filter((s) => s.rating >= GOOD_RATING);
  return good.sort((a, b) => b.rating - a.rating
    || Math.abs(a.balance ?? 0) - Math.abs(b.balance ?? 0)
    || b.createdAt - a.createdAt)[0] || null;
}

// Tendenzen einer Bohne aus ihren guten Bezügen, verglichen mit deinen guten Bezügen anderer Bohnen
// (beim Mahlgrad) bzw. mit dem Rezept (Zeit) und der Standardtemperatur. Mindestens zwei gute Bezüge nötig.
export function beanProfile(bean, shots, { recipe, finerIsLower = true } = {}) {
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
  if (norm(a.origin) && norm(a.origin) === norm(b.origin)) { score += 2; matches.push('origin'); }
  if (a.process && a.process === b.process) { score += 2; matches.push('process'); }
  if (norm(a.roaster) && norm(a.roaster) === norm(b.roaster)) { score += 1; matches.push('roaster'); }
  if (norm(a.variety) && norm(a.variety) === norm(b.variety)) { score += 1; matches.push('variety'); }
  return { score, matches };
}
export const similarity = (a, b) => similarityDetail(a, b).score;

const settings = (s) => ({ grind: s.grind, temperature: s.temperature ?? 0, time: s.time, dose: s.dose, yield: s.yield });

// Startvorschlag für den nächsten Bezug einer Bohne. Rückgabe { kind, values, shot?, from?, rule? } oder null.
//  own     : bester eigener Bezug dieser Bohne
//  similar : bester Bezug einer ähnlichen Bohne
//  rule    : nur Faustregel nach Röstgrad (hell: wärmer und etwas länger, dunkel: kühler und kürzer)
export function suggestStart(bean, { beans, shots, recipe }) {
  const own = bestShot(shots.filter((s) => s.beanId === bean.id));
  if (own) return { kind: 'own', values: settings(own), shot: own };

  let pick = null;
  for (const other of beans) {
    if (other.id === bean.id || other.demo) continue;
    const best = bestShot(shots.filter((s) => s.beanId === other.id));
    if (!best) continue;
    const { score, matches } = similarityDetail(bean, other);
    if (score < 3) continue;
    if (!pick || score > pick.score || (score === pick.score && best.rating > pick.shot.rating)) pick = { score, matches, from: other, shot: best };
  }
  if (pick) return { kind: 'similar', values: settings(pick.shot), shot: pick.shot, from: pick.from, score: pick.score, matches: pick.matches };

  const group = bean.roastLevel ? roastGroup(bean.roastLevel) : null;
  if (group === 'light' || group === 'dark') {
    const last = shots.slice().sort((a, b) => b.createdAt - a.createdAt)[0];
    const sign = group === 'light' ? 1 : -1;
    return { kind: 'rule', rule: group, values: { grind: last?.grind ?? null, temperature: 2 * sign, time: (recipe?.time ?? 25) + 3 * sign, dose: recipe?.dose, yield: null } };
  }
  return null;
}
