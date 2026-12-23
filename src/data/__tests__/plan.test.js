// Umbau 2: Nach dem Bewerten gilt überall dieselbe Regel für den Vorschlag zum nächsten Bezug.
import { describe, expect, it } from 'vitest';
import { planAfterRating } from '../plan.js';

const data = {
  devices: [{ id: 'g', kind: 'grinder', grind: { type: 'stepped', min: 1, max: 60, step: 1 } }, { id: 'm', kind: 'machine', params: { temperature: { min: -4, max: 4 } } }],
  active: { grinder: 'g', machine: 'm' },
};
const shot = { id: 's2', beanId: 'b', authorId: 'yz', createdAt: 200, grind: 12, time: 25, yield: 38, dose: 18, temperature: 0, grinderId: 'g', machineId: 'm' };
const older = { ...shot, id: 's1', createdAt: 100 };
const tip = { key: 'advice.x', vars: {}, action: { grind: { dir: 'finer', steps: 1 } } };
const run = (over = {}) => planAfterRating({ shots: [older, shot], shot, tip, data, me: 'yz', current: null, now: 500, ...over });

describe('planAfterRating', () => {
  it('macht aus dem Hinweis zum jüngsten eigenen Bezug einen Plan', () => {
    expect(run()).toMatchObject({ beanId: 'b', grind: 11, tipKey: 'advice.x', at: 500 });
  });
  it('gleicher Hinweis ergibt trotzdem einen neuen Plan (Formular übernimmt ihn wieder)', () => {
    expect(JSON.stringify(run({ now: 501 }))).not.toBe(JSON.stringify(run()));
  });
  it('gilt auch für einen neuen Bezug ohne id und Zeit', () => {
    const { id, createdAt, ...fresh } = shot;
    expect(run({ shot: fresh })).toMatchObject({ beanId: 'b' });
  });
  it('ein älterer Bezug ändert nichts', () => {
    expect(run({ shot: older })).toBeUndefined();
  });
  it('ein Bezug der anderen Person ändert nichts, auch nicht als jüngster', () => {
    const other = { ...shot, id: 's3', authorId: 'pg', createdAt: 300 };
    expect(run({ shot: other, shots: [older, shot, other] })).toBeUndefined();
    expect(run({ shots: [older, shot, other] })).toMatchObject({ beanId: 'b' });
  });
  it('ohne Hinweis verschwindet ein alter Plan dieser Bohne, der einer anderen bleibt', () => {
    expect(run({ tip: null, current: { beanId: 'b' } })).toBeNull();
    expect(run({ tip: null, current: { beanId: 'x' } })).toBeUndefined();
  });
});
