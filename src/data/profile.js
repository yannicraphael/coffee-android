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

// Startvorschlag für den nächsten Bezug einer Bohne. Rückgabe { kind, values, shot?, from?, rule?, by? } oder null.
// Pro Person (me): zuerst deine eigenen Bezüge, dann die der anderen Person. by = Personen-ID, wenn der Bezug nicht von dir ist.
//  own     : bester Bezug dieser Bohne (by gesetzt = von der anderen Person)
//  similar : bester Bezug einer ähnlichen Bohne (zuerst deine, sonst die aller)
//  rule    : nur Faustregel nach Röstgrad (hell: wärmer und etwas länger, dunkel: kühler und kürzer)
export function suggestStart(bean, { beans, shots, recipe, me = null }) {
  const mine = me ? shots.filter((s) => s.authorId === me) : shots;
  const by = (shot) => (me && shot.authorId && shot.authorId !== me ? shot.authorId : null);
  const beanShots = shots.filter((s) => s.beanId === bean.id);
  const own = bestShot(mine.filter((s) => s.beanId === bean.id)) || bestShot(beanShots);
  if (own) return { kind: 'own', values: settings(own), shot: own, by: by(own) };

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
  if (pick) return { kind: 'similar', values: settings(pick.shot), shot: pick.shot, from: pick.from, score: pick.score, matches: pick.matches, by: by(pick.shot) };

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
export function agingCurve(bean, shots, { finerIsLower = true } = {}) {
  const pts = shots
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
    n: pts.length, min: minX, max: maxX, slope10,
    dir: Math.abs(slope10) < 0.5 ? 'flat' : finer ? 'finer' : 'coarser',
    at: (day) => round1(my + slope * (day - mx)),
  };
}

// Wiederholbarkeit: Wie stark streut der Ertrag bei identischer Einstellung? Zeigt, ob Unterschiede von der Zubereitung kommen.
const sd = (list) => {
  const m = mean(list);
  return Math.sqrt(mean(list.map((v) => (v - m) ** 2)));
};
export function repeatability(shots) {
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
