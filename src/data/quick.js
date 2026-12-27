// «Nur Verbrauch» (docs/audit-2026-12-verbrauch.md, A1): ein Eintrag, der nur sagt «so viel Gramm sind weg».
// Gespeichert als Bezug mit quick: true und nur Bohne, Packung, Dosis, Getränk, Person und Zeit.
// Zählt für Vorrat, Kosten und Tassen, aber nie fürs Lernen (Startvorschlag, Hinweise, Kurven, Bewertung, Vorlage).
import { currentBatch, stockLeft } from './coffee.js';
import { cleanWho } from './who.js';

export const isQuick = (shot) => Boolean(shot?.quick);

// Nur vollständig erfasste Bezüge. Alles, was aus Einstellungen lernt, arbeitet damit.
export const fullShots = (shots) => (shots || []).filter((s) => !s.quick);

export function quickEntry({ bean, dose, drink = 'espresso', authorId, maker, drinker }) {
  return cleanWho({ quick: true, beanId: bean.id, batchId: currentBatch(bean)?.id ?? null, dose: Number(dose), drink, authorId, maker, drinker });
}

// Vorrat der aktuellen Packung, nachdem dieser Eintrag dazugekommen ist. null = Packungsgrösse unbekannt.
export function stockAfter(bean, shots, entry) {
  return stockLeft(currentBatch(bean), [...shots, entry])?.left ?? null;
}

// Einträge eines Tages im Verlauf: vollständige Bezüge einzeln, «nur Verbrauch» als eine Gruppe.
export function splitDay(shots) {
  const quick = shots.filter(isQuick);
  return { full: fullShots(shots), quick, grams: Math.round(quick.reduce((a, s) => a + (Number(s.dose) || 0), 0) * 10) / 10 };
}
