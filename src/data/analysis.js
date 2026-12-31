// Tab «Auswertung»: Rechnungen hinter den Karten. Reine Funktionen, keine neuen Daten.
// Nummern wie in docs/audit-auswertung-2026-12-27.md (Top 10). Jede Karte erscheint erst ab einer Mindestmenge (MIN).
// Einstellungen lernen nur aus vollen Bezügen (nicht «Nur 18 g») der Espresso-Gruppe und gehören dem Macher,
// Noten und Tassen dem Trinker (data/who.js).
import { shotCost, currentBatch, drinkGroup, changedLevers, roastGroup, sameGrinder, stockLeft, sweetSpotRoast } from './coffee.js';
import { filterShots } from './beanStats.js';
import { fullShots } from './quick.js';
import { GOOD_RATING, preferReliable, tasteReliable } from './profile.js';
import { drinkerOf, makerOf } from './who.js';
import { daysBetween } from './days.js';

export const MIN = { path: 3, recipe: 3, react: 3, tip: 5, steady: 3, agePacks: 4, ageBin: 2, tempBeans: 3, value: 5, pair: 2, drink: 2, beanDrink: 3, reorderDays: 7 };
export const PATH_MAX = 12; // so viele Bezüge zeigt der Einstellweg höchstens (die neuesten)
export const AGE_BIN = 3;   // Tage pro Abschnitt bei «Wann eine Packung am besten ist»
export const AGE_MAX = 42;
export const TOP_RATING = 4; // «Sehr gut» oder «Top»
const DAY = 86400000;
const PAIR_GAP = 3 * DAY;   // zwei Bezüge sind nur vergleichbar, wenn höchstens 3 Tage dazwischen liegen
const DOSE_SAME = 0.2;      // so viel Unterschied bei der Dosis zählt noch als gleich

const rated = (s) => s.rating != null && s.rating > 0;
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const round1 = (n) => Math.round(n * 10) / 10;
const byTime = (a, b) => a.createdAt - b.createdAt;
// Temperatur: halbe Werte zum Standard 0 hin, nicht immer Richtung wärmer (FM-27Q1-065). −1.5 → −1, 1.5 → 1.
export const roundTemp = (x) => { const a = Math.abs(x); const r = a % 1 === 0.5 ? Math.floor(a) : Math.round(a); return (Math.sign(x) * r) + 0; };
const median = (l) => { const v = [...l].sort((a, b) => a - b); const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
const isTop = (s) => s.rating >= TOP_RATING;
const share = (l) => Math.round((l.filter(isTop).length / l.length) * 100);
const espresso = (s) => drinkGroup(s.drink) === 'espresso';

// Die Packung, die zu einer Bohne gezeigt wird: die des neuesten vollen Bezugs.
export function latestBatch(shots, beanId) {
  const list = fullShots(shots).filter((s) => s.beanId === beanId).sort(byTime);
  return list.length ? list[list.length - 1].batchId ?? null : null;
}

// Welche Änderung ist das? Ein Schlüssel pro Hebel und Richtung, z. B. «grind.finer» oder «temperature.up».
export function changeKey(change, { finerIsLower = true } = {}) {
  const up = Number(change.to) > Number(change.from);
  if (change.key === 'grind') return `grind.${up === finerIsLower ? 'coarser' : 'finer'}`;
  return `${change.key}.${up ? 'up' : 'down'}`;
}

// 8 · Einstellweg der Packung: bewertete Bezüge der Espresso-Gruppe in Reihenfolge, mit der Änderung zum vorigen.
export function packPath(shots, { beanId, batchId = undefined, person = 'all', finerIsLower = true } = {}) {
  const batch = batchId === undefined ? latestBatch(shots, beanId) : batchId;
  const list = preferReliable(fullShots(filterShots(shots, { person, bean: beanId, role: 'make' }))
    .filter((s) => rated(s) && (batch == null || s.batchId === batch) && drinkGroup(s.drink) === 'espresso'), MIN.path)
    .sort(byTime)
    .slice(-PATH_MAX);
  if (list.length < MIN.path) return null;
  return list.map((s, i) => {
    const changes = i ? changedLevers(list[i - 1], s) : [];
    return {
      id: s.id, rating: s.rating, balance: s.balance ?? null, channel: Boolean(s.channel),
      change: changes.length === 1 ? { ...changes[0], kind: changeKey(changes[0], { finerIsLower }) } : null,
    };
  });
}

// 1 · Dein Rezept: Mitte (Median) der Bezüge «Sehr gut» oder «Top» einer Bohne, mit der heutigen Mühle.
export function recipeOf(shots, { beanId, person = 'all', grinderId = null } = {}) {
  const good = sameGrinder(fullShots(filterShots(shots, { person, bean: beanId, role: 'make' })), grinderId)
    .filter((s) => isTop(s) && espresso(s) && s.grind != null && s.time != null && s.yield != null);
  const list = preferReliable(good, MIN.recipe);
  if (list.length < MIN.recipe) return null;
  const mid = (key) => median(list.map((s) => Number(s[key]) || 0));
  return { n: list.length, grind: Math.round(mid('grind')), time: Math.round(mid('time')), temperature: roundTemp(mid('temperature')), dose: round1(mid('dose')), yield: Math.round(mid('yield')) };
}

// 2 · So reagiert dein Ertrag: wie viel Gramm eine Stufe feiner und eine Sekunde länger ausmachen.
// Verglichen wird jeder Bezug mit dem letzten davor (gleiche Person, Packung, Getränke-Gruppe, Mühle, höchstens 3 Tage),
// bei dem genau dieser eine Wert anders war. Eine Zeile braucht 3 Fälle, von denen die meisten in dieselbe Richtung zeigen.
// Zuerst nur diese Bohne; reicht das nicht, alle Bohnen (all: true).
export function yieldReaction(shots, { beanId, person = 'all', grinderId = null, finerIsLower = true } = {}) {
  const pool = sameGrinder(fullShots(filterShots(shots, { person, role: 'make' })), grinderId).filter((s) => Number(s.yield) && s.grind != null && s.time != null);
  const run = (list) => {
    const sorted = [...list].sort(byTime);
    const found = { grind: [], time: [] };
    const key = (s) => [makerOf(s), s.beanId, s.batchId, drinkGroup(s.drink)].join('|');
    sorted.forEach((s, i) => {
      const done = new Set();
      for (let j = i - 1; j >= 0 && s.createdAt - sorted[j].createdAt <= PAIR_GAP; j -= 1) {
        const prev = sorted[j];
        if (key(prev) !== key(s)) continue;
        const ch = changedLevers(prev, s).filter((c) => c.key !== 'dose' || Math.abs(Number(c.to) - Number(c.from)) > DOSE_SAME);
        if (ch.length !== 1 || !found[ch[0].key] || done.has(ch[0].key)) continue;
        const { key: lever } = ch[0];
        const step = (Number(ch[0].to) - Number(ch[0].from)) * (lever === 'grind' && finerIsLower ? -1 : 1);
        found[lever].push((Number(s.yield) - Number(prev.yield)) / step);
        done.add(lever);
      }
    });
    return Object.entries(found).map(([lever, l]) => {
      if (l.length < MIN.react) return null;
      const g = round1(median(l));
      const agree = l.filter((v) => Math.sign(v) === Math.sign(g)).length / l.length;
      return g && agree >= 0.6 ? { lever, g, n: l.length } : null;
    }).filter(Boolean);
  };
  const own = run(pool.filter((s) => s.beanId === beanId));
  if (own.length) return { rows: own, all: false };
  const every = run(pool);
  return every.length ? { rows: every, all: true } : null;
}

// 3 · Wann kippt der Geschmack? Verhältnis Ertrag zu Dosis, getrennt nach sauer, ausgewogen, bitter.
// Nur wo der Regler den Espresso beschreibt (ohne Milch oder pur probiert) und nicht «Sauer und bitter zugleich».
export function tasteByRatio(shots, { beanId, person = 'all', dose = 18 } = {}) {
  const pts = fullShots(filterShots(shots, { person, bean: beanId, role: 'make' }))
    .filter((s) => s.balance != null && s.balance !== '' && !s.channel && tasteReliable(s) && espresso(s) && Number(s.dose) && Number(s.yield))
    .map((s) => ({ id: s.id, ratio: Number(s.yield) / Number(s.dose), row: Math.sign(s.balance) }));
  if (pts.length < MIN.tip) return null;
  const ok = pts.filter((p) => p.row === 0).map((p) => p.ratio).sort((a, b) => a - b);
  // Ab 6 Bezügen fallen kleinster und grösster Wert weg, damit ein Ausreisser das Feld nicht aufbläht.
  const [from, to] = ok.length >= 6 ? [ok[1], ok[ok.length - 2]] : [ok[0], ok[ok.length - 1]];
  return { pts, zone: ok.length >= 2 ? { from, to, g0: Math.round(from * dose), g1: Math.round(to * dose) } : null };
}

// 4 · Wie konstant bist du? Ertrag bei gleicher Einstellung derselben Person und Packung: die Einstellung mit den meisten Bezügen.
export function steadiness(shots, { beanId, person = 'all' } = {}) {
  const groups = new Map();
  for (const s of fullShots(filterShots(shots, { person, bean: beanId, role: 'make' })).filter((x) => x.grind != null && Number(x.yield) && espresso(x)).sort(byTime)) {
    const k = [makerOf(s), s.batchId, s.grinderId || '', s.grind, s.temperature || 0, s.time, Math.round(Number(s.dose) * 2) / 2].join('|');
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(s);
  }
  const best = [...groups.values()].filter((g) => g.length >= MIN.steady).sort((a, b) => b.length - a.length || b[b.length - 1].createdAt - a[a.length - 1].createdAt)[0];
  if (!best) return null;
  const ys = best.map((s) => Number(s.yield));
  const m = mean(ys);
  const sd = Math.sqrt(ys.reduce((a, v) => a + (v - m) ** 2, 0) / (ys.length - 1));
  return { ys, n: ys.length, sd: round1(sd), grind: best[0].grind, time: best[0].time, dose: Number(best[0].dose), drink: best[0].drink };
}

// 5 · Wann eine Packung am besten ist. Gezählt wird ab dem ersten «Gut» jeder Packung (vorher ist es Einstellen), und jede Note
// gegen den Schnitt derselben Person in derselben Packung. So stört weder die Bohne noch wer strenger bewertet.
export function packAge(shots, { person = 'all' } = {}) {
  const groups = new Map();
  for (const s of fullShots(filterShots(shots, { person })).filter((x) => rated(x) && x.batchId && x.daysSinceRoast != null && x.daysSinceRoast >= 0 && x.daysSinceRoast < AGE_MAX).sort(byTime)) {
    if (!groups.has(s.batchId)) groups.set(s.batchId, []);
    groups.get(s.batchId).push(s);
  }
  const pts = []; const packs = new Set();
  for (const [id, list] of groups) {
    const start = list.findIndex((s) => s.rating >= GOOD_RATING);
    if (start < 0) continue;
    const kept = list.slice(start);
    for (const who of new Set(kept.map(drinkerOf))) {
      const own = kept.filter((s) => drinkerOf(s) === who);
      if (own.length < 3) continue;
      const m = mean(own.map((s) => s.rating));
      own.forEach((s) => pts.push({ day: s.daysSinceRoast, d: s.rating - m }));
      packs.add(id);
    }
  }
  if (packs.size < MIN.agePacks) return null;
  const bins = [];
  for (let d = 0; d < AGE_MAX; d += AGE_BIN) {
    const l = pts.filter((p) => p.day >= d && p.day < d + AGE_BIN);
    if (l.length >= MIN.ageBin) bins.push({ from: d, to: d + AGE_BIN - 1, avg: Math.round(mean(l.map((p) => p.d)) * 100) / 100, n: l.length });
  }
  if (bins.length < 3) return null;
  const top = Math.max(...bins.map((b) => b.avg));
  // Unter 0.3 Unterschied gibt es keinen besten Zeitraum.
  if (top - Math.min(...bins.map((b) => b.avg)) < 0.3) return { bins, best: null, packs: packs.size };
  const i = bins.findIndex((b) => b.avg === top);
  let a = i, z = i;
  while (a > 0 && bins[a - 1].avg >= top - 0.15 && bins[a - 1].to + 1 === bins[a].from) a -= 1;
  while (z < bins.length - 1 && bins[z + 1].avg >= top - 0.15 && bins[z].to + 1 === bins[z + 1].from) z += 1;
  return { bins, best: { from: bins[a].from, to: bins[z].to }, packs: packs.size };
}

// 6 · Welche Temperatur passt? Pro Bohne die Mitte der Bezüge «Sehr gut»/«Top», dann die Mitte über die Bohnen eines Röstgrads.
export function tempByRoast(shots, beans, { person = 'all' } = {}) {
  const pool = preferReliable(fullShots(filterShots(shots, { person })).filter((s) => isTop(s) && espresso(s) && s.temperature != null), 1);
  const groups = { light: [], medium: [], dark: [] };
  for (const b of beans) {
    const own = pool.filter((s) => s.beanId === b.id).map((s) => Number(s.temperature));
    if (b.roastLevel && own.length) groups[roastGroup(b.roastLevel)].push(median(own));
  }
  const rows = Object.entries(groups).filter(([, l]) => l.length >= MIN.tempBeans).map(([key, l]) => ({ key, beans: l.length, temp: roundTemp(median(l)) }));
  return rows.length ? rows : null;
}

// 7 · Lohnt sich die Bohne? Anteil «Sehr gut»/«Top» neben dem Preis pro Tasse, ab 5 Noten und zwei Bohnen.
export function beanValue(shots, beans, { person = 'all' } = {}) {
  const pool = filterShots(shots, { person }).filter(rated);
  const rows = [];
  for (const b of beans) {
    const own = pool.filter((s) => s.beanId === b.id);
    const costs = own.map((s) => shotCost(s, b)).filter((c) => c != null);
    if (own.length >= MIN.value && costs.length) rows.push({ beanId: b.id, name: b.name, n: own.length, share: share(own), cost: Math.round(mean(costs) * 100) / 100 });
  }
  return rows.length >= 2 ? rows.sort((x, y) => y.share - x.share || x.cost - y.cost).slice(0, 5) : null;
}

// Welche Bohne wofür? Pro Bohne der Anteil «Sehr gut»/«Top» je Getränk, bestes zuerst. Ein Getränk zählt ab 3 Noten,
// eine Bohne ab zwei solchen Getränken. Die drei zuletzt benutzten Bohnen.
export function beanDrinks(shots, beans, { person = 'all' } = {}) {
  const pool = fullShots(filterShots(shots, { person })).filter(rated);
  const rows = beans.map((b) => {
    const own = pool.filter((s) => s.beanId === b.id);
    const drinks = [...new Set(own.map((s) => s.drink || 'espresso'))]
      .map((drink) => { const l = own.filter((s) => (s.drink || 'espresso') === drink); return { drink, n: l.length, share: share(l) }; })
      .filter((d) => d.n >= MIN.beanDrink).sort((x, y) => y.share - x.share || y.n - x.n);
    return { beanId: b.id, name: b.name, drinks, last: Math.max(0, ...own.map((s) => s.createdAt)) };
  }).filter((r) => r.drinks.length >= 2);
  return rows.length ? rows.sort((x, y) => y.last - x.last).slice(0, 3) : null;
}

// 8 · Was trinken wir? Alle Tassen pro Getränk, auch «Nur 18 g», aufgeteilt nach Trinker.
export function drinkCounts(shots, { person = 'all' } = {}) {
  const map = new Map();
  for (const s of filterShots(shots, { person })) {
    const k = s.drink || 'espresso';
    const row = map.get(k) || { drink: k, n: 0, parts: {} };
    row.n += 1; row.parts[drinkerOf(s)] = (row.parts[drinkerOf(s)] || 0) + 1;
    map.set(k, row);
  }
  return map.size ? [...map.values()].sort((a, b) => b.n - a.n) : null;
}

// 9 · Wann nachbestellen? Rest der aktuellen Packung durch euren Verbrauch. Sind mehrere Bohnen offen, bekommt jede den Anteil,
// den sie in den letzten 14 Tagen hatte. roast = spätestes Röstdatum, damit die neue Packung am Leer-Tag im Sweet Spot ist (Faustregel).
export function reorder(shots, beans, { dose = 18, now = Date.now() } = {}) {
  const list = shots.filter((s) => s.createdAt <= now && Number(s.dose));
  if (!list.length) return null;
  // Kalendertage wie bei «Tassen pro Tag» (days.js), nicht 24-Stunden-Blöcke.
  const since = daysBetween(Math.min(...list.map((s) => s.createdAt)), now) + 1;
  if (since < MIN.reorderDays) return null;
  const grams = (l) => l.reduce((a, s) => a + Number(s.dose), 0);
  const days = Math.min(30, since);
  const perDay = grams(list.filter((s) => daysBetween(s.createdAt, now) < days)) / days;
  const recent = list.filter((s) => daysBetween(s.createdAt, now) < 14);
  const open = beans.filter((b) => !b.archived).map((b) => ({ b, batch: currentBatch(b) }))
    .map((x) => ({ ...x, left: stockLeft(x.batch, shots, dose)?.left, used: x.batch ? grams(recent.filter((s) => s.batchId === x.batch.id)) : 0 }))
    .filter((x) => x.batch && x.used > 0 && (x.left == null || x.left >= dose));
  const sum = open.reduce((a, x) => a + x.used, 0);
  const rows = open.filter((x) => x.left != null).map(({ b, left, used }) => {
    const at = new Date(now); at.setHours(0, 0, 0, 0);
    at.setDate(at.getDate() + Math.floor(left / (perDay * (used / sum))));
    return { beanId: b.id, name: b.name, left, cups: Math.floor(left / dose), empty: at, roast: b.rebuy === 'no' ? null : sweetSpotRoast(at, roastGroup(b.roastLevel)) };
  }).filter((r) => Number.isFinite(r.empty.getTime()));
  return rows.length ? rows.sort((a, b) => a.empty - b.empty) : null;
}

// A · Ihr zwei im Vergleich: Ø Note pro Bohne und Person, nur Bohnen, die beide mindestens 2-mal bewertet haben.
export function pairCompare(shots, beans, people) {
  if (!people || people.length < 2) return null;
  const [p1, p2] = people;
  const list = fullShots(shots).filter(rated);
  const rows = [];
  for (const b of beans) {
    const a = list.filter((s) => s.beanId === b.id && drinkerOf(s) === p1.id).map((s) => s.rating);
    const c = list.filter((s) => s.beanId === b.id && drinkerOf(s) === p2.id).map((s) => s.rating);
    if (a.length >= MIN.pair && c.length >= MIN.pair) rows.push({ beanId: b.id, name: b.name, a: round1(mean(a)), b: round1(mean(c)), na: a.length, nb: c.length, last: Math.max(...list.filter((s) => s.beanId === b.id).map((s) => s.createdAt)) });
  }
  return rows.length ? rows.sort((x, y) => y.last - x.last).slice(0, 6) : null;
}

// Note pro Getränk: Anteil «Sehr gut»/«Top» und die Verteilung über alle fünf Wörter, ab 2 Noten pro Getränk.
export function ratingByDrink(shots, { person = 'all' } = {}) {
  const map = new Map();
  for (const s of fullShots(filterShots(shots, { person })).filter(rated)) {
    const k = s.drink || 'espresso';
    (map.get(k) || map.set(k, []).get(k)).push(s);
  }
  const rows = [...map.entries()].filter(([, l]) => l.length >= MIN.drink)
    .map(([drink, l]) => ({ drink, n: l.length, share: share(l), dist: [1, 2, 3, 4, 5].map((r) => l.filter((s) => s.rating === r).length) }))
    .sort((a, b) => b.n - a.n);
  return rows.length >= 2 ? rows : null;
}
