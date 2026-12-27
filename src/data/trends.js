// Diagramme auf der Seite «Zahlen» (docs/audit-2026-12-verbrauch.md, B1 bis B4). Reine Funktionen, keine neuen Daten.
// Tassen, Gramm und Kosten zählen auch «Nur Verbrauch»; Noten nur bewertete Bezüge.
import { batchesOf, costPerShot, freshness, roastGroup } from './coffee.js';
import { filterShots } from './beanStats.js';
import { drinkerOf } from './who.js';
import { GOOD_RATING } from './profile.js';

const DAY = 86400000;
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;
const monthIndex = (ts) => { const d = new Date(ts); return d.getFullYear() * 12 + d.getMonth(); };
const dayStart = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
const daysBetween = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY); // gerundet wegen Sommerzeit

export const MONTHS_MAX = 12;
export const RATING_MIN = 5;   // so viele Noten braucht ein Monat, sonst springt die Linie
export const PACKS_MIN = 2;    // so viele fertige Packungen braucht ein Durchschnitt
export const FRESH_MIN = 5;

function costOf(byId, s) {
  return costPerShot(byId.get(s.beanId)?.batches?.find((b) => b.id === s.batchId), s.dose);
}

// B1/B2: Monate lückenlos vom ersten Eintrag (höchstens 12) bis heute, auch Monate ohne Kaffee.
// parts: pro Person { count, grams, cost }.
export function monthlySeries(shots, beans, { person = 'all', now = Date.now() } = {}) {
  const list = filterShots(shots, { person }).filter((s) => s.createdAt <= now);
  if (!list.length) return [];
  const byId = new Map(beans.map((b) => [b.id, b]));
  const last = monthIndex(now);
  const first = Math.max(last - MONTHS_MAX + 1, monthIndex(Math.min(...list.map((s) => s.createdAt))));
  const months = [];
  for (let i = first; i <= last; i += 1) {
    months.push({ key: i, year: Math.floor(i / 12), month: i % 12, count: 0, grams: 0, cost: 0, costed: 0, parts: {} });
  }
  for (const s of list) {
    const m = months[monthIndex(s.createdAt) - first];
    if (!m) continue;
    const part = m.parts[drinkerOf(s)] || (m.parts[drinkerOf(s)] = { count: 0, grams: 0, cost: 0 });
    const c = costOf(byId, s);
    for (const x of [m, part]) { x.count += 1; x.grams += Number(s.dose) || 0; x.cost += c || 0; }
    if (c != null) m.costed += 1;
  }
  return months.map((m) => ({ ...m, costPartial: m.costed < m.count }));
}

// Ø Tassen pro Tag über die letzten 30 Tage (kürzer, wenn ihr noch nicht so lange erfasst; unter 7 Tagen keine Aussage).
export function cupsPerDay(shots, { person = 'all', now = Date.now() } = {}) {
  const list = filterShots(shots, { person }).filter((s) => s.createdAt <= now);
  if (!list.length) return null;
  const since = daysBetween(Math.min(...list.map((s) => s.createdAt)), now) + 1;
  if (since < 7) return null;
  const days = Math.min(30, since);
  const recent = list.filter((s) => daysBetween(s.createdAt, now) < days);
  const parts = {};
  for (const s of recent) parts[drinkerOf(s)] = (parts[drinkerOf(s)] || 0) + 1;
  for (const k of Object.keys(parts)) parts[k] = round1(parts[k] / days);
  return { days, avg: round1(recent.length / days), parts };
}

// Ausgaben: dieses Kalenderjahr, und aufs Jahr gerechnet aus den letzten 90 Tagen (ab 28 Tagen Daten).
// Gerechnet wird nach verbrauchten Bohnen, nicht nach Einkauf.
export function costOutlook(shots, beans, { person = 'all', now = Date.now() } = {}) {
  const byId = new Map(beans.map((b) => [b.id, b]));
  const list = filterShots(shots, { person }).filter((s) => s.createdAt <= now).map((s) => ({ at: s.createdAt, cost: costOf(byId, s) }));
  const costed = list.filter((x) => x.cost != null);
  if (!costed.length) return null;
  const sum = (l) => l.reduce((a, x) => a + (x.cost || 0), 0);
  const inYear = list.filter((x) => new Date(x.at).getFullYear() === new Date(now).getFullYear());
  const since = daysBetween(Math.min(...list.map((x) => x.at)), now) + 1;
  const days = Math.min(90, since);
  const recent = list.filter((x) => daysBetween(x.at, now) < days);
  return {
    year: round2(sum(inYear)),
    partial: inYear.some((x) => x.cost == null),
    perYear: since >= 28 ? Math.round((sum(recent) / days) * 365) : null,
    perYearPartial: recent.some((x) => x.cost == null),
  };
}

// B3: Ø Note und Anteil Bezüge ab Note 7 pro Monat und Person. Nur Monate mit genug Noten,
// eine Person erscheint ab zwei solchen Monaten.
export function ratingTrend(shots, { person = 'all', now = Date.now() } = {}) {
  const last = monthIndex(now);
  const groups = new Map();
  for (const s of filterShots(shots, { person })) {
    const i = monthIndex(s.createdAt);
    if (!s.rating || s.createdAt > now || i <= last - MONTHS_MAX) continue;
    if (!groups.has(s.authorId)) groups.set(s.authorId, new Map());
    const g = groups.get(s.authorId);
    if (!g.has(i)) g.set(i, []);
    g.get(i).push(s.rating);
  }
  return [...groups.entries()].map(([id, g]) => ({
    id,
    points: [...g.entries()].filter(([, l]) => l.length >= RATING_MIN).sort((a, b) => a[0] - b[0]).map(([key, l]) => ({
      key, year: Math.floor(key / 12), month: key % 12, n: l.length,
      avg: round1(mean(l)), good: Math.round((l.filter((r) => r >= GOOD_RATING).length / l.length) * 100),
    })),
  })).filter((x) => x.points.length >= 2);
}

// B4: Wie lange hält eine Packung? Nur fertige Packungen (eine neuere angefangen oder Bohne archiviert), von denen
// mindestens die Hälfte erfasst ist. Verglichen wird nur gleiche Grösse; gezeigt wird die häufigste.
export function packDuration(shots, beans) {
  const sizes = new Map();
  for (const bean of beans) {
    batchesOf(bean).forEach((batch, i) => {
      const grams = Number(batch.grams);
      if (!grams || (i === 0 && !bean.archived)) return;
      const used = shots.filter((s) => s.batchId === batch.id);
      if (used.reduce((a, s) => a + (Number(s.dose) || 0), 0) < grams / 2) return;
      const at = used.map((s) => s.createdAt);
      if (!sizes.has(grams)) sizes.set(grams, []);
      sizes.get(grams).push(daysBetween(Math.min(...at), Math.max(...at)) + 1);
    });
  }
  const top = [...sizes.entries()].sort((a, b) => b[1].length - a[1].length || b[0] - a[0])[0];
  return top && top[1].length >= PACKS_MIN ? { grams: top[0], n: top[1].length, days: Math.round(mean(top[1])) } : null;
}

// B4: Wie frisch waren die Bohnen beim Trinken? Zu frisch, im Sweet Spot oder darüber (gleiche Grenzen wie freshness).
export function freshShare(shots, beans, { person = 'all' } = {}) {
  const byId = new Map(beans.map((b) => [b.id, b]));
  const r = { n: 0, early: 0, sweet: 0, late: 0 };
  for (const s of filterShots(shots, { person })) {
    const level = freshness(s.daysSinceRoast, roastGroup(byId.get(s.beanId)?.roastLevel));
    if (!level) continue;
    r.n += 1;
    r[level === 'sweet' ? 'sweet' : level === 'aging' || level === 'old' ? 'late' : 'early'] += 1;
  }
  return r.n >= FRESH_MIN ? r : null;
}
