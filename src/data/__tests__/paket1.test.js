// Regressionstests zu Paket 1 des Funktions-Audits 2027-q1 (docs/func-audit-master.md).
import { describe, expect, it, vi } from 'vitest';
import { tapGate } from '../quick.js';
import { makeQuickEntry } from '../../components/useQuickEntry.js';
import { applyLoadDemo, applyRemoveDemo, applySaveBean } from '../updates.js';
import { pendingPushes } from '../../sync/merge.js';
import { textToIso } from '../../components/dateText.js';
import { daysSince, roastAge, toIso } from '../coffee.js';
import { ageShift } from '../profile.js';
import { parseAmount } from '../format.js';
import { demoData, emptyData } from '../model.js';

const DAY = 86400000;

describe('FM-27Q1-002: «Nur 18 g» doppelt getippt', () => {
  const setup = () => {
    let clock = 1000;
    const saved = [];
    const actions = { saveQuick: vi.fn((e) => { saved.push(e); return `q${saved.length}`; }), removeQuick: vi.fn() };
    const quick = makeQuickEntry({
      data: { shots: [] }, actions, me: 'p_yz', t: (k) => k, toast: vi.fn(),
      gate: tapGate(1000, () => clock), feedback: { success() {}, light() {} },
    });
    const bean = { id: 'b', name: 'B', batches: [{ id: 'k', roastDate: '2026-12-01', grams: 250 }] };
    return { quick: () => quick({ bean, dose: 18, drink: 'espresso' }), saved, tick: (ms) => { clock += ms; } };
  };
  it('zweiter Tipp innert 1 s speichert nichts', () => {
    const { quick, saved, tick } = setup();
    expect(quick()).toBe('q1');
    tick(300);
    expect(quick()).toBeNull();
    tick(699);
    expect(quick()).toBeNull();
    expect(saved).toHaveLength(1);
  });
  it('nach 1 s zählt ein neuer Tipp wieder', () => {
    const { quick, saved, tick } = setup();
    quick();
    tick(1000);
    expect(quick()).toBe('q2');
    expect(saved).toHaveLength(2);
  });
});

describe('FM-27Q1-004 / 027: Röstdatum korrigiert', () => {
  const created = new Date(2026, 11, 15, 9).getTime();
  const base = () => ({
    ...emptyData(),
    beans: [{ id: 'b', name: 'B', updatedAt: 5, batches: [{ id: 'k', roastDate: '2026-12-01' }] }],
    shots: [
      { id: 's1', beanId: 'b', batchId: 'k', createdAt: created, updatedAt: created, daysSinceRoast: 14 },
      { id: 's2', beanId: 'x', batchId: 'z', createdAt: created, updatedAt: created, daysSinceRoast: 3 },
    ],
  });
  const NOW = created + 20 * DAY;
  it('geänderter Bezug bekommt einen neuen Zeitstempel und wird gesendet', () => {
    const d = base();
    const pushed = { 'beans/b': 5, 'shots/s1': created, 'shots/s2': created };
    const next = applySaveBean(d, { ...d.beans[0], batches: [{ id: 'k', roastDate: '2026-12-05' }] }, 'b', NOW);
    const s1 = next.shots.find((s) => s.id === 's1');
    expect(s1).toMatchObject({ daysSinceRoast: 10, updatedAt: NOW });
    const keys = pendingPushes(next, pushed).map((p) => p.key);
    expect(keys).toContain('shots/s1');
    expect(keys).not.toContain('shots/s2');
  });
  it('unveränderte Bezüge bleiben, wie sie sind', () => {
    const d = base();
    const next = applySaveBean(d, { ...d.beans[0], name: 'Neu' }, 'b', NOW);
    expect(next.shots[0]).toBe(d.shots[0]);
  });
  it('Röstdatum nach dem Bezug: Tag 0, nie darunter', () => {
    const d = base();
    const next = applySaveBean(d, { ...d.beans[0], batches: [{ id: 'k', roastDate: '2026-12-20' }] }, 'b', NOW);
    expect(next.shots[0].daysSinceRoast).toBe(0);
    expect(roastAge('2026-12-20', created)).toBe(0);
    expect(daysSince('2026-12-20', created)).toBe(-5); // die rohe Rechnung bleibt, gespeichert wird roastAge
  });
});

describe('FM-27Q1-009: getipptes Röstdatum in der Zukunft', () => {
  const today = new Date(2026, 11, 30);
  const max = toIso(today);
  it('morgen gilt nicht, heute und gestern schon', () => {
    expect(textToIso('31.12.2026', max)).toBeNull();
    expect(textToIso('05.01.2027', max)).toBeNull();
    expect(textToIso('30.12.2026', max)).toBe('2026-12-30');
    expect(textToIso('29.12.2026', max)).toBe('2026-12-29');
  });
  it('ohne Grenze wie bisher', () => {
    expect(textToIso('05.01.2027')).toBe('2027-01-05');
  });
});

describe('FM-27Q1-010: Startvorschlag mit eigener Kurve', () => {
  // Kurve: Mühlenzahl steigt mit dem Alter (ältere Bohne braucht hier gröber).
  const curve = { dir: 'coarser', min: 5, max: 40, at: (d) => 10 + d * 0.15 };
  it('steigende Kurve ergibt gröber, auch wenn die Bohne älter ist', () => {
    const a = ageShift({ grind: 14, daysSinceRoast: 10 }, 30, { curve, finerIsLower: true });
    expect(a.steps).toBe(-3);
    expect(a.dir).toBe('coarser');
  });
  it('Faustregel ohne Kurve bleibt: älter heisst feiner', () => {
    expect(ageShift({ grind: 14, daysSinceRoast: 8 }, 18)).toMatchObject({ steps: 1, dir: 'finer' });
  });
});

describe('FM-27Q1-015: Preis und Packungsgrösse tippen', () => {
  it.each([
    ["1'000", 1000], ['1.000', 1000], ['1,000', 1000], ['1 000', 1000], ['1000 g', 1000], ['250', 250], ['', 0],
  ])('Gramm «%s» → %s', (text, n) => expect(parseAmount(text)).toBe(n));
  it.each([
    ['24.50', 24.5], ['24,50', 24.5], ['CHF 24.50', 24.5], ['24.–', 24], ['Fr. 9.90', 9.9], ['1.000,50', 1000.5], ['24.', 24],
  ])('Preis «%s» → %s', (text, n) => expect(parseAmount(text, { decimal: true })).toBe(n));
  it.each(['abc', '12abc', '1.2.3', '--'])('«%s» ist keine Zahl', (text) => {
    expect(parseAmount(text)).toBeNull();
    expect(parseAmount(text, { decimal: true })).toBeNull();
  });
});

describe('FM-27Q1-032: Beispieldaten', () => {
  const demo = demoData((k) => k);
  it('laden wählt die Beispielbohne nicht vor', () => {
    const d = { ...emptyData(), lastBeanId: 'mine', beans: [{ id: 'mine', name: 'M', batches: [] }] };
    expect(applyLoadDemo(d, demo).lastBeanId).toBe('mine');
  });
  it('entfernen behält eine Beispielbohne mit echtem Bezug als eigene Bohne', () => {
    const d = applyLoadDemo(emptyData(), demo);
    const used = demo.beans[0].id;
    const real = { id: 'real', beanId: used, createdAt: 1, updatedAt: 1 };
    const next = applyRemoveDemo({ ...d, shots: [...d.shots, real], lastBeanId: used }, 99);
    expect(next.shots).toEqual([real]);
    expect(next.beans.map((b) => b.id)).toEqual([used]);
    expect(next.beans[0].demo).toBeUndefined();
    expect(next.beans[0].updatedAt).toBe(99);
    expect(next.lastBeanId).toBe(used);
    expect(pendingPushes(next, {}).map((p) => p.key)).toEqual(expect.arrayContaining([`beans/${used}`, 'shots/real']));
  });
  it('ohne echte Bezüge verschwindet alles wie bisher', () => {
    const d = applyLoadDemo(emptyData(), demo);
    const next = applyRemoveDemo({ ...d, lastBeanId: demo.beans[0].id });
    expect(next.beans).toEqual([]);
    expect(next.shots).toEqual([]);
    expect(next.lastBeanId).toBeNull();
  });
});
