// Tab «Auswertung», Karten wie in docs/audit-auswertung-2026-12-27.md.
import { describe, expect, it } from 'vitest';
import { beanDrinks, beanValue, changeKey, packAge, packPath, pairCompare, ratingByDrink, recipeOf, reorder, steadiness, tasteByRatio, tempByRoast, yieldReaction } from '../analysis.js';

const H = 3600000;
let n = 0;
const shot = (o = {}) => { n += 1; return { id: `a${n}`, beanId: 'b1', batchId: 'r1', authorId: 'y', grinderId: 'g1', drink: 'espresso', dose: 18, grind: 14, temperature: 0, time: 25, yield: 40, rating: 3, balance: 0, daysSinceRoast: 10, createdAt: n * H, ...o }; };

describe('8 · Einstellweg', () => {
  it('zeigt die eine Änderung zum vorigen Bezug und braucht 3 Bezüge', () => {
    const list = [shot({ rating: 2, balance: -1 }), shot({ grind: 13, rating: 3 })];
    expect(packPath(list, { beanId: 'b1' })).toBeNull();
    list.push(shot({ grind: 13, temperature: 1, time: 26, rating: 4 }));
    const p = packPath(list, { beanId: 'b1' });
    expect(p.map((x) => x.rating)).toEqual([2, 3, 4]);
    expect(p[1].change).toMatchObject({ key: 'grind', to: 13, kind: 'grind.finer' });
    expect(p[2].change).toBeNull();
  });
  it('nimmt nur die neueste Packung, nur Espresso-Gruppe und keine «Nur 18 g»', () => {
    const list = [shot({ batchId: 'old' }), shot(), shot({ drink: 'lungo' }), shot({ quick: true, rating: null }), shot({ drink: 'flatwhite' }), shot()];
    expect(packPath(list, { beanId: 'b1' })).toHaveLength(3);
  });
});

describe('Einstellen', () => {
  const o = { beanId: 'b1', grinderId: 'g1' };
  it('1 · Rezept: Mitte aus mindestens 3 «Sehr gut»/«Top», nur heutige Mühle', () => {
    const list = [shot({ rating: 4, time: 24, yield: 38 }), shot({ rating: 5, time: 25, yield: 40 }), shot({ rating: 3, grind: 20 }), shot({ rating: 5, grinderId: 'alt' })];
    expect(recipeOf(list, o)).toBeNull();
    list.push(shot({ rating: 4, time: 30, yield: 41 }));
    expect(recipeOf(list, o)).toMatchObject({ n: 3, grind: 14, time: 25, yield: 40, temperature: 0 });
  });
  it('2 · Ertrag: Gramm pro Stufe feiner und pro Sekunde, kleine Dosis-Unterschiede stören nicht', () => {
    const list = [shot({ grind: 14, yield: 42 }), shot({ grind: 13, yield: 39, dose: 18.1 }), shot({ grind: 14, yield: 42 }), shot({ grind: 12, yield: 36 }), shot({ grind: 12, time: 27, temperature: 1, yield: 50 })];
    expect(yieldReaction(list, o)).toEqual({ rows: [{ lever: 'grind', g: -3, n: 3 }], all: false });
    expect(yieldReaction(list, { ...o, finerIsLower: false }).rows[0].g).toBe(3);
    expect(yieldReaction(list, { ...o, beanId: 'neu' }).all).toBe(true);
    expect(yieldReaction(list.slice(0, 2), o)).toBeNull();
  });
  it('2 · Widersprüchliche Fälle und lange Pausen zählen nicht', () => {
    const list = [40, 43, 40, 43, 40].map((y, i) => shot({ grind: 14 - i, yield: y }));
    expect(yieldReaction(list, o)).toBeNull();
    expect(yieldReaction([0, 5, 10, 15].map((d, i) => shot({ grind: 14 - i, yield: 40 - i, createdAt: d * 24 * H })), o)).toBeNull();
  });
  it('3 · Geschmack nach Verhältnis: Bereich der ausgewogenen, Milch nur pur probiert', () => {
    const list = [shot({ yield: 34, balance: -1 }), shot({ yield: 38 }), shot({ yield: 41 }), shot({ yield: 46, balance: 1 }), shot({ yield: 60, drink: 'flatwhite' })];
    expect(tasteByRatio(list, o)).toBeNull();
    list.push(shot({ yield: 40, drink: 'flatwhite', pure: true }));
    expect(tasteByRatio(list, o)).toMatchObject({ zone: { g0: 38, g1: 41 } });
  });
  it('4 · Konstanz: Streuung bei gleicher Einstellung (Stichprobe)', () => {
    const list = [shot({ yield: 38 }), shot({ yield: 42 }), shot({ yield: 40 }), shot({ yield: 30, grind: 10 })];
    expect(steadiness(list, o)).toMatchObject({ n: 3, sd: 2, grind: 14, time: 25 });
    expect(steadiness(list.slice(0, 2), o)).toBeNull();
  });
  it('gehört dem Macher, nicht dem Trinker', () => {
    const list = [1, 2, 3].map(() => shot({ rating: 4, drinker: 'p' }));
    expect(recipeOf(list, { ...o, person: 'y' })).not.toBeNull();
    expect(recipeOf(list, { ...o, person: 'p' })).toBeNull();
  });
  it('Richtung beim Mahlgrad hängt von der Mühle ab', () => {
    expect(changeKey({ key: 'grind', from: 14, to: 13 })).toBe('grind.finer');
    expect(changeKey({ key: 'grind', from: 14, to: 13 }, { finerIsLower: false })).toBe('grind.coarser');
  });
});

describe('Geschmack', () => {
  it('5 · beste Zeit einer Packung: ohne Einstellphase, ab 4 Packungen', () => {
    const pack = (id) => [[2, 1], [7, 3], [10, 5], [11, 5], [20, 3]].map(([d, r]) => shot({ batchId: id, daysSinceRoast: d, rating: r }));
    const list = ['r1', 'r2', 'r3', 'r4'].flatMap(pack);
    const a = packAge(list);
    expect(a.packs).toBe(4);
    expect(a.best).toEqual({ from: 9, to: 11 });
    expect(a.bins.some((b) => b.from === 0)).toBe(false); // Tag 2 war vor dem ersten «Gut»
    expect(packAge(['r1', 'r2', 'r3'].flatMap(pack))).toBeNull();
    expect(packAge(list.map((s) => ({ ...s, rating: 4 }))).best).toBeNull();
  });
  it('6 · Temperatur pro Röstgrad erst ab 3 Bohnen', () => {
    const beans = ['b1', 'b2', 'b3', 'b4'].map((id, i) => ({ id, roastLevel: i < 3 ? 2 : 5 }));
    const list = [shot({ rating: 4, temperature: 2 }), shot({ beanId: 'b2', rating: 5, temperature: 2 }), shot({ beanId: 'b3', rating: 4, temperature: 1 }), shot({ beanId: 'b4', rating: 4, temperature: -1 })];
    expect(tempByRoast(list, beans)).toEqual([{ key: 'light', beans: 3, temp: 2 }]);
    expect(tempByRoast(list.slice(0, 2), beans)).toBeNull();
  });
  it('7 · Preis neben Note, ab zwei Bohnen mit 5 Noten', () => {
    const beans = [{ id: 'b1', name: 'Eins', batches: [{ id: 'r1', price: 10, grams: 250 }] }, { id: 'b2', name: 'Zwei', batches: [{ id: 'r2', price: 20, grams: 250 }] }];
    const five = (o) => [4, 4, 5, 4, 2].map((r) => shot({ rating: r, ...o }));
    const list = [...five({}), ...five({ beanId: 'b2', batchId: 'r2', rating: 3 })];
    expect(beanValue(list, beans)).toEqual([expect.objectContaining({ beanId: 'b1', share: 80, cost: 0.72 }), expect.objectContaining({ beanId: 'b2', share: 0, cost: 1.44 })]);
    expect(beanValue(list.slice(0, 5), beans)).toBeNull();
  });
  it('Welche Bohne wofür: bestes Getränk zuerst, je mindestens 3 Noten', () => {
    const list = [...[2, 3, 4].map((r) => shot({ rating: r })), ...[4, 4, 5].map((r) => shot({ rating: r, drink: 'flatwhite' })), shot({ drink: 'latte' })];
    expect(beanDrinks(list, [{ id: 'b1', name: 'Eins' }])[0].drinks).toEqual([{ drink: 'flatwhite', n: 3, share: 100 }, { drink: 'espresso', n: 3, share: 33 }]);
    expect(beanDrinks(list.slice(0, 5), [{ id: 'b1', name: 'Eins' }])).toBeNull();
  });
});

describe('9 · Wann nachbestellen', () => {
  const now = new Date(2026, 11, 27, 20).getTime();
  const day = (k, o) => shot({ createdAt: now - k * 24 * H, ...o });
  const bean = { id: 'b1', name: 'Eins', roastLevel: 2, batches: [{ id: 'r1', grams: 250, roastDate: '2026-12-01' }] };
  it('Rest durch Verbrauch, dazu das späteste Röstdatum', () => {
    const list = Array.from({ length: 10 }, (_, i) => day(i)); // 18 g pro Tag, 70 g übrig
    const [r] = reorder(list, [bean], { now });
    expect(r).toMatchObject({ left: 70, cups: 3 });
    expect(r.empty.getDate()).toBe(30); // 70 / 18 = 3.9 Tage
    expect(r.roast.getDate()).toBe(17); // hell: ab Tag 13 im Sweet Spot
    expect(reorder(list.slice(0, 5), [bean], { now })).toBeNull();
    expect(reorder(list, [{ ...bean, rebuy: 'no' }], { now })[0].roast).toBeNull();
  });
  it('zwei offene Bohnen teilen sich den Verbrauch', () => {
    const b2 = { id: 'b2', name: 'Zwei', roastLevel: 2, batches: [{ id: 'r2', grams: 1000 }] };
    const list = Array.from({ length: 10 }, (_, i) => [day(i), day(i, { beanId: 'b2', batchId: 'r2' })]).flat();
    const r = reorder(list, [bean, b2], { now });
    expect(r.map((x) => x.beanId)).toEqual(['b1', 'b2']);
    expect(r[0].empty.getDate()).toBe(30);
  });
});

describe('A und B', () => {
  it('Ihr zwei: nur Bohnen, die beide mindestens 2-mal bewertet haben', () => {
    const people = [{ id: 'y', name: 'Yannic' }, { id: 'p', name: 'Paloma' }];
    const beans = [{ id: 'b1', name: 'Eins' }, { id: 'b2', name: 'Zwei' }];
    const list = [shot({ rating: 4 }), shot({ rating: 3 }), shot({ authorId: 'p', rating: 2 }), shot({ authorId: 'p', rating: 3 }),
      shot({ beanId: 'b2', rating: 5 }), shot({ beanId: 'b2', rating: 5 }), shot({ beanId: 'b2', authorId: 'p', rating: 4 })];
    expect(pairCompare(list, beans, people)).toEqual([expect.objectContaining({ beanId: 'b1', a: 3.5, b: 2.5 })]);
    expect(pairCompare(list, beans, people.slice(0, 1))).toBeNull();
  });
  it('Note pro Getränk ab zwei Getränken mit je 2 Noten', () => {
    const list = [shot({ rating: 3 }), shot({ rating: 4 }), shot({ drink: 'americano', rating: 5 }), shot({ drink: 'americano', rating: 4 }), shot({ drink: 'latte', rating: 1 })];
    expect(ratingByDrink(list)).toEqual([{ drink: 'espresso', n: 2, share: 50, dist: [0, 0, 1, 1, 0] }, { drink: 'americano', n: 2, share: 100, dist: [0, 0, 0, 1, 1] }]);
    expect(ratingByDrink(list.slice(0, 2))).toBeNull();
  });
});
