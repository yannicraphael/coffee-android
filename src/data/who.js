// Wer hat den Kaffee gemacht, und wer trinkt ihn? (Audit Auswertung 2026-12-27, P1 bis P4)
//  authorId = wer den Bezug erfasst hat (Abgleich). maker und drinker stehen nur im Bezug, wenn sie davon abweichen.
//  Ohne diese Felder (alle älteren Bezüge) sind alle drei dieselbe Person.
// Regel: Note, Geschmack, Tassen und Kosten gehören zum Trinker; Einstellungen und Hinweise zum Macher.
export const makerOf = (s) => s?.maker || s?.authorId || null;
export const drinkerOf = (s) => s?.drinker || s?.authorId || null;

// role: 'drink' = getrunken, 'make' = gemacht, 'any' = eines von beiden (Verlauf, Bohnen-Seite).
export function isBy(shot, person, role = 'drink') {
  if (person === 'all') return true;
  if (role === 'make') return makerOf(shot) === person;
  if (role === 'any') return makerOf(shot) === person || drinkerOf(shot) === person;
  return drinkerOf(shot) === person;
}

// Vor dem Speichern: Felder weglassen, die nichts Neues sagen.
export function cleanWho(shot) {
  const out = { ...shot };
  if (!out.maker || out.maker === out.authorId) delete out.maker;
  if (!out.drinker || out.drinker === out.authorId) delete out.drinker;
  return out;
}

// Wer bewertet? Der Trinker. Ohne Abgleich sieht er den Bezug nicht auf seinem Handy, dann auch, wer ihn erfasst hat.
export const ratesIt = (shot, me, { synced = true } = {}) => drinkerOf(shot) === me || (!synced && shot.authorId === me);

// Was trinkt diese Person meistens gerade? Ihr letztes Getränk, zuerst mit dieser Bohne. null = noch nie erfasst.
export function usualDrink(shots, person, beanId = null) {
  const list = (shots || []).filter((s) => drinkerOf(s) === person).sort((a, b) => b.createdAt - a.createdAt);
  const last = list.find((s) => beanId && s.beanId === beanId) || list[0];
  if (!last) return null;
  const milk = list.find((s) => s.milkType);
  return { drink: last.drink || 'espresso', ...(milk ? { milkType: milk.milkType, milkMl: milk.milkMl ?? 140 } : {}) };
}

// Auswahl «Für wen?» aus Sicht dieses Handys. «Von … für sich selbst» gibt es nur beim Bearbeiten eines solchen Bezugs.
export function whoOptions(me, other) {
  return [
    { id: 'me', maker: me, drinker: me },
    { id: 'for', maker: me, drinker: other },
    { id: 'from', maker: other, drinker: me },
    { id: 'other', maker: other, drinker: other },
  ];
}

// Kürzel für die Liste: «YZ → PG», wenn Macher und Trinker verschieden sind, sonst nur die andere Person, sonst nichts.
export function whoTag(shot, me, people = []) {
  const p = (id) => people.find((x) => x.id === id);
  const a = p(makerOf(shot)); const b = p(drinkerOf(shot));
  if (a && b && a.id !== b.id) return { initials: `${a.initials} → ${b.initials}`, name: `${a.name} → ${b.name}` };
  return a && a.id !== me ? { initials: a.initials, name: a.name } : null;
}
