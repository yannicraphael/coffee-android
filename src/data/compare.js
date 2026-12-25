// Zwei Bezüge vergleichen: welche Bezüge kommen in Frage, und welcher ist vorgewählt.
// Nur Bezüge derselben Bohne, denn nur dort sagen Mahlgrad und Zeit etwas Vergleichbares.

// Bester Bezug: höchste Note, bei Gleichstand der neuere. Ohne Note zählt er nicht.
function bestOf(list) {
  return list.filter((s) => s.rating).sort((a, b) => b.rating - a.rating || b.createdAt - a.createdAt)[0] || null;
}

// Rückgabe { list, prev, best, initial }: list = andere Bezüge der Bohne, neueste zuerst.
// Vorgewählt ist der beste, ausser der Bezug selbst ist mindestens so gut; dann der davor.
export function compareCandidates(shots, shot) {
  if (!shot) return { list: [], prev: null, best: null, initial: null };
  const list = shots.filter((s) => !s.quick && s.beanId === shot.beanId && s.id !== shot.id && !s.demo === !shot.demo).sort((a, b) => b.createdAt - a.createdAt);
  const prev = list.find((s) => s.createdAt < shot.createdAt) || null;
  const best = bestOf(list);
  const bestIsBetter = best && (!shot.rating || best.rating > shot.rating);
  const initial = (bestIsBetter ? best : prev) || list[0] || null;
  return { list, prev, best, initial };
}
