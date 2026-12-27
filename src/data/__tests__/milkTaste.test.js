// Milchgetränke bewerten (2026-12-27): nur Note, Regler nur mit «Espresso pur probiert».
import { describe, expect, it } from 'vitest';
import { dialInAdvice } from '../coffee.js';
import { bestShot, preferReliable, tasteReliable } from '../profile.js';
import { packPath } from '../analysis.js';
import { cleanTaste } from '../../components/TasteBlock.jsx';

const recipe = { dose: 18, yieldMin: 36, yieldMax: 45, time: 25 };

describe('Milchgetränke', () => {
  it('Geschmack zählt bei Milch nur pur probiert', () => {
    expect(tasteReliable({ drink: 'espresso' })).toBe(true);
    expect(tasteReliable({ drink: 'americano' })).toBe(true);
    expect(tasteReliable({ drink: 'flatwhite' })).toBe(false);
    expect(tasteReliable({ drink: 'flatwhite', pure: true })).toBe(true);
  });
  it('ohne pur probiert wird der Regler nicht gespeichert', () => {
    expect(cleanTaste('latte', { rating: 4, balance: -1, channel: true, pure: false })).toEqual({ rating: 4, balance: null, channel: false, pure: false });
    expect(cleanTaste('latte', { rating: 4, balance: -1, pure: true })).toMatchObject({ balance: -1, pure: true });
    expect(cleanTaste('espresso', { rating: 4, balance: 1, pure: true })).toEqual({ rating: 4, balance: 1 });
  });
  it('Hinweis nur aus dem Ertrag', () => {
    expect(dialInAdvice({ dose: 18, out: 50, recipe, drink: 'flatwhite', yieldOnly: true })).toEqual([{ key: 'advice.yieldHigh', action: { time: -2 } }]);
    expect(dialInAdvice({ dose: 18, out: 40, recipe, drink: 'flatwhite', yieldOnly: true })).toEqual([]);
    expect(dialInAdvice({ dose: 18, out: 40, recipe, drink: 'flatwhite', balance: -1, yieldOnly: true })[0].key).toMatch(/^advice\.sour/);
  });
  it('bester Bezug: pur probiert vor süsser Milch', () => {
    const milk = { id: 'm', drink: 'flatwhite', rating: 5, createdAt: 2 };
    const esp = { id: 'e', drink: 'espresso', rating: 4, createdAt: 1 };
    expect(bestShot([milk, esp]).id).toBe('e');
    expect(bestShot([milk]).id).toBe('m'); // sonst gibt es nichts
    expect(bestShot([milk, { ...milk, id: 'p', pure: true, rating: 3 }]).id).toBe('p');
  });
  it('Diagramme nehmen pur probierte, wenn genug da sind', () => {
    expect(preferReliable([{ drink: 'latte' }, { drink: 'espresso' }], 2)).toHaveLength(2);
    let n = 0;
    const s = (o) => ({ id: `x${n++}`, beanId: 'b', batchId: 'r', authorId: 'y', grind: 14, temperature: 0, time: 25, yield: 40, rating: 3, createdAt: n, ...o });
    const list = [s({ drink: 'espresso' }), s({ drink: 'latte' }), s({ drink: 'espresso' }), s({ drink: 'latte' }), s({ drink: 'americano' })];
    expect(packPath(list, { beanId: 'b' })).toHaveLength(3);
  });
});
