import { describe, expect, it } from 'vitest';
import { filterShots, lastUse, openToRate, roastsWithCounts, sortBeansByUse, topShots } from '../beanStats.js';

const beans = [
  { id: 'a', name: 'Alt benutzt', createdAt: 1, batches: [{ id: 'a1', roastDate: '2026-12-10' }] },
  { id: 'b', name: 'Zuletzt benutzt', createdAt: 2, batches: [{ id: 'b1', roastDate: '2026-11-01' }] },
  { id: 'c', name: 'Nie benutzt, jung', createdAt: 3, batches: [{ id: 'c1', roastDate: '2026-12-12' }] },
  { id: 'd', name: 'Nie benutzt, alt', createdAt: 4, batches: [{ id: 'd1', roastDate: '2026-10-01' }] },
];
const shots = [
  { id: 's1', beanId: 'a', batchId: 'a1', authorId: 'p_yz', rating: 8, createdAt: 100 },
  { id: 's2', beanId: 'b', batchId: 'b1', authorId: 'p_pg', rating: 9, createdAt: 300 },
  { id: 's3', beanId: 'b', batchId: 'b1', authorId: 'p_yz', rating: null, createdAt: 400 },
  { id: 's4', beanId: 'b', batchId: 'b0', authorId: 'p_yz', rating: 9, createdAt: 500 },
  { id: 's5', beanId: 'a', batchId: 'a1', authorId: 'p_yz', rating: null, createdAt: 200 },
];

describe('Bohnenliste nach Nutzung', () => {
  it('kennt den letzten Bezug einer Bohne', () => {
    expect(lastUse(shots, 'b')).toBe(500);
    expect(lastUse(shots, 'c')).toBe(0);
  });
  it('sortiert zuletzt benutzte zuerst, dann nach jüngstem Röstdatum', () => {
    expect(sortBeansByUse(beans, shots).map((b) => b.id)).toEqual(['b', 'a', 'c', 'd']);
  });
});

describe('Filter, beste Bezüge, offene Bewertungen', () => {
  it('filtert nach Person und Bohne', () => {
    expect(filterShots(shots, { person: 'p_yz', bean: 'b' }).map((s) => s.id)).toEqual(['s3', 's4']);
    expect(filterShots(shots).length).toBe(5);
  });
  it('zeigt die besten bewerteten Bezüge, bei gleicher Note den neueren zuerst', () => {
    expect(topShots(shots).map((s) => s.id)).toEqual(['s4', 's2', 's1']);
    expect(topShots(shots, 1).map((s) => s.id)).toEqual(['s4']);
  });
  it('listet nur eigene unbewertete Bezüge, neueste zuerst', () => {
    expect(openToRate(shots, 'p_yz').map((s) => s.id)).toEqual(['s3', 's5']);
    expect(openToRate(shots, 'p_pg')).toEqual([]);
  });
  it('zählt Bezüge je Röstung, jüngste Röstung zuerst', () => {
    const bean = { batches: [{ id: 'x1', roastDate: '2026-11-22' }, { id: 'x2', roastDate: '2026-12-07' }] };
    const list = roastsWithCounts(bean, [{ batchId: 'x1' }, { batchId: 'x1' }, { batchId: 'x2' }]);
    expect(list.map((b) => [b.id, b.shots])).toEqual([['x2', 1], ['x1', 2]]);
  });
});
