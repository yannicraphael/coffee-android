// Auswertungsseite: Einstellweg (8), gute Bezüge (9), Was hat gewirkt (10), Note nach Röstalter (11), Ihr zwei (A), Note pro Getränk (B).
import { describe, expect, it } from 'vitest';
import { changeKey, goodZone, packPath, pairCompare, ratingByAge, ratingByDrink, whatWorked } from '../analysis.js';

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

describe('9 · gute Bezüge', () => {
  it('Bereich aus den Bezügen ab «Gut», ohne «Sauer und bitter zugleich»', () => {
    const list = [shot({ time: 22, yield: 38, rating: 2 }), shot({ time: 25, yield: 40, rating: 4 }), shot({ time: 26, yield: 42, rating: 3 }),
      shot({ time: 29, yield: 37, rating: 4, channel: true }), shot({ time: 28, yield: 36, rating: 1 })];
    const z = goodZone(list, { beanId: 'b1' });
    expect(z.pts).toHaveLength(5);
    expect(z.zone).toMatchObject({ t0: 25, t1: 26, y0: 40, y1: 42, n: 2 });
  });
});

describe('10 · Was hat gewirkt', () => {
  it('zählt nur Folgen mit genau einer Änderung, ab 3 Fällen', () => {
    const list = [];
    for (let i = 0; i < 3; i += 1) {
      list.push(shot({ grind: 14, rating: 2 }), shot({ grind: 13, rating: i < 2 ? 3 : 2 }));
    }
    list.push(shot({ grind: 12, temperature: 1, rating: 5 })); // zwei Änderungen: zählt nicht
    const w = whatWorked(list);
    const finer = w.find((r) => r.key === 'grind.finer');
    expect(finer).toMatchObject({ better: 2, same: 1, worse: 0, n: 3 });
    expect(w.find((r) => r.key === 'grind.coarser')).toBeUndefined(); // nur 2 Fälle
  });
  it('trennt Personen und lange Pausen', () => {
    const list = [shot({ authorId: 'y' }), shot({ authorId: 'p', grind: 13 }), shot({ authorId: 'y', grind: 13, createdAt: 10 * 86400000 })];
    expect(whatWorked(list)).toBeNull();
  });
  it('Richtung beim Mahlgrad hängt von der Mühle ab', () => {
    expect(changeKey({ key: 'grind', from: 14, to: 13 })).toBe('grind.finer');
    expect(changeKey({ key: 'grind', from: 14, to: 13 }, { finerIsLower: false })).toBe('grind.coarser');
    expect(changeKey({ key: 'time', from: 25, to: 27 })).toBe('time.up');
  });
});

describe('11 · Note nach Röstalter', () => {
  it('findet den besten Bereich, braucht 10 Noten aus 2 Packungen', () => {
    const days = [4, 5, 7, 8, 10, 11, 13, 14, 19, 20, 25, 26];
    const rate = { 4: 2, 5: 2, 7: 3, 8: 3, 10: 4, 11: 5, 13: 4, 14: 5, 19: 3, 20: 3, 25: 2, 26: 2 };
    const list = days.map((d, i) => shot({ daysSinceRoast: d, rating: rate[d], batchId: i % 2 ? 'r1' : 'r2' }));
    const a = ratingByAge(list);
    expect(a.best).toEqual({ from: 9, to: 14 });
    expect(ratingByAge(list.map((s) => ({ ...s, batchId: 'r1' })))).toBeNull();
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
    expect(ratingByDrink(list)).toEqual([{ drink: 'espresso', avg: 3.5, n: 2 }, { drink: 'americano', avg: 4.5, n: 2 }]);
    expect(ratingByDrink(list.slice(0, 2))).toBeNull();
  });
});
