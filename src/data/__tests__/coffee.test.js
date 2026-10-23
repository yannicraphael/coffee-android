import { describe, expect, it } from 'vitest';
import { applyAction, checkShot, costPerShot, daysSince, dialInAdvice, findSameBean, freshness, plausibility, ratio, timeStatus } from '../coffee.js';

const recipe = { dose: 18, yieldMin: 36, yieldMax: 45, time: 25, timeTolerance: 4 };

describe('Frische', () => {
  it('ordnet Tage den Stufen zu', () => {
    expect(freshness(2)).toBe('young');
    expect(freshness(5)).toBe('resting');
    expect(freshness(10)).toBe('sweet');
    expect(freshness(30)).toBe('aging');
    expect(freshness(60)).toBe('old');
    expect(freshness(-1)).toBe('future');
    expect(freshness(null)).toBeNull();
  });
  it('rechnet Tage seit Röstung ohne Zeitzonenfehler', () => {
    const at = new Date(2026, 9, 23, 23, 30).getTime();
    expect(daysSince('2026-10-13', at)).toBe(10);
    expect(daysSince('', at)).toBeNull();
  });
});

describe('Zeit und Verhältnis', () => {
  it('bewertet die Brühzeit gegen das Rezept', () => {
    expect(timeStatus(20, recipe)).toBe('fast');
    expect(timeStatus(25, recipe)).toBe('ok');
    expect(timeStatus(30, recipe)).toBe('slow');
  });
  it('berechnet das Verhältnis', () => {
    expect(ratio(18, 36)).toBe(2);
    expect(ratio(0, 36)).toBeNull();
  });
});

describe('Dial-in mit Regler', () => {
  const base = { dose: 18, out: 38, recipe, temperature: 0, tempRange: { min: -4, max: 4 } };
  it('sauer und schnell: feiner mahlen', () => {
    const [tip] = dialInAdvice({ ...base, balance: -1, time: 20 });
    expect(tip.key).toBe('advice.bal.sourFast');
    expect(tip.action).toEqual({ grind: { dir: 'finer', steps: 1 } });
  });
  it('sehr sauer: zwei Stufen', () => {
    const [tip] = dialInAdvice({ ...base, balance: -2, time: 20 });
    expect(tip.action.grind.steps).toBe(2);
  });
  it('bitter und langsam: gröber', () => {
    const [tip] = dialInAdvice({ ...base, balance: 1, time: 31 });
    expect(tip.action).toEqual({ grind: { dir: 'coarser', steps: 1 } });
  });
  it('sauer bei normaler Zeit: wärmer, am Anschlag stattdessen mehr Ausbeute', () => {
    expect(dialInAdvice({ ...base, balance: -1, time: 25 })[0].action).toEqual({ temperature: 1 });
    expect(dialInAdvice({ ...base, balance: -1, time: 25, temperature: 4 })[0].action).toEqual({ yield: 3 });
  });
  it('ausgewogen: keine Änderung nötig', () => {
    expect(dialInAdvice({ ...base, balance: 0, time: 25 })[0].key).toBe('advice.good');
  });
  it('ohne Regler gelten die Tags wie bisher', () => {
    expect(dialInAdvice({ ...base, tags: ['sauer'], time: 20 })[0].key).toBe('advice.sourFast');
  });
});

describe('Hinweis übernehmen', () => {
  const grind = { min: 1, max: 60, step: 1 };
  it('feiner heisst bei der Smart Grinder Pro kleinere Zahl', () => {
    expect(applyAction({ grind: { dir: 'finer', steps: 2 } }, { grind: 14 }, { grind })).toEqual({ grind: 12 });
    expect(applyAction({ grind: { dir: 'coarser', steps: 1 } }, { grind: 14 }, { grind })).toEqual({ grind: 15 });
  });
  it('bleibt in den Grenzen', () => {
    expect(applyAction({ grind: { dir: 'finer', steps: 2 } }, { grind: 1 }, { grind })).toEqual({ grind: 1 });
    expect(applyAction({ temperature: 1 }, { temperature: 4 }, { tempRange: { min: -4, max: 4 } })).toEqual({ temperature: 4 });
  });
  it('kennt umgekehrte Mühlen', () => {
    expect(applyAction({ grind: { dir: 'finer', steps: 1 } }, { grind: 10 }, { grind, finerIsLower: false })).toEqual({ grind: 11 });
  });
});

describe('Plausibilitätsprüfung', () => {
  const shot = { dose: 18, yield: 40, time: 26, grind: 14 };
  const types = (s, ctx = { recipe }) => checkShot({ ...shot, ...s }, ctx).map((i) => i.type);
  it('gute Note mit negativem Tag', () => {
    expect(types({ rating: 8, tags: ['sauer'] })).toContain('highNeg');
    expect(plausibility({ rating: 8, tags: ['sauer'] }).type).toBe('highNeg');
  });
  it('schlechte Note mit nur positiven Tags', () => {
    expect(types({ rating: 3, tags: ['suess'] })).toContain('lowPos');
  });
  it('Regler widerspricht dem Tag', () => {
    expect(types({ balance: -1, tags: ['bitter'] })).toContain('balanceTag');
    expect(types({ balance: 2, tags: ['sauer'] })).toContain('balanceTag');
  });
  it('sehr sauer, aber Note 9', () => {
    expect(types({ balance: -2, rating: 9 })).toContain('balanceHigh');
  });
  it('erkennt Tippfehler bei Ertrag, Dosis und Zeit', () => {
    expect(types({ yield: 4 })).toContain('yieldBelowDose');
    expect(types({ yield: 100 })).toContain('ratioOdd');
    expect(types({ dose: 9 })).toContain('doseOdd');
    expect(types({ time: 5 })).toContain('timeOdd');
  });
  it('meldet grosse Sprünge beim Mahlgrad', () => {
    expect(types({ grind: 25 }, { recipe, previous: { grind: 14 } })).toContain('grindJump');
    expect(types({ grind: 15 }, { recipe, previous: { grind: 14 } })).not.toContain('grindJump');
  });
  it('ein normaler Bezug ist unauffällig', () => {
    expect(types({ rating: 8, tags: ['ausgewogen'], balance: 0 })).toEqual([]);
  });
  it('ohne Bewertung wird keine Note geprüft', () => {
    expect(types({ rating: null, tags: ['sauer'] })).toEqual([]);
  });
});

describe('Kosten', () => {
  it('rechnet Packungspreis auf die Dosis um', () => {
    expect(costPerShot({ price: 15, grams: 250 }, 18)).toBeCloseTo(1.08);
    expect(costPerShot({ price: 15 }, 18)).toBeNull();
  });
});

describe('Gleiche Bohne', () => {
  const beans = [{ id: 'a', name: 'Milano', roaster: 'Rast' }];
  it('findet Namen unabhängig von Gross-/Kleinschreibung', () => {
    expect(findSameBean(beans, ' milano ', 'rast')?.id).toBe('a');
    expect(findSameBean(beans, 'Milano', 'Anderer')).toBeNull();
  });
});
