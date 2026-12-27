// Auswertungsseite (Tab «Auswertung», 2026-12-27): Rechnungen für die neuen Diagramme. Reine Funktionen, keine neuen Daten.
// Nummern wie in docs/backlog.md Teil E: 8 Einstellweg, 9 gute Bezüge, 10 Was hat gewirkt, 11 Note nach Röstalter,
// A Ihr zwei im Vergleich, B Note pro Getränk. Jedes Diagramm erscheint erst ab einer Mindestmenge (siehe MIN).
// Gelernt wird wie überall nur aus vollen Bezügen (nicht «Nur 18 g») und, wo es um Einstellungen geht,
// nur innerhalb derselben Getränke-Gruppe.
import { drinkGroup, LEVERS, changedLevers } from './coffee.js';
import { filterShots } from './beanStats.js';
import { fullShots } from './quick.js';
import { GOOD_RATING, preferReliable } from './profile.js';

export const MIN = { path: 3, zone: 5, worked: 3, age: 10, agePacks: 2, ageBin: 2, pair: 2, drink: 2 };
export const PATH_MAX = 12; // so viele Bezüge zeigt der Einstellweg höchstens (die neuesten)
export const AGE_BIN = 3;   // Tage pro Abschnitt bei «Note nach Röstalter»
export const AGE_MAX = 42;
const PAIR_GAP = 3 * 86400000; // zwei Bezüge zählen nur als Folge, wenn höchstens 3 Tage dazwischen liegen

const rated = (s) => s.rating != null && s.rating > 0;
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const round1 = (n) => Math.round(n * 10) / 10;
const byTime = (a, b) => a.createdAt - b.createdAt;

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
  const list = preferReliable(fullShots(filterShots(shots, { person, bean: beanId }))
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

// 9 · Wo deine guten Bezüge liegen: Zeit gegen Ertrag für eine Bohne (Espresso-Gruppe). zone = Bereich der guten Bezüge.
export function goodZone(shots, { beanId, person = 'all' } = {}) {
  const pts = preferReliable(fullShots(filterShots(shots, { person, bean: beanId }))
    .filter((s) => rated(s) && s.time != null && s.yield != null && drinkGroup(s.drink) === 'espresso'), MIN.zone)
    .map((s) => ({ id: s.id, time: Number(s.time), out: Number(s.yield), rating: s.rating, balance: s.balance ?? null, channel: Boolean(s.channel) }));
  if (pts.length < MIN.zone) return null;
  const good = pts.filter((p) => p.rating >= GOOD_RATING && !p.channel);
  // Ab 6 guten Bezügen fallen je der kleinste und grösste Wert weg, damit ein Ausreisser das Feld nicht aufbläht.
  const span = (vals) => { const v = vals.slice().sort((a, b) => a - b); return v.length >= 6 ? [v[1], v[v.length - 2]] : [v[0], v[v.length - 1]]; };
  const zone = good.length >= 2 ? (() => {
    const [t0, t1] = span(good.map((p) => p.time)); const [y0, y1] = span(good.map((p) => p.out));
    return { t0, t1, y0, y1, n: good.length };
  })() : null;
  return { pts, zone };
}

// 10 · Was hat gewirkt? Folgen von zwei Bezügen derselben Person, Bohne, Packung und Getränke-Gruppe,
// höchstens 3 Tage auseinander, bei denen genau ein Hebel geändert wurde. Gezählt wird, ob die Note danach
// besser, gleich oder schlechter war. Eine Zeile erscheint ab 3 Fällen.
export function whatWorked(shots, { person = 'all', bean = 'all', finerIsLower = true } = {}) {
  const list = preferReliable(fullShots(filterShots(shots, { person, bean })).filter(rated), 2 * MIN.worked).sort(byTime);
  const last = new Map();
  const rows = new Map();
  for (const s of list) {
    const k = [s.authorId, s.beanId, s.batchId, drinkGroup(s.drink), s.grinderId || ''].join('|');
    const prev = last.get(k);
    last.set(k, s);
    if (!prev || s.createdAt - prev.createdAt > PAIR_GAP) continue;
    const ch = changedLevers(prev, s);
    if (ch.length !== 1) continue;
    const key = changeKey(ch[0], { finerIsLower });
    const row = rows.get(key) || { key, better: 0, same: 0, worse: 0, n: 0 };
    if (s.rating > prev.rating) row.better += 1; else if (s.rating < prev.rating) row.worse += 1; else row.same += 1;
    row.n += 1;
    rows.set(key, row);
  }
  const out = [...rows.values()].filter((r) => r.n >= MIN.worked).sort((a, b) => b.n - a.n || LEVERS.indexOf(a.key.split('.')[0]) - LEVERS.indexOf(b.key.split('.')[0]));
  return out.length ? out : null;
}

// 11 · Note nach Tagen seit Röstung, über alle Bohnen. Abschnitte zu 3 Tagen, Ø Note pro Abschnitt (ab 2 Noten).
// best = zusammenhängender Bereich um den höchsten Abschnitt, der höchstens 0.3 darunter liegt.
export function ratingByAge(shots, { person = 'all' } = {}) {
  const list = fullShots(filterShots(shots, { person })).filter((s) => rated(s) && s.daysSinceRoast != null && s.daysSinceRoast >= 0 && s.daysSinceRoast < AGE_MAX);
  const packs = new Set(list.map((s) => s.batchId || s.beanId));
  if (list.length < MIN.age || packs.size < MIN.agePacks) return null;
  const bins = [];
  for (let d = 0; d < AGE_MAX; d += AGE_BIN) {
    const inBin = list.filter((s) => s.daysSinceRoast >= d && s.daysSinceRoast < d + AGE_BIN);
    if (inBin.length >= MIN.ageBin) bins.push({ from: d, to: d + AGE_BIN - 1, avg: round1(mean(inBin.map((s) => s.rating))), n: inBin.length });
  }
  if (bins.length < 3) return null;
  const top = Math.max(...bins.map((b) => b.avg));
  const i = bins.findIndex((b) => b.avg === top);
  let a = i, z = i;
  while (a > 0 && bins[a - 1].avg >= top - 0.3 && bins[a - 1].to + 1 === bins[a].from) a -= 1;
  while (z < bins.length - 1 && bins[z + 1].avg >= top - 0.3 && bins[z].to + 1 === bins[z + 1].from) z += 1;
  return { bins, best: { from: bins[a].from, to: bins[z].to }, n: list.length };
}

// A · Ihr zwei im Vergleich: Ø Note pro Bohne und Person, nur Bohnen, die beide mindestens 2-mal bewertet haben.
export function pairCompare(shots, beans, people) {
  if (!people || people.length < 2) return null;
  const [p1, p2] = people;
  const list = fullShots(shots).filter(rated);
  const rows = [];
  for (const b of beans) {
    const a = list.filter((s) => s.beanId === b.id && s.authorId === p1.id).map((s) => s.rating);
    const c = list.filter((s) => s.beanId === b.id && s.authorId === p2.id).map((s) => s.rating);
    if (a.length >= MIN.pair && c.length >= MIN.pair) rows.push({ beanId: b.id, name: b.name, a: round1(mean(a)), b: round1(mean(c)), na: a.length, nb: c.length, last: Math.max(...list.filter((s) => s.beanId === b.id).map((s) => s.createdAt)) });
  }
  return rows.length ? rows.sort((x, y) => y.last - x.last).slice(0, 6) : null;
}

// B · Note pro Getränk: Ø Note und Anzahl, ab 2 bewerteten Bezügen pro Getränk.
export function ratingByDrink(shots, { person = 'all' } = {}) {
  const list = fullShots(filterShots(shots, { person })).filter(rated);
  const map = new Map();
  for (const s of list) {
    const k = s.drink || 'espresso';
    (map.get(k) || map.set(k, []).get(k)).push(s.rating);
  }
  const rows = [...map.entries()].filter(([, r]) => r.length >= MIN.drink).map(([drink, r]) => ({ drink, avg: round1(mean(r)), n: r.length }))
    .sort((a, b) => b.n - a.n);
  return rows.length >= 2 ? rows : null;
}
