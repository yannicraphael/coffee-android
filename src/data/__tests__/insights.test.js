import { describe, expect, it } from 'vitest';
import { insights, streaks, dayPart } from '../insights.js';

const DAY = 86400000;
const NOW = new Date(2026, 11, 17, 12).getTime();
let n = 0;
const shot = (o) => ({ id: `i${n++}`, beanId: 'a', batchId: 'ab', authorId: 'p1', createdAt: NOW, dose: 18, yield: 40, time: 26, drink: 'espresso', rating: 8, balance: 0, ...o });
const beans = [
  { id: 'a', name: 'A', roastLevel: 2, process: 'washed', batches: [{ id: 'ab', price: 18, grams: 250 }] },
  { id: 'b', name: 'B', roastLevel: 4, process: 'natural', batches: [{ id: 'bb' }] },
];

describe('streaks', () => {
  it('zählt Tage in Folge, aktuelle Serie läuft bis heute oder gestern', () => {
    const s = [0, 1, 2, 5].map((d) => shot({ createdAt: NOW - d * DAY }));
    expect(streaks(s, NOW)).toMatchObject({ current: 3, longest: 3, days: 4 });
  });
  it('aktuelle Serie ist 0, wenn der letzte Bezug länger her ist', () => {
    expect(streaks([shot({ createdAt: NOW - 3 * DAY })], NOW).current).toBe(0);
  });
  it('mehrere Bezüge am selben Tag zählen einmal', () => {
    expect(streaks([shot({}), shot({ createdAt: NOW + 1000 })], NOW)).toMatchObject({ current: 1, days: 1 });
  });
});

describe('insights', () => {
  it('Summen und Kosten (nur wo Preis und Packung bekannt)', () => {
    const r = insights([shot({}), shot({}), shot({ beanId: 'b', batchId: 'bb' })], beans, { now: NOW });
    expect(r.totals.shots).toBe(3);
    expect(r.totals.grams).toBe(54);
    expect(r.totals.cost).toBe(2.59);
    expect(r.totals.costPartial).toBe(true);
  });
  it('Sweet Spot braucht mindestens 3 gute Bezüge', () => {
    expect(insights([shot({}), shot({})], beans, { now: NOW }).sweet).toBeNull();
    const r = insights([shot({ time: 24 }), shot({ time: 26 }), shot({ time: 28 }), shot({ rating: 4, time: 40 })], beans, { now: NOW });
    expect(r.sweet).toMatchObject({ n: 3, time: 26, ratio: 2.2 });
  });
  it('Vergleich nach Röstgrad nur mit mindestens zwei Gruppen à 3 Bezüge', () => {
    const light = [8, 9, 8].map((r) => shot({ rating: r }));
    expect(insights(light, beans, { now: NOW }).byRoast).toEqual([]);
    const dark = [5, 6, 6].map((r) => shot({ beanId: 'b', batchId: 'bb', rating: r }));
    const r = insights([...light, ...dark], beans, { now: NOW });
    expect(r.byRoast.map((x) => x.key)).toEqual(['light', 'dark']);
    expect(r.byProcess[0].key).toBe('washed');
  });
  it('Geschmack erst ab 5 Reglerwerten', () => {
    expect(insights([shot({}), shot({})], beans, { now: NOW }).taste).toBeNull();
    const r = insights([-1, -1, -2, 0, 1].map((b) => shot({ balance: b })), beans, { now: NOW });
    expect(r.taste).toMatchObject({ n: 5, sour: 3, ok: 1, bitter: 1 });
  });
  it('Tageszeit und Wochentag', () => {
    expect(dayPart(new Date(2026, 11, 17, 8).getTime())).toBe('morning');
    expect(dayPart(new Date(2026, 11, 17, 14).getTime())).toBe('noon');
    expect(dayPart(new Date(2026, 11, 17, 19).getTime())).toBe('evening');
    const r = insights([shot({})], beans, { now: NOW }); // Donnerstag
    expect(r.weekdays[3]).toBe(1);
  });
  it('Person-Filter', () => {
    const r = insights([shot({}), shot({ authorId: 'p2' })], beans, { person: 'p1', now: NOW });
    expect(r.totals.shots).toBe(1);
  });
});
