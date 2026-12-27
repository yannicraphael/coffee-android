// "Für den nächsten Bezug übernehmen": aus einem Hinweis werden vorbelegte Werte für die nächste Erfassung dieser Bohne.
import { applyAction } from './coffee.js';
import { makerOf } from './who.js';

export function buildPlan(shot, tip, data) {
  const grinder = data.devices.find((d) => d.id === shot.grinderId) || data.devices.find((d) => d.id === data.active.grinder);
  const machine = data.devices.find((d) => d.id === shot.machineId) || data.devices.find((d) => d.id === data.active.machine);
  const values = applyAction(tip.action, { grind: shot.grind, temperature: shot.temperature, time: shot.time, yield: shot.yield }, {
    grind: grinder?.grind,
    tempRange: machine?.params?.temperature,
    finerIsLower: grinder?.grind?.finerIsLower !== false,
  });
  return { beanId: shot.beanId, ...values, tipKey: tip.key, tipVars: tip.vars };
}

// Gemeinsame Regel für alle Bewerten-Wege: Was wird nach dem Bewerten aus prefs.next?
// Nur der jüngste Bezug der Bohne zählt, den du gemacht hast (auch für jemand anderen); ein älterer oder einer der anderen Person ändert den Plan nicht.
// Rückgabe: neuer Plan, null (Plan löschen, der Bezug braucht keine Änderung) oder undefined (nichts ändern).
// at macht jeden Plan eindeutig, damit das offene Formular auch einen gleichen Vorschlag neu übernimmt.
export function planAfterRating({ shots, shot, tip, data, me, current, now = Date.now() }) {
  if (makerOf(shot) !== me) return undefined;
  if (shots.some((s) => s.id !== shot.id && !s.quick && s.beanId === shot.beanId && makerOf(s) === me && s.createdAt > (shot.createdAt ?? now))) return undefined;
  if (tip) return { ...buildPlan(shot, tip, data), at: now };
  return current?.beanId === shot.beanId ? null : undefined;
}
