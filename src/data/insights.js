// Zusatzinformationen aus deinen eigenen Bezügen («Zahlen»-Seite im Verlauf). Reine Funktionen, keine neuen Daten.
// Alles sind Auswertungen von Bezügen, die ihr erfasst habt, keine Messungen. Kleine Stichproben werden nicht gezeigt.
import { costPerShot, roastGroup } from './coffee.js';
import { filterShots } from './beanStats.js';

const round1 = (n) => Math.round(n * 10) / 10;
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
export const MIN_GROUP = 3;     // so viele bewertete Bezüge braucht ein Vergleich (Röstgrad, Aufbereitung)

export function insights(shots, beans, { person = 'all' } = {}) {
  const list = filterShots(shots, { person });
  const byId = new Map(beans.map((b) => [b.id, b]));
  const rated = list.filter((s) => s.rating);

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

  // Geschmack: wie oft sauer, ausgewogen, bitter (Regler)
  const withBalance = list.filter((s) => s.balance != null && s.balance !== '');
  const taste = withBalance.length >= 5 ? {
    n: withBalance.length,
    sour: withBalance.filter((s) => s.balance < 0).length,
    ok: withBalance.filter((s) => s.balance === 0).length,
    bitter: withBalance.filter((s) => s.balance > 0).length,
  } : null;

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

  return { totals, taste, byRoast, byProcess };
}
