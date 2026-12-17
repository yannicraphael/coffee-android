import { describe, expect, it } from 'vitest';
import { ageShift, suggestStart } from '../profile.js';
import { toIso } from '../coffee.js';

const DAY = 86400000;
const NOW = new Date(2026, 11, 17, 12).getTime();
const roastedDaysAgo = (d) => toIso(new Date(NOW - d * DAY));
const grind = { min: 1, max: 60, step: 1 };
let n = 0;
const shot = (beanId, o) => ({ id: `a${n++}`, beanId, createdAt: 100 + n, dose: 18, yield: 40, time: 25, temperature: 0, grind: 14, rating: 8, balance: 0, ...o });
const bean = (id, days, o = {}) => ({ id, name: id, roastLevel: 3, batches: [{ id: `${id}-b`, roastDate: days == null ? null : roastedDaysAgo(days) }], ...o });

describe('ageShift (Faustregel)', () => {
  it('ändert nichts unter 7 Tagen Unterschied', () => {
    expect(ageShift({ grind: 14, daysSinceRoast: 10 }, 13)).toBeNull();
    expect(ageShift({ grind: 14, daysSinceRoast: 10 }, 16)).toBeNull();
  });
  it('ältere Bohne: feiner, 1 Stufe pro 10 Tage, höchstens 2', () => {
    expect(ageShift({ grind: 14, daysSinceRoast: 8 }, 18)).toMatchObject({ steps: 1, dir: 'finer', source: 'rule' });
    expect(ageShift({ grind: 14, daysSinceRoast: 5 }, 45)).toMatchObject({ steps: 2 });
  });
  it('frischere Bohne: gröber', () => {
    expect(ageShift({ grind: 14, daysSinceRoast: 25 }, 7)).toMatchObject({ steps: -2, dir: 'coarser' });
  });
  it('ohne Röstdatum oder ohne Alter des Bezugs: nichts', () => {
    expect(ageShift({ grind: 14, daysSinceRoast: null }, 20)).toBeNull();
    expect(ageShift({ grind: 14, daysSinceRoast: 5 }, null)).toBeNull();
  });
});

describe('suggestStart mit Bohnenalter', () => {
  it('neue Packung, älter als beim besten Bezug: Mahlgrad feiner (kleinere Zahl)', () => {
    const b = bean('x', 20);
    const s = suggestStart(b, { beans: [b], shots: [shot('x', { grind: 14, daysSinceRoast: 8 })], recipe: {}, grind, at: NOW });
    expect(s.kind).toBe('own');
    expect(s.values.grind).toBe(13);
    expect(s.age).toMatchObject({ from: 14, then: 8, now: 20, source: 'rule' });
  });
  it('beachtet Mühlen, bei denen eine kleinere Zahl gröber ist', () => {
    const b = bean('x', 20);
    const s = suggestStart(b, { beans: [b], shots: [shot('x', { grind: 14, daysSinceRoast: 8 })], recipe: {}, grind, finerIsLower: false, at: NOW });
    expect(s.values.grind).toBe(15);
  });
  it('nutzt die eigene Alterungskurve der Bohne', () => {
    // gute Bezüge: Tag 5 → 16, Tag 10 → 15, Tag 15 → 14, Tag 20 → 13 (1 Stufe feiner pro 5 Tage)
    const shots = [5, 10, 15, 20].map((d, i) => shot('x', { daysSinceRoast: d, grind: 16 - i, rating: i === 0 ? 9 : 7 }));
    const b = bean('x', 25);
    const s = suggestStart(b, { beans: [b], shots, recipe: {}, grind, at: NOW });
    expect(s.shot.daysSinceRoast).toBe(5);
    expect(s.age.source).toBe('curve');
    expect(s.values.grind).toBe(13); // 16 - 4 Stufen gerechnet, begrenzt auf 3
  });
  it('bleibt in den Grenzen der Mühle', () => {
    const b = bean('x', 40);
    const s = suggestStart(b, { beans: [b], shots: [shot('x', { grind: 1, daysSinceRoast: 5 })], recipe: {}, grind, at: NOW });
    expect(s.values.grind).toBe(1);
  });
  it('Röstung ohne Datum: keine Anpassung', () => {
    const b = bean('x', null);
    const s = suggestStart(b, { beans: [b], shots: [shot('x', { grind: 14, daysSinceRoast: 5 })], recipe: {}, grind, at: NOW });
    expect(s.values.grind).toBe(14);
    expect(s.age).toBeNull();
  });
  it('ähnliche Bohne: Faustregel nach Alter', () => {
    const old = bean('old', 60, { origin: 'Brasilien', process: 'natural' });
    const neu = bean('neu', 4, { origin: 'Brasilien', process: 'natural' });
    const s = suggestStart(neu, { beans: [old, neu], shots: [shot('old', { grind: 14, daysSinceRoast: 24 })], recipe: {}, grind, at: NOW });
    expect(s.kind).toBe('similar');
    expect(s.values.grind).toBe(16);
    expect(s.age.dir).toBe('coarser');
  });
});

describe('startText mit Bohnenalter', async () => {
  const { startText } = await import('../../components/startText.js');
  const de = (await import('../../i18n/de.js')).default;
  const t = (k, v = {}) => String(de[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
  it('nennt die Anpassung in der Zeile und erklärt sie', () => {
    const b = bean('x', 20);
    const s = suggestStart(b, { beans: [b], shots: [shot('x', { grind: 14, daysSinceRoast: 8 })], recipe: {}, grind, at: NOW });
    const out = startText(t, 'de-CH', s, b.batches[0]);
    expect(out.label).toContain('1\u00a0Stufe feiner');
    expect(out.text).toContain('Stufe 13');
    expect(out.detail.length).toBeLessThanOrEqual(2);
    expect(out.detail.join(' ')).toContain('Stufe 13 statt 14');
    expect(out.detail[0]).toContain('Mahlgrad 14');
  });
});
