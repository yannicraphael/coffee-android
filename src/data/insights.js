// Zusatzinformationen aus deinen eigenen Bezügen («Zahlen»-Seite im Verlauf). Reine Funktionen, keine neuen Daten.
// Alles sind Auswertungen von Bezügen, die ihr erfasst habt, keine Messungen. Kleine Stichproben werden nicht gezeigt.
import { costPerShot, roastGroup } from './coffee.js';
import { filterShots } from './beanStats.js';
import { GOOD_RATING } from './profile.js';

const DAY = 86400000;
const round1 = (n) => Math.round(n * 10) / 10;
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const median = (l) => {
  const s = [...l].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const dayIndex = (ts) => { const d = new Date(ts); return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY); };

export const MIN_GROUP = 3;     // so viele bewertete Bezüge braucht ein Vergleich (Tageszeit, Röstgrad, Aufbereitung)
export const MIN_SWEET = 3;     // so viele gute Bezüge braucht «dein Sweet Spot»

// Aufeinanderfolgende Tage mit mindestens einem Bezug: aktuelle Serie (bis heute oder gestern) und längste Serie.
export function streaks(shots, now = Date.now()) {
  const days = [...new Set(shots.map((s) => dayIndex(s.createdAt)))].sort((a, b) => a - b);
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    run = prev != null && d === prev + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  const today = dayIndex(now);
  let current = 0;
  if (days.length && (days[days.length - 1] === today || days[days.length - 1] === today - 1)) {
    current = 1;
    for (let i = days.length - 1; i > 0 && days[i] - days[i - 1] === 1; i -= 1) current += 1;
  }
  return { current, longest, days: days.length };
}

// Tageszeit: morgens bis 10:59, mittags 11–15:59, abends ab 16.
export const dayPart = (ts) => { const h = new Date(ts).getHours(); return h < 11 ? 'morning' : h < 16 ? 'noon' : 'evening'; };

export function insights(shots, beans, { person = 'all', now = Date.now() } = {}) {
  const list = filterShots(shots, { person });
  const byId = new Map(beans.map((b) => [b.id, b]));
  const rated = list.filter((s) => s.rating);
  const good = rated.filter((s) => s.rating >= GOOD_RATING);

  // Summen
  let cost = 0; let costed = 0;
  for (const s of list) {
    const c = costPerShot(byId.get(s.beanId)?.batches?.find((b) => b.id === s.batchId), s.dose);
    if (c != null) { cost += c; costed += 1; }
  }
  const grams = list.reduce((a, s) => a + (Number(s.dose) || 0), 0);
  const totals = {
    shots: list.length, grams: Math.round(grams), beans: new Set(list.map((s) => s.beanId)).size,
    cost: costed ? Math.round(cost * 100) / 100 : null, costPartial: costed > 0 && costed < list.length,
    avgCost: costed ? Math.round((cost / costed) * 100) / 100 : null,
    avgRating: rated.length ? round1(mean(rated.map((s) => s.rating))) : null, rated: rated.length,
  };

  // Dein Sweet Spot: Mittelwerte (Median) deiner guten Bezüge
  let sweet = null;
  if (good.length >= MIN_SWEET) {
    const ratios = good.filter((s) => s.dose && s.yield).map((s) => s.yield / s.dose);
    sweet = {
      n: good.length,
      time: Math.round(median(good.map((s) => Number(s.time)).filter(Boolean))),
      dose: round1(median(good.map((s) => Number(s.dose)).filter(Boolean))),
      yield: round1(median(good.map((s) => Number(s.yield)).filter(Boolean))),
      ratio: ratios.length ? round1(median(ratios)) : null,
    };
  }

  // Geschmack: wie oft sauer, ausgewogen, bitter (Regler)
  const withBalance = list.filter((s) => s.balance != null && s.balance !== '');
  const taste = withBalance.length >= 5 ? {
    n: withBalance.length,
    sour: withBalance.filter((s) => s.balance < 0).length,
    ok: withBalance.filter((s) => s.balance === 0).length,
    bitter: withBalance.filter((s) => s.balance > 0).length,
  } : null;

  // Wochentage (0 = Montag) und Tageszeit
  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  for (const s of list) weekdays[(new Date(s.createdAt).getDay() + 6) % 7] += 1;
  const parts = {};
  for (const p of ['morning', 'noon', 'evening']) {
    const inPart = list.filter((s) => dayPart(s.createdAt) === p);
    const r = inPart.filter((s) => s.rating);
    parts[p] = { n: inPart.length, rated: r.length, avg: r.length >= MIN_GROUP ? round1(mean(r.map((s) => s.rating))) : null };
  }

  // Was dir schmeckt: Durchschnitt der Noten nach Röstgrad und Aufbereitung (nur Gruppen mit genug Bezügen, mindestens zwei zum Vergleichen)
  const group = (keyOf) => {
    const m = new Map();
    for (const s of rated) {
      const k = keyOf(byId.get(s.beanId));
      if (!k) continue;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(s.rating);
    }
    const rows = [...m.entries()].filter(([, l]) => l.length >= MIN_GROUP).map(([k, l]) => ({ key: k, n: l.length, avg: round1(mean(l)) })).sort((a, b) => b.avg - a.avg);
    return rows.length >= 2 ? rows : [];
  };
  const byRoast = group((b) => (b?.roastLevel ? roastGroup(b.roastLevel) : null));
  const byProcess = group((b) => b?.process || null);

  // Lieblinge
  const uses = new Map();
  for (const s of list) uses.set(s.beanId, (uses.get(s.beanId) || 0) + 1);
  const [topId, topN] = [...uses.entries()].sort((a, b) => b[1] - a[1])[0] || [null, 0];
  const drinks = new Map();
  for (const s of list) drinks.set(s.drink || 'espresso', (drinks.get(s.drink || 'espresso') || 0) + 1);
  const [topDrink, topDrinkN] = [...drinks.entries()].sort((a, b) => b[1] - a[1])[0] || [null, 0];

  return {
    totals, sweet, taste, weekdays, parts, byRoast, byProcess,
    streak: streaks(list, now),
    topBean: byId.get(topId) || null, topBeanCount: topN,
    topDrink, topDrinkCount: topDrinkN,
  };
}

// «Wann gibt es Kaffee?» als Satz statt Balken (Audit 2026-12-23, C1).
// days: Wochentage (0 = Montag) mit den meisten Bezügen; part: Tageszeit mit den meisten Bezügen und ihr Anteil in Prozent.
export function rhythmSummary(weekdays, parts) {
  const total = weekdays.reduce((a, b) => a + b, 0);
  if (!total) return null;
  const max = Math.max(...weekdays);
  const days = weekdays.map((n, i) => (n === max ? i : -1)).filter((i) => i >= 0);
  const part = ['morning', 'noon', 'evening'].reduce((a, b) => ((parts[b]?.n || 0) > (parts[a]?.n || 0) ? b : a));
  return { days: days.length <= 2 ? days : [], max, part, share: Math.round(((parts[part]?.n || 0) / total) * 100) };
}
