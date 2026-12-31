import { describe, expect, it } from 'vitest';
import { monthlySeries } from '../trends.js';
import { addSnapshot, beanRanking, makeSnapshot, missingFrom, restoreMissing, shopHref, snapshotDue, stockLow, SNAPSHOT_KEEP } from '../extras.js';
import { suggestStart } from '../profile.js';
import { mergeRemote, pendingPushes } from '../../sync/merge.js';

const day = 86400000;
const bean = (id, extra = {}) => ({ id, name: id, roaster: '', batches: [{ id: `b_${id}`, roastDate: '2026-12-01', price: 20, grams: 250 }], createdAt: 1, ...extra });
const shot = (id, beanId, extra = {}) => ({ id, beanId, batchId: `b_${beanId}`, authorId: 'p_yz', dose: 18, yield: 40, time: 25, grind: 12, temperature: 0, rating: null, createdAt: 1000, ...extra });

describe('A · Startvorschlag pro Person', () => {
  const beans = [bean('x')];
  const shots = [
    shot('1', 'x', { authorId: 'p_pg', rating: 4, grind: 10 }),
    shot('2', 'x', { authorId: 'p_yz', rating: 3, grind: 14 }),
  ];
  it('nimmt zuerst den eigenen besten Bezug, auch wenn der andere besser bewertet ist', () => {
    const s = suggestStart(beans[0], { beans, shots, recipe: {}, me: 'p_yz' });
    expect(s.kind).toBe('own');
    expect(s.values.grind).toBe(14);
    expect(s.by).toBeNull();
  });
  it('ohne eigenen guten Bezug: der der anderen Person, mit by', () => {
    const s = suggestStart(beans[0], { beans, shots: [shots[0]], recipe: {}, me: 'p_yz' });
    expect(s.values.grind).toBe(10);
    expect(s.by).toBe('p_pg');
  });
  it('ohne Person wie bisher: bester von allen', () => {
    expect(suggestStart(beans[0], { beans, shots, recipe: {} }).values.grind).toBe(10);
  });
});

describe('B · Vorrat und Shop-Link', () => {
  it('meldet «bald leer» ab 3 Bezügen Rest', () => {
    const b = bean('x');
    const used = Array.from({ length: 11 }, (_, i) => shot(`s${i}`, 'x')); // 198 g von 250 g
    expect(stockLow(b, used, 18)).toMatchObject({ shots: 2 });
    expect(stockLow(b, used.slice(0, 5), 18)).toBeNull();
    expect(stockLow({ ...b, archived: true }, used, 18)).toBeNull();
    expect(stockLow(bean('y', { batches: [{ id: 'b_y', roastDate: null }] }), [], 18)).toBeNull();
  });
  it('Shop-Link: ergänzt https, lehnt Fremdes ab', () => {
    expect(shopHref('roesterei.ch/milano')).toBe('https://roesterei.ch/milano');
    expect(shopHref('http://a.ch')).toBe('http://a.ch/');
    expect(shopHref('javascript:alert(1)')).toBeNull();
    expect(shopHref('  ')).toBeNull();
  });
});

describe('C · Sicherungen im Handy', () => {
  const data = { beans: [bean('x'), bean('y')], shots: [shot('1', 'x'), shot('2', 'y')], devices: [], tombstones: { beans: {}, shots: {}, devices: {} } };
  it('höchstens einmal pro Tag, höchstens 7, nichts Leeres', () => {
    expect(snapshotDue([], 5)).toBe(true);
    expect(snapshotDue([{ at: 0 }], day / 2)).toBe(false);
    expect(snapshotDue([{ at: 0 }], day)).toBe(true);
    let list = [];
    for (let i = 0; i < 10; i += 1) list = addSnapshot(list, makeSnapshot(data, i));
    expect(list).toHaveLength(SNAPSHOT_KEEP);
    expect(list[0].at).toBe(9);
    expect(addSnapshot(list, { at: 99, beans: [], shots: [], devices: [] })).toBe(list);
  });
  it('holt nur Fehlendes zurück, mit neuem Zeitstempel, und gewinnt gegen den Löschmarker', () => {
    const snap = makeSnapshot(data, 0);
    const now = { ...data, beans: [{ ...data.beans[0], name: 'neu' }], shots: [data.shots[0]], tombstones: { beans: { y: 500 }, shots: { 2: 500 }, devices: {} } };
    expect(missingFrom(now, snap)).toMatchObject({ beans: [{ id: 'y' }], shots: [{ id: '2' }] });
    const back = restoreMissing(now, snap, 9000);
    expect(back.beans.map((b) => b.name)).toEqual(['neu', 'y']); // Vorhandenes bleibt
    expect(back.beans[1].updatedAt).toBe(9000);
    expect(back.tombstones.beans.y).toBeUndefined();
    // Anderes Handy hat den Löschmarker von 500: der zurückgeholte Eintrag (9000) gewinnt.
    const pushes = pendingPushes(back, {});
    const other = mergeRemote({ ...now }, { beans: pushes.filter((p) => p.kind === 'beans').map((p) => p.doc), shots: pushes.filter((p) => p.kind === 'shots').map((p) => p.doc) });
    expect(other.beans.map((b) => b.id).sort()).toEqual(['x', 'y']);
    expect(other.shots.map((s) => s.id).sort()).toEqual(['1', '2']);
  });
  it('ohne Demo-Daten', () => {
    const snap = makeSnapshot({ ...data, beans: [...data.beans, bean('d', { demo: true })], shots: [...data.shots, shot('ds', 'd', { demo: true })] });
    expect(snap.beans).toHaveLength(2);
    expect(snap.shots).toHaveLength(2);
  });
});

describe('D · Rangliste', () => {
  it('Durchschnitt der besten 3 Noten, ab 3 Noten, nach Person', () => {
    const beans = [bean('a'), bean('b'), bean('c')];
    const shots = [
      ...[9, 8, 8, 4].map((r, i) => shot(`a${i}`, 'a', { rating: r })),
      ...[7, 7, 7].map((r, i) => shot(`b${i}`, 'b', { rating: r, authorId: 'p_pg' })),
      shot('c0', 'c', { rating: 5 }),
    ];
    const all = beanRanking(beans, shots);
    expect(all.ranked.map((r) => [r.bean.id, r.score])).toEqual([['a', 8.3], ['b', 7]]);
    expect(all.few.map((r) => r.bean.id)).toEqual(['c']);
    expect(beanRanking(beans, shots, { person: 'p_yz' }).ranked.map((r) => r.bean.id)).toEqual(['a']);
  });
});

describe('F · Monatsübersicht', () => {
  it('zählt pro Monat, Kosten nur wo bekannt', () => {
    const beans = [bean('a'), bean('n', { batches: [{ id: 'b_n', roastDate: null }] })];
    const nov = new Date(2026, 10, 15).getTime();
    const dec = new Date(2026, 11, 3).getTime();
    const shots = [
      shot('1', 'a', { createdAt: nov, rating: 4 }),
      shot('2', 'a', { createdAt: dec, rating: 2 }),
      shot('3', 'n', { createdAt: dec, rating: 4 }),
    ];
    // Seit Paket 6 (FM-27Q1-024) zählt nur noch monthlySeries die Monate.
    const m = monthlySeries(shots, beans, { now: new Date(2026, 11, 20).getTime() });
    expect(m.map((x) => [x.year, x.month])).toEqual([[2026, 10], [2026, 11]]);
    expect(m[1]).toMatchObject({ count: 2, cost: 1.44, costPartial: true, topBeanCount: 1 });
    expect(m[0]).toMatchObject({ count: 1, costPartial: false, topBeanCount: 1 });
    expect(m[0].topBean.id).toBe('a');
  });
});
