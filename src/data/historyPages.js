// Verlauf in Etappen: zuerst 30 Tage, jede weitere Etappe 30 Tage mehr. Das hält den Verlauf auch nach Jahren schnell.
// Gezählt wird ab dem neuesten noch nicht gezeigten Bezug, nicht ab heute: So ist keine Etappe leer, auch nach einer Pause.
// Mit Filter liegen Bezüge oft weit auseinander, darum zeigt jede Etappe mindestens STAGE_MIN Bezüge (immer ganze Tage).
export const STAGE_DAYS = 30;
export const STAGE_MIN = 20;

function startOfDay(ts, minusDays = 0) {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - minusDays).getTime();
}

// sorted: Bezüge, neueste zuerst. Ergebnis: { shown, more } mit more = Anzahl noch nicht gezeigter Bezüge.
export function shotsUpToStage(sorted, stages = 1, { days = STAGE_DAYS, min = STAGE_MIN } = {}) {
  let end = 0;
  for (let i = 0; i < stages && end < sorted.length; i += 1) {
    const first = end;
    let cut = startOfDay(sorted[first].createdAt, days - 1);
    while (end < sorted.length) {
      const at = sorted[end].createdAt;
      if (at < cut) {
        if (end - first >= min) break;
        cut = startOfDay(at); // zu wenige: den nächsten älteren Tag ganz dazunehmen
      }
      end += 1;
    }
  }
  return { shown: sorted.slice(0, end), more: sorted.length - end };
}
