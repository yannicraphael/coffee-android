// "Für den nächsten Bezug übernehmen": aus einem Hinweis werden vorbelegte Werte für die nächste Erfassung dieser Bohne.
import { applyAction } from './coffee.js';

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
