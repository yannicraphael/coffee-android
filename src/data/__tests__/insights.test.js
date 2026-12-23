import { describe, expect, it } from 'vitest';
import { insights } from '../insights.js';

const NOW = new Date(2026, 11, 17, 12).getTime();
let n = 0;
const shot = (o) => ({ id: `i${n++}`, beanId: 'a', batchId: 'ab', authorId: 'p1', createdAt: NOW, dose: 18, yield: 40, time: 26, drink: 'espresso', rating: 8, balance: 0, ...o });
const beans = [
  { id: 'a', name: 'A', roastLevel: 2, process: 'washed', batches: [{ id: 'ab', price: 18, grams: 250 }] },
  { id: 'b', name: 'B', roastLevel: 4, process: 'natural', batches: [{ id: 'bb' }] },
];

describe('insights', () => {
  it('Summen und Kosten (nur wo Preis und Packung bekannt)', () => {
    const r = insights([shot({}), shot({}), shot({ beanId: 'b', batchId: 'bb' })], beans);
    expect(r.totals.shots).toBe(3);
    expect(r.totals.grams).toBe(54);
    expect(r.totals.cost).toBe(2.59);
    expect(r.totals.costPartial).toBe(true);
  });
  it('Vergleich nach Röstgrad nur mit mindestens zwei Gruppen à 3 Bezüge', () => {
    const light = [8, 9, 8].map((r) => shot({ rating: r }));
    expect(insights(light, beans).byRoast).toEqual([]);
    const dark = [5, 6, 6].map((r) => shot({ beanId: 'b', batchId: 'bb', rating: r }));
    const r = insights([...light, ...dark], beans);
    expect(r.byRoast.map((x) => x.key)).toEqual(['light', 'dark']);
    expect(r.byProcess[0].key).toBe('washed');
  });
  it('Geschmack erst ab 5 Reglerwerten', () => {
    expect(insights([shot({}), shot({})], beans).taste).toBeNull();
    const r = insights([-1, -1, -2, 0, 1].map((b) => shot({ balance: b })), beans);
    expect(r.taste).toMatchObject({ n: 5, sour: 3, ok: 1, bitter: 1 });
  });
  it('Person-Filter', () => {
    const r = insights([shot({}), shot({ authorId: 'p2' })], beans, { person: 'p1' });
    expect(r.totals.shots).toBe(1);
  });
});
