// Änderungen am App-Zustand als reine Funktionen (ohne React, damit testbar). useBarista.js ruft sie auf.
import { currentBatch, roastAge } from './coffee.js';

// Bohne speichern. bean.batches ersetzt die Röstungen; die Tage seit Röstung aller Bezüge dieser Bohne
// werden anhand ihrer Röstung neu berechnet (nie unter 0). Ein so geänderter Bezug bekommt einen neuen
// Zeitstempel, sonst erreicht die neue Zahl das andere Handy nie (Audit FM-27Q1-004).
export function applySaveBean(d, bean, id, now = Date.now()) {
  const prev = d.beans.find((b) => b.id === id);
  const batches = (bean.batches || prev?.batches || []).map((b) => ({ createdAt: now, ...b }));
  const full = { archived: false, createdAt: now, ...prev, ...bean, id, batches, updatedAt: now };
  const beans = prev ? d.beans.map((b) => (b.id === id ? full : b)) : [...d.beans, full];
  const shots = d.shots.map((s) => {
    if (s.beanId !== id) return s;
    const batch = batches.find((b) => b.id === s.batchId) || currentBatch(full);
    const batchId = batch?.id ?? null;
    const daysSinceRoast = batch ? roastAge(batch.roastDate, s.createdAt) : null;
    if (batchId === (s.batchId ?? null) && daysSinceRoast === (s.daysSinceRoast ?? null)) return s;
    return { ...s, batchId, daysSinceRoast, updatedAt: now };
  });
  return { ...d, beans, shots, lastBeanId: prev ? d.lastBeanId : id };
}

// Beispieldaten laden. Die Beispielbohne wird nicht zur zuletzt genutzten: Ein echter Bezug soll
// nicht aus Versehen auf ihr landen (Audit FM-27Q1-032).
export function applyLoadDemo(d, demo) {
  return {
    ...d,
    beans: [...d.beans.filter((b) => !b.demo), ...demo.beans],
    shots: [...d.shots.filter((s) => !s.demo), ...demo.shots],
  };
}

// Beispieldaten entfernen. Hat jemand doch einen echten Bezug auf einer Beispielbohne gespeichert,
// bleibt diese Bohne als eigene Bohne stehen (ohne demo, damit sie auch das andere Handy bekommt),
// sonst stünde der Bezug ohne Bohne da. Ihre Beispiel-Bezüge gehen trotzdem weg.
export function applyRemoveDemo(d, now = Date.now()) {
  const used = new Set(d.shots.filter((s) => !s.demo).map((s) => s.beanId));
  const beans = d.beans
    .filter((b) => !b.demo || used.has(b.id))
    .map((b) => {
      if (!b.demo) return b;
      const { demo, ...own } = b;
      return { ...own, updatedAt: now };
    });
  return {
    ...d,
    beans,
    shots: d.shots.filter((s) => !s.demo),
    lastBeanId: beans.some((b) => b.id === d.lastBeanId) ? d.lastBeanId : null,
  };
}
