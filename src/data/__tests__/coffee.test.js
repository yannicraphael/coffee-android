import { describe, expect, it } from 'vitest';
import { applyAction, changedLevers, checkShot, costPerShot, daysSince, dialInAdvice, findSameBean, flowStatus, freshness, ratio, roastGroup, stockLeft, sweetSpotFrom, sweetSpotUntil, timeStatus, toIso, yieldWindow } from '../coffee.js';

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
  it('hellere Röstungen brauchen mehr Ruhe, dunkle altern schneller', () => {
    expect(freshness(9, 'light')).toBe('resting');
    expect(freshness(9, 'medium')).toBe('sweet');
    expect(freshness(20, 'dark')).toBe('aging');
    expect(roastGroup(1)).toBe('light');
    expect(roastGroup(3)).toBe('medium');
    expect(roastGroup(5)).toBe('dark');
    expect(roastGroup(null)).toBe('medium');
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

describe('Dial-in mit Regler (Zeit ist der Hebel, Ertrag der Messwert)', () => {
  const base = { dose: 18, out: 40, recipe, temperature: 0, tempRange: { min: -4, max: 4 } };
  it('sauer und viel Ertrag: feiner mahlen', () => {
    const [tip] = dialInAdvice({ ...base, balance: -1, out: 50 });
    expect(tip.key).toBe('advice.sourHigh');
    expect(tip.action).toEqual({ grind: { dir: 'finer', steps: 1 } });
  });
  it('sehr sauer: zwei Stufen', () => {
    expect(dialInAdvice({ ...base, balance: -2, out: 50 })[0].action.grind.steps).toBe(2);
  });
  it('bitter und wenig Ertrag: gröber', () => {
    const [tip] = dialInAdvice({ ...base, balance: 1, out: 30 });
    expect(tip.key).toBe('advice.bitterLow');
    expect(tip.action).toEqual({ grind: { dir: 'coarser', steps: 1 } });
  });
  it('sauer bei normalem Ertrag: wärmer, am Anschlag stattdessen länger', () => {
    expect(dialInAdvice({ ...base, balance: -1 })[0].action).toEqual({ temperature: 1 });
    expect(dialInAdvice({ ...base, balance: -1, temperature: 4 })[0].action).toEqual({ time: 2 });
  });
  it('bitter bei normalem Ertrag: kühler, am Anschlag stattdessen kürzer', () => {
    expect(dialInAdvice({ ...base, balance: 1 })[0].action).toEqual({ temperature: -1 });
    expect(dialInAdvice({ ...base, balance: 1, temperature: -4 })[0].action).toEqual({ time: -2 });
  });
  it('sauer, aber Wasser staut: Zubereitung prüfen statt Mahlgrad ändern', () => {
    const [tip] = dialInAdvice({ ...base, balance: -1, out: 30 });
    expect(tip.key).toBe('advice.sourLow');
    expect(tip.action).toBeUndefined();
  });
  it('ausgewogen: nichts ändern, ausser der Ertrag liegt ausserhalb des Rezepts (dann Zeit)', () => {
    expect(dialInAdvice({ ...base, balance: 0 })[0].key).toBe('advice.good');
    expect(dialInAdvice({ ...base, balance: 0, out: 50 })[0].action).toEqual({ time: -2 });
    expect(dialInAdvice({ ...base, balance: 0, out: 30 })[0].action).toEqual({ time: 2 });
  });
  it('ohne Regler keine Hinweise', () => {
    expect(dialInAdvice({ ...base })).toEqual([]);
  });
  it('flowStatus skaliert mit der Dosis', () => {
    expect(flowStatus(20, 44, recipe)).toBe('ok');
    expect(flowStatus(18, 50, recipe)).toBe('high');
  });
});

describe('Änderungen gegenüber dem letzten Bezug', () => {
  it('nennt nur Stellgrössen, die sich geändert haben', () => {
    const ch = changedLevers({ grind: 12, temperature: 0, time: 25, dose: 18, yield: 40 }, { grind: 11, temperature: 1, time: 25, dose: 18, yield: 44, wdt: true });
    expect(ch.map((c) => c.key)).toEqual(['grind', 'temperature', 'wdt']);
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
  it('sehr sauer, aber Note 9', () => {
    expect(types({ balance: -2, rating: 9 })).toContain('balanceHigh');
  });
  it('ausgewogen, aber Note 3', () => {
    expect(types({ balance: 0, rating: 3 })).toContain('balanceLow');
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
    expect(types({ rating: 8, balance: 0 })).toEqual([]);
  });
  it('ohne Bewertung wird keine Note geprüft', () => {
    expect(types({ rating: null, balance: -2 })).toEqual([]);
  });
  it('Ertrag unberührt: Hinweis zuoberst, mit dem Wert', () => {
    const found = checkShot({ ...shot, time: 5 }, { recipe, yieldTouched: false });
    expect(found[0]).toEqual({ type: 'yieldUntouched', out: 40 });
    expect(found.map((i) => i.type)).toContain('timeOdd');
  });
  it('Ertrag berührt oder nicht angegeben: kein Hinweis', () => {
    expect(types({}, { recipe, yieldTouched: true })).toEqual([]);
    expect(types({}, { recipe })).toEqual([]);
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

describe('Zielfenster je Getränk', () => {
  it('skaliert mit der Dosis und kennt Ristretto und Lungo', () => {
    expect(yieldWindow('espresso', 18, recipe)).toEqual({ min: 36, max: 45 });
    expect(yieldWindow('espresso', 20, recipe)).toEqual({ min: 40, max: 50 });
    expect(yieldWindow('ristretto', 18, recipe)).toEqual({ min: 18, max: 30.5 });
    expect(yieldWindow('lungo', 18, recipe)).toEqual({ min: 54, max: 72 });
  });
  it('flowStatus beachtet das Getränk', () => {
    expect(flowStatus(18, 25, recipe, 'ristretto')).toBe('ok');
    expect(flowStatus(18, 25, recipe, 'espresso')).toBe('low');
    expect(flowStatus(18, 60, recipe, 'lungo')).toBe('ok');
  });
  it('Hinweise nutzen das Fenster des Getränks', () => {
    const adv = dialInAdvice({ balance: 0, dose: 18, out: 25, recipe, drink: 'ristretto' });
    expect(adv[0].key).toBe('advice.good');
  });
});

describe('Sweet Spot und Vorrat', () => {
  it('Sweet Spot beginnt nach der Ruhezeit der Röstgruppe', () => {
    expect(toIso(sweetSpotFrom('2026-10-01', 'medium'))).toBe('2026-10-08');
    expect(toIso(sweetSpotFrom('2026-10-01', 'light'))).toBe('2026-10-14');
  });
  it('Sweet Spot endet am letzten Tag des Fensters (Tag 21 bei mittlerer Röstung)', () => {
    expect(toIso(sweetSpotUntil('2026-10-01', 'medium'))).toBe('2026-10-22');
    expect(toIso(sweetSpotUntil('2026-10-01', 'dark'))).toBe('2026-10-18');
  });
  it('rechnet den Vorrat aus Packung minus Dosen', () => {
    const batch = { id: 'b1', grams: 250 };
    const shots = [{ batchId: 'b1', dose: 18 }, { batchId: 'b1', dose: 18 }, { batchId: 'x', dose: 18 }];
    expect(stockLeft(batch, shots, 18)).toEqual({ left: 214, shots: 11, used: 36 });
    expect(stockLeft({ id: 'b2' }, shots, 18)).toBeNull();
  });
});
