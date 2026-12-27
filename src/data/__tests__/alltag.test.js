// Alltags-Audit 2026-12-27: Lernen nach Getränk und Mühle, «Sauer und bitter zugleich», Gedächtnis, Ertrag wandert.
import { describe, expect, it } from 'vitest';
import { applyAction, checkShot, dialInAdvice, drinkGroup, isRated } from '../coffee.js';
import { suggestStart } from '../profile.js';
import { rememberAdvice } from '../memory.js';
import { pickCoach, startWanted, yieldDrift } from '../coach.js';
import { planAfterRating } from '../plan.js';

const recipe = { dose: 18, yieldMin: 36, yieldMax: 45, time: 25 };
const bean = { id: 'b1', name: 'X', batches: [{ id: 'r1', roastDate: '2026-12-15' }] };
const at = Date.parse('2026-12-27');
let n = 0;
const shot = (o = {}) => ({ id: `t${n++}`, beanId: 'b1', batchId: 'r1', authorId: 'y', grinderId: 'g1', drink: 'espresso', dose: 18, daysSinceRoast: 10, temperature: 0, grind: 14, time: 25, yield: 40, createdAt: n, ...o });

describe('Nr. 1: Lernen nach Getränk', () => {
  it('ein Lungo wird nicht zum Vorschlag für den Espresso', () => {
    const shots = [shot({ rating: 3, balance: 0 }), shot({ drink: 'lungo', grind: 17, time: 38, yield: 62, rating: 5, balance: 0 })];
    const s = suggestStart(bean, { beans: [bean], shots, recipe, me: 'y', at, drink: 'espresso' });
    expect(s.values).toMatchObject({ time: 25, yield: 40 });
    const l = suggestStart(bean, { beans: [bean], shots, recipe, me: 'y', at, drink: 'lungo' });
    expect(l.values).toMatchObject({ time: 38, yield: 62 });
  });
  it('Americano und Milchgetränke gehören zum Espresso', () => {
    expect(['americano', 'flatwhite', 'cappuccino', 'espresso'].map(drinkGroup)).toEqual(['espresso', 'espresso', 'espresso', 'espresso']);
    expect(drinkGroup('ristretto')).toBe('ristretto');
  });
});

describe('Nr. 15: neue Mühle', () => {
  it('Mahlgrade der alten Mühle zählen nicht für die neue', () => {
    const shots = [shot({ grinderId: 'old', grind: 14, rating: 4, balance: 0 })];
    expect(suggestStart(bean, { beans: [bean], shots, recipe, me: 'y', at, grinderId: 'old' }).values.grind).toBe(14);
    expect(suggestStart(bean, { beans: [bean], shots, recipe, me: 'y', at, grinderId: 'new' })).toBeNull();
  });
  it('kein «grosser Sprung» beim Wechsel der Mühle', () => {
    const prev = shot({ grinderId: 'old', grind: 14 });
    expect(checkShot(shot({ grinderId: 'new', grind: 40 }), { recipe, previous: prev }).map((i) => i.type)).not.toContain('grindJump');
    expect(checkShot(shot({ grind: 40 }), { recipe, previous: shot() }).map((i) => i.type)).toContain('grindJump');
  });
});

describe('Nr. 3: Sauer und bitter zugleich', () => {
  it('zählt als bewertet und gibt den Puck-Hinweis ohne Änderung', () => {
    expect(isRated({ channel: true })).toBe(true);
    const tips = dialInAdvice({ channel: true, balance: -1, dose: 18, out: 50, recipe });
    expect(tips).toEqual([{ key: 'advice.channel' }]);
  });
  it('löst den Startvorschlag aus wie ein nicht guter Bezug', () => {
    expect(startWanted([shot({ rating: 4, balance: 0, channel: true })], { beanId: 'b1', batchId: 'r1', me: 'y' })).toBe(true);
  });
});

describe('Nr. 6: Gedächtnis beim Hinweis', () => {
  const data = { devices: [{ id: 'g1', kind: 'grinder', grind: { min: 1, max: 60, step: 1, finerIsLower: true } }, { id: 'm', kind: 'machine', params: { temperature: { min: -4, max: 4 } } }], active: { grinder: 'g1', machine: 'm' } };
  const sourTip = [{ key: 'advice.sourOkTemp', action: { temperature: 1 } }];
  const bitterTip = [{ key: 'advice.bitterOkTemp', action: { temperature: -1 } }];

  it('ohne Vorgeschichte bleibt der Hinweis', () => {
    const cur = shot({ balance: -1 });
    expect(rememberAdvice(sourTip, { shots: [cur], shot: cur, data })).toEqual(sourTip);
  });
  it('Pendeln: bleibt beim besseren Wert und ändert die Zeit', () => {
    const h = [shot({ temperature: 0, balance: -1 }), shot({ temperature: 1, balance: 1, rating: 3 }), shot({ temperature: 0, balance: -1, rating: 2 })];
    const cur = shot({ temperature: 1, balance: 1, rating: 3 });
    const [tip] = rememberAdvice(bitterTip, { shots: [...h, cur], shot: cur, data });
    expect(tip.key).toBe('advice.pendulum.temperature');
    expect(applyAction(tip.action, cur, { tempRange: { min: -4, max: 4 } })).toEqual({ temperature: 1, time: 24 });
  });
  it('wiederholt keine Änderung, die schon geschadet hat', () => {
    const h = [shot({ temperature: 0, balance: -1, rating: 3 }), shot({ temperature: 1, balance: -2, rating: 2 }), shot({ temperature: 0, balance: -1, time: 26 })];
    const cur = shot({ temperature: 0, balance: -1, time: 26 });
    const [tip] = rememberAdvice(sourTip, { shots: [...h, cur], shot: cur, data });
    expect(tip.key).toBe('advice.tried.temperature');
    expect(tip.action).toEqual({ time: 2 });
  });
  it('zurück zum Besten, wenn die letzten zwei schlechter waren', () => {
    const best = shot({ grind: 13, temperature: 1, time: 26, yield: 41, rating: 4, balance: 0 });
    const worse = shot({ grind: 13, temperature: 2, time: 26, rating: 2, balance: 1 });
    const cur = shot({ grind: 12, temperature: 2, time: 26, rating: 2, balance: -1 });
    const [tip] = rememberAdvice(sourTip, { shots: [best, worse, cur], shot: cur, data });
    expect(tip.key).toBe('advice.backToBest');
    const plan = planAfterRating({ shots: [best, worse, cur], shot: cur, tip, data, me: 'y', current: null, now: 1 });
    expect(plan).toMatchObject({ grind: 13, temperature: 1, time: 26, yield: 41 });
  });
  it('Bezüge anderer Packungen, Personen oder Getränke zählen nicht', () => {
    const h = [shot({ batchId: 'r0', temperature: 0, balance: -1 }), shot({ authorId: 'p', temperature: 1, balance: 1 }), shot({ drink: 'lungo', temperature: 0, balance: -1 })];
    const cur = shot({ temperature: 1, balance: 1 });
    expect(rememberAdvice(bitterTip, { shots: [...h, cur], shot: cur, data })).toEqual(bitterTip);
  });
});

describe('Nr. 7: Ertrag wandert', () => {
  const opts = { beanId: 'b1', batchId: 'r1', me: 'y', grinderId: 'g1' };
  it('meldet sinkenden Ertrag bei gleicher Einstellung', () => {
    const s = [shot({ yield: 42 }), shot({ yield: 40 }), shot({ yield: 38 })];
    expect(yieldDrift(s, opts)).toMatchObject({ dir: 'coarser', yields: [42, 40, 38] });
    expect(yieldDrift(s.map((x) => ({ ...x, yield: 80 - x.yield })), opts).dir).toBe('finer');
  });
  it('schweigt bei kleiner Änderung, anderer Einstellung oder geändertem Formular', () => {
    expect(yieldDrift([shot({ yield: 41 }), shot({ yield: 40 }), shot({ yield: 39 })], opts)).toBeNull();
    expect(yieldDrift([shot({ yield: 42 }), shot({ yield: 40, grind: 13 }), shot({ yield: 38, grind: 13 })], opts)).toBeNull();
    const s = [shot({ yield: 42 }), shot({ yield: 40 }), shot({ yield: 38 })];
    expect(yieldDrift(s, { ...opts, form: { ...s[2], grind: 15 } })).toBeNull();
  });
  it('steht in der Hinweis-Zeile nach dem Plan', () => {
    expect(pickCoach({ drift: { dir: 'coarser' }, suggestion: { kind: 'own' } }).kind).toBe('drift');
    expect(pickCoach({ plan: { tipKey: 'x' }, drift: { dir: 'coarser' } }).kind).toBe('plan');
  });
});
