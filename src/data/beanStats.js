// Bohnen-Seite, Bohnenliste und Verlauf: reine Hilfsfunktionen (ohne Oberfläche, mit Tests).
import { batchesOf, currentBatch, isRated } from './coffee.js';
import { isBy, ratesIt } from './who.js';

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

// Filter nach Person ('all' oder ID) und Bohne ('all' oder ID). role: siehe isBy in data/who.js.
export function filterShots(shots, { person = 'all', bean = 'all', role = 'drink' } = {}) {
  return shots.filter((s) => (bean === 'all' || s.beanId === bean) && isBy(s, person, role));
}

// Beste bewertete Bezüge: höchste Note, bei Gleichstand der neuere.
export function topShots(shots, n = 3) {
  return shots.filter((s) => s.rating).sort((a, b) => b.rating - a.rating || b.createdAt - a.createdAt).slice(0, n);
}

// Noch nicht bewertete Bezüge, die du getrunken hast (weder Note noch Regler) für «Noch bewerten», neueste zuerst.
export function openToRate(shots, me, { synced = true } = {}) {
  return shots.filter((s) => !s.quick && !isRated(s) && ratesIt(s, me, { synced })).sort((a, b) => b.createdAt - a.createdAt);
}

// Röstungen einer Bohne mit Anzahl Bezüge, jüngste zuerst.
export function roastsWithCounts(bean, shots) {
  return batchesOf(bean)
    .map((b) => ({ ...b, shots: shots.filter((s) => s.batchId === b.id).length }));
}

// Note einer Bohne: Durchschnitt aller Noten ihrer Bezüge, einmal auf die ganze Stufe gerundet (1 bis 5).
// Liste und Bohnen-Seite zeigen damit dasselbe Wort (Audit FM-27Q1-012). null = noch keine Note.
export function beanRating(shots, beanId) {
  const ratings = shots.filter((s) => s.beanId === beanId && s.rating).map((s) => Number(s.rating));
  if (!ratings.length) return null;
  return Math.round(ratings.reduce((a, n) => a + n, 0) / ratings.length);
}

// Name einer Bohne in Auswahllisten. Heissen zwei gleich, kommt die Rösterei dazu, sonst das jüngste Röstdatum (FM-27Q1-072).
export function beanLabels(beans, locale = 'de-CH') {
  const norm = (s) => String(s || '').trim().toLowerCase();
  const same = (b) => beans.filter((x) => norm(x.name) === norm(b.name));
  return new Map(beans.map((b) => {
    const twins = same(b);
    if (twins.length < 2) return [b.id, b.name];
    const roasterUnique = b.roaster && twins.filter((x) => norm(x.roaster) === norm(b.roaster)).length === 1;
    if (roasterUnique) return [b.id, `${b.name} · ${b.roaster}`];
    const d = currentBatch(b)?.roastDate;
    return [b.id, d ? `${b.name} · ${new Date(`${d}T12:00`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: '2-digit' })}` : b.name];
  }));
}
