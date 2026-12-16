// Bohnen-Seite, Bohnenliste und Verlauf: reine Hilfsfunktionen (ohne Oberfläche, mit Tests).
import { currentBatch } from './coffee.js';

// Zeitpunkt des letzten Bezugs einer Bohne (0 = noch nie).
export function lastUse(shots, beanId) {
  let last = 0;
  for (const s of shots) if (s.beanId === beanId && s.createdAt > last) last = s.createdAt;
  return last;
}

// Bohnenliste: zuletzt benutzte zuerst, danach jüngstes Röstdatum, danach zuletzt angelegt.
export function sortBeansByUse(beans, shots) {
  const used = new Map(beans.map((b) => [b.id, lastUse(shots, b.id)]));
  return [...beans].sort((a, b) => used.get(b.id) - used.get(a.id)
    || String(currentBatch(b)?.roastDate || '').localeCompare(String(currentBatch(a)?.roastDate || ''))
    || (b.createdAt || 0) - (a.createdAt || 0));
}

// Filter für Verlauf und Bohnen-Seite. person: 'all' oder eine Personen-ID, bean: 'all' oder eine Bohnen-ID.
export function filterShots(shots, { person = 'all', bean = 'all' } = {}) {
  return shots.filter((s) => (bean === 'all' || s.beanId === bean) && (person === 'all' || s.authorId === person));
}

// Beste bewertete Bezüge: höchste Note, bei Gleichstand der neuere.
export function topShots(shots, n = 3) {
  return shots.filter((s) => s.rating).sort((a, b) => b.rating - a.rating || b.createdAt - a.createdAt).slice(0, n);
}

// Eigene, noch nicht bewertete Bezüge für «Noch bewerten», neueste zuerst.
export function openToRate(shots, me) {
  return shots.filter((s) => !s.rating && s.authorId === me).sort((a, b) => b.createdAt - a.createdAt);
}

// Röstungen einer Bohne mit Anzahl Bezüge, jüngste zuerst.
export function roastsWithCounts(bean, shots) {
  return [...(bean?.batches || [])]
    .sort((a, b) => String(b.roastDate).localeCompare(String(a.roastDate)))
    .map((b) => ({ ...b, shots: shots.filter((s) => s.batchId === b.id).length }));
}
