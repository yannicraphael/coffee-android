import { describe, expect, it } from 'vitest';
import { agingCurve, beanProfile, bestShot, repeatability, similarity, suggestStart } from '../profile.js';

const recipe = { dose: 18, yieldMin: 36, yieldMax: 45, time: 25 };
let n = 0;
const shot = (beanId, o) => ({ id: `s${n++}`, beanId, createdAt: 100 + n, dose: 18, yield: 40, time: 25, temperature: 0, grind: 14, rating: 8, balance: 0, ...o });

describe('bestShot', () => {
  it('nimmt die höchste Note, bei Gleichstand den ausgewogensten', () => {
    const a = shot('b', { rating: 9, balance: 1 });
    const b = shot('b', { rating: 9, balance: 0 });
    expect(bestShot([a, b])).toBe(b);
    expect(bestShot([shot('b', { rating: 5 })])).toBeNull();
  });
});

describe('beanProfile', () => {
  const bean = { id: 'x' };
  const others = [1, 2, 3].map(() => shot('o', { grind: 14 }));
  it('braucht mindestens zwei gute Bezüge', () => {
    expect(beanProfile(bean, [shot('x', {})], { recipe }).tendency).toBeNull();
  });
  it('erkennt feiner, länger und wärmer gegenüber den anderen Bohnen', () => {
    const mine = [shot('x', { grind: 11, time: 29, temperature: 1 }), shot('x', { grind: 12, time: 29, temperature: 2 })];
    const t = beanProfile(bean, [...others, ...mine], { recipe, finerIsLower: true }).tendency;
    expect(t.grind.dir).toBe('finer');
    expect(t.time.dir).toBe('longer');
    expect(t.temperature.dir).toBe('warmer');
    expect(t.pair).toBe('finerLonger');
  });
  it('beachtet, wenn eine kleinere Zahl gröber bedeutet', () => {
    const mine = [shot('x', { grind: 11 }), shot('x', { grind: 12 })];
    expect(beanProfile(bean, [...others, ...mine], { recipe, finerIsLower: false }).tendency.grind.dir).toBe('coarser');
  });
  it('sagt nichts beim Mahlgrad, wenn Vergleichsbezüge fehlen', () => {
    const mine = [shot('x', { grind: 11 }), shot('x', { grind: 12 })];
    expect(beanProfile(bean, mine, { recipe }).tendency.grind).toBeUndefined();
  });
});

describe('suggestStart', () => {
  const rated = { id: 'old', name: 'Alt', roastLevel: 4, origin: 'Brasilien', process: 'natural' };
  const shots = [shot('old', { rating: 9, grind: 13, temperature: -1, time: 24 })];
  it('nimmt den besten eigenen Bezug', () => {
    const s = suggestStart(rated, { beans: [rated], shots, recipe });
    expect(s.kind).toBe('own');
    expect(s.values.grind).toBe(13);
  });
  it('nimmt sonst den besten Bezug einer ähnlichen Bohne', () => {
    const fresh = { id: 'new', roastLevel: 4, origin: 'brasilien' };
    const s = suggestStart(fresh, { beans: [rated, fresh], shots, recipe });
    expect(s.kind).toBe('similar');
    expect(s.from.id).toBe('old');
  });
  it('unähnliche Bohnen zählen nicht, dann Faustregel nach Röstgrad', () => {
    const light = { id: 'new', roastLevel: 1, origin: 'Äthiopien', process: 'washed' };
    expect(similarity(light, rated)).toBeLessThan(3);
    const s = suggestStart(light, { beans: [rated, light], shots, recipe });
    expect(s.kind).toBe('rule');
    expect(s.values.temperature).toBe(2);
    expect(s.values.time).toBe(28);
  });
  it('mittlere Röstung ohne Vorbild: kein Vorschlag', () => {
    expect(suggestStart({ id: 'z', roastLevel: 3 }, { beans: [], shots: [], recipe })).toBeNull();
  });
});

describe('agingCurve', () => {
  const bean = { id: 'a' };
  const mk = (days, grind) => shot('a', { daysSinceRoast: days, grind, rating: 8 });
  it('braucht vier gute Bezüge über sechs Tage', () => {
    expect(agingCurve(bean, [mk(5, 14), mk(8, 13)])).toBeNull();
    expect(agingCurve(bean, [mk(5, 14), mk(6, 14), mk(7, 14), mk(8, 14)])).toBeNull();
  });
  it('erkennt feiner mit dem Alter und sagt einen Wert voraus', () => {
    const c = agingCurve(bean, [mk(5, 14), mk(10, 13), mk(15, 12), mk(20, 11)], { finerIsLower: true });
    expect(c.dir).toBe('finer');
    expect(c.slope10).toBe(-2);
    expect(c.at(25)).toBe(10);
  });
  it('kennt umgekehrte Mühlen', () => {
    expect(agingCurve(bean, [mk(5, 14), mk(10, 13), mk(15, 12), mk(20, 11)], { finerIsLower: false }).dir).toBe('coarser');
  });
});

describe('repeatability', () => {
  it('findet gleiche Einstellungen und misst die Streuung', () => {
    const s = (y, r) => shot('a', { grind: 12, time: 25, dose: 18, yield: y, rating: r });
    const rep = repeatability([s(38, 7), s(42, 9), s(40, 8), shot('a', { grind: 10, yield: 40 })]);
    expect(rep.same).toHaveLength(1);
    expect(rep.same[0].n).toBe(3);
    expect(rep.same[0].yieldMean).toBe(40);
    expect(rep.same[0].ratingMin).toBe(7);
    expect(rep.same[0].ratingMax).toBe(9);
    expect(rep.same[0].yieldSd).toBe(2); // Stichprobe (n−1): √(8/2)
  });
});
