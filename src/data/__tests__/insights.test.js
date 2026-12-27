import { describe, expect, it } from 'vitest';
import { insights } from '../insights.js';

const NOW = new Date(2026, 11, 17, 12).getTime();
let n = 0;
const shot = (o) => ({ id: `i${n++}`, beanId: 'a', batchId: 'ab', authorId: 'p1', createdAt: NOW, dose: 18, yield: 40, time: 26, drink: 'espresso', rating: 4, balance: 0, ...o });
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
  it('Person-Filter', () => {
    const r = insights([shot({}), shot({ authorId: 'p2' })], beans, { person: 'p1' });
    expect(r.totals.shots).toBe(1);
  });
});
