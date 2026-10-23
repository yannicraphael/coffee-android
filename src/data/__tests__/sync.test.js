import { describe, expect, it } from 'vitest';
import { emptyData } from '../model.js';
import { clean, mergeRemote, pendingPushes, stamp, trackChanges } from '../../sync/merge.js';

const base = () => ({ ...emptyData(), tombstones: { beans: {}, shots: {}, devices: {} } });
const shot = (id, updatedAt, extra = {}) => ({ id, beanId: 'b1', createdAt: 100, updatedAt, rating: 5, ...extra });

describe('trackChanges', () => {
  it('merkt gelöschte Einträge als Löschmarker, Beispieldaten nicht', () => {
    const prev = { ...base(), shots: [shot('s1', 10), shot('s2', 10, { demo: true })] };
    const next = { ...prev, shots: [] };
    const out = trackChanges(prev, next, 500);
    expect(out.tombstones.shots).toEqual({ s1: 500 });
  });
  it('setzt metaUpdatedAt nur bei geänderten gemeinsamen Einstellungen', () => {
    const prev = base();
    expect(trackChanges(prev, { ...prev, lastBeanId: 'x' }, 7).metaUpdatedAt).toBe(0);
    expect(trackChanges(prev, { ...prev, currency: 'EUR' }, 7).metaUpdatedAt).toBe(7);
  });
});

describe('mergeRemote', () => {
  it('übernimmt neue Einträge und bevorzugt die neuere Änderung', () => {
    const d = { ...base(), shots: [shot('s1', 10, { rating: 5 })] };
    const out = mergeRemote(d, { shots: [shot('s1', 20, { rating: 8 }), shot('s2', 5)] });
    expect(out.shots.find((s) => s.id === 's1').rating).toBe(8);
    expect(out.shots).toHaveLength(2);
    const keep = mergeRemote(d, { shots: [shot('s1', 3, { rating: 1 })] });
    expect(keep.shots[0].rating).toBe(5);
  });
  it('löscht lokal, wenn der Löschmarker neuer ist, und lässt Neueres stehen', () => {
    const d = { ...base(), shots: [shot('s1', 10)] };
    const gone = mergeRemote(d, { shots: [{ id: 's1', deleted: true, updatedAt: 15 }] });
    expect(gone.shots).toHaveLength(0);
    expect(gone.tombstones.shots.s1).toBe(15);
    const kept = mergeRemote(d, { shots: [{ id: 's1', deleted: true, updatedAt: 5 }] });
    expect(kept.shots).toHaveLength(1);
  });
  it('bringt gelöschte Einträge nicht zurück', () => {
    const d = { ...base(), tombstones: { beans: {}, shots: { s1: 50 }, devices: {} } };
    const out = mergeRemote(d, { shots: [shot('s1', 20)] });
    expect(out.shots).toHaveLength(0);
  });
  it('lässt Beispieldaten unangetastet', () => {
    const d = { ...base(), shots: [shot('s1', 10, { demo: true })] };
    expect(mergeRemote(d, { shots: [{ id: 's1', deleted: true, updatedAt: 99 }] }).shots).toHaveLength(1);
  });
  it('übernimmt gemeinsame Einstellungen nur, wenn neuer', () => {
    const d = { ...base(), metaUpdatedAt: 10, currency: 'CHF' };
    expect(mergeRemote(d, { meta: { updatedAt: 5, currency: 'EUR' } }).currency).toBe('CHF');
    const out = mergeRemote(d, { meta: { updatedAt: 20, currency: 'EUR', recipe: { dose: 19 } } });
    expect(out.currency).toBe('EUR');
    expect(out.recipe.dose).toBe(19);
    expect(out.recipe.time).toBe(25);
  });
});

describe('pendingPushes', () => {
  it('schickt neue und geänderte Einträge, aber nichts Abgehaktes', () => {
    const d = { ...base(), devices: [], shots: [shot('s1', 10), shot('s2', 20), shot('d', 5, { demo: true })] };
    const p = pendingPushes(d, { 'shots/s1': 10, 'shots/s2': 15 });
    expect(p.map((x) => x.key)).toEqual(['shots/s2']);
    expect(p[0].doc.updatedAt).toBe(20);
  });
  it('schickt Löschmarker und Einstellungen', () => {
    const d = { ...base(), devices: [], tombstones: { beans: {}, shots: { s9: 40 }, devices: {} }, metaUpdatedAt: 30 };
    const p = pendingPushes(d, {});
    expect(p.find((x) => x.key === 'shots/s9').doc).toEqual({ id: 's9', deleted: true, updatedAt: 40 });
    expect(p.find((x) => x.key === 'meta').doc.currency).toBe('CHF');
  });
  it('nutzt createdAt, wenn updatedAt fehlt, und entfernt undefined', () => {
    expect(stamp({ createdAt: 9 })).toBe(9);
    expect(clean({ a: undefined, b: 1 })).toEqual({ b: 1 });
  });
});
