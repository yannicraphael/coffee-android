// Summen für den Bereich «Verbrauch» der Auswertung. Reine Funktionen, keine neuen Daten.
import { costPerShot } from './coffee.js';
import { filterShots } from './beanStats.js';

const round1 = (n) => Math.round(n * 10) / 10;
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;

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

  return { totals };
}
