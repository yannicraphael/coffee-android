import { describe, expect, it } from 'vitest';
import { fullShots, quickEntry, splitDay, stockAfter } from '../quick.js';
import { costOutlook, cupsPerDay, freshShare, monthlySeries, packDuration, ratingTrend } from '../trends.js';
import { openToRate } from '../beanStats.js';
import { recentUnrated, startWanted } from '../coach.js';
import { planAfterRating } from '../plan.js';
import { compareCandidates } from '../compare.js';
import { repeatability, suggestStart } from '../profile.js';
import { stockLeft } from '../coffee.js';
import { insights } from '../insights.js';
import { emptyData, migrate } from '../model.js';
import { toShotsCsv } from '../exportImport.js';
import { makeT } from '../../i18n/i18n.jsx';

const DAY = 86400000;
const NOW = new Date(2026, 11, 20, 12).getTime();
let n = 0;
const shot = (o) => ({ id: `q${n++}`, beanId: 'a', batchId: 'a1', authorId: 'y', createdAt: NOW - DAY, dose: 18, yield: 40, time: 26, grind: 13, temperature: 0, drink: 'espresso', rating: 8, balance: 0, daysSinceRoast: 10, ...o });
const bean = { id: 'a', name: 'A', roastLevel: 5, batches: [{ id: 'a1', roastDate: '2026-12-01', price: 25, grams: 250, createdAt: 1 }] };
const quick = (o) => ({ id: `q${n++}`, createdAt: NOW, daysSinceRoast: 19, ...quickEntry({ bean, dose: 18, drink: 'espresso', authorId: 'y' }), ...o });

describe('Nur Verbrauch', () => {
  it('speichert keine erfundenen Werte und zählt für den Vorrat', () => {
    const q = quick();
    expect(q).toMatchObject({ quick: true, beanId: 'a', batchId: 'a1', dose: 18, authorId: 'y' });
    for (const k of ['grind', 'time', 'yield', 'temperature', 'rating', 'balance']) expect(q[k]).toBeUndefined();
    expect(stockLeft(bean.batches[0], [shot(), q], 18).left).toBe(214);
    expect(stockAfter(bean, [shot()], q)).toBe(214);
    expect(stockAfter({ ...bean, batches: [{ id: 'a1' }] }, [], q)).toBeNull();
  });
  it('erscheint nie unter den offenen Bewertungen', () => {
    expect(openToRate([quick()], 'y')).toEqual([]);
    expect(recentUnrated([quick()], 'y', { now: NOW })).toEqual([]);
  });
  it('ändert den Startvorschlag nicht', () => {
    const bad = shot({ rating: 4 });
    expect(startWanted([bad, quick()], { beanId: 'a', batchId: 'a1', me: 'y' })).toBe(true);
    expect(startWanted([shot(), quick()], { beanId: 'a', batchId: 'a1', me: 'y' })).toBe(false);
    // Faustregel nach Röstgrad: Mahlgrad vom letzten vollständigen Bezug.
    const s = suggestStart(bean, { beans: [bean], shots: [shot({ rating: null, grind: 12 }), quick()], recipe: { time: 25, dose: 18 }, me: 'y' });
    expect(s).toMatchObject({ kind: 'rule', values: { grind: 12 } });
  });
  it('verhindert den Vorschlag nach einer Bewertung nicht', () => {
    const rated = shot({ balance: -1 });
    const tip = { key: 'k', action: { type: 'time', dir: 1 } };
    const data = { devices: [], active: {} };
    expect(planAfterRating({ shots: [rated, quick()], shot: rated, tip, data, me: 'y', current: null, now: NOW })).toMatchObject({ beanId: 'a' });
  });
  it('zählt nicht für Wiederholbarkeit und Vergleich', () => {
    expect(repeatability([quick(), quick(), quick(), quick(), quick()])).toMatchObject({ same: [], doseN: 0 });
    expect(compareCandidates([quick()], shot()).list).toEqual([]);
  });
  it('zählt in der Bilanz als Tasse, aber nicht für die Note', () => {
    expect(insights([shot(), quick()], [bean]).totals).toMatchObject({ shots: 2, grams: 36, cost: 3.6, avgRating: 8 });
  });
  it('Verlauf: vollständige Bezüge und Verbrauch getrennt', () => {
    const d = splitDay([shot(), quick(), quick({ dose: 9.5 })]);
    expect([d.full.length, d.quick.length, d.grams]).toEqual([1, 2, 27.5]);
    expect(fullShots(undefined)).toEqual([]);
  });
  it('übersteht Migration und CSV ohne NaN', () => {
    const t = makeT('de');
    const data = migrate({ ...emptyData(t), beans: [bean], shots: [quick()] });
    expect(data.shots[0].quick).toBe(true);
    const csv = toShotsCsv(data, t, 'de-CH');
    expect(csv).toContain('Nur Verbrauch');
    expect(csv).not.toMatch(/NaN|undefined/);
  });
});

describe('Diagramme', () => {
  it('Monate lückenlos, nach Person getrennt, Kosten mit Hinweis auf fehlende Preise', () => {
    const list = [shot({ createdAt: new Date(2026, 9, 5).getTime() }), shot(), quick({ authorId: 'p' }), shot({ batchId: 'x' })];
    const m = monthlySeries(list, [bean], { now: NOW });
    expect(m.map((x) => [x.month, x.count])).toEqual([[9, 1], [10, 0], [11, 3]]);
    expect(m[2].parts.p.count).toBe(1);
    expect(m[2].cost).toBeCloseTo(3.6);
    expect(m[2].costPartial).toBe(true);
    expect(monthlySeries(list, [bean], { now: NOW, person: 'p' })).toHaveLength(1);
    expect(monthlySeries([shot({ createdAt: new Date(2024, 0, 5).getTime() })], [bean], { now: NOW })).toHaveLength(12);
  });
  it('Tassen pro Tag erst ab 7 Tagen', () => {
    expect(cupsPerDay([shot()], { now: NOW })).toBeNull();
    const list = Array.from({ length: 10 }, (_, i) => [shot({ createdAt: NOW - i * DAY }), quick({ createdAt: NOW - i * DAY, authorId: 'p' })]).flat();
    expect(cupsPerDay(list, { now: NOW })).toEqual({ days: 10, avg: 2, parts: { y: 1, p: 1 } });
  });
  it('Hochrechnung erst ab 28 Tagen', () => {
    const days = (k) => Array.from({ length: k }, (_, i) => shot({ createdAt: NOW - i * DAY }));
    expect(costOutlook(days(10), [bean], { now: NOW })).toMatchObject({ year: 18, perYear: null });
    expect(costOutlook(days(30), [bean], { now: NOW }).perYear).toBe(657);
    expect(costOutlook([shot({ batchId: 'x' })], [bean], { now: NOW })).toBeNull();
  });
  it('Notenverlauf braucht zwei Monate mit je 5 Noten', () => {
    const month = (mo, r, k = 5) => Array.from({ length: k }, (_, i) => shot({ createdAt: new Date(2026, mo, 2 + i).getTime(), rating: r }));
    expect(ratingTrend([...month(10, 6), ...month(11, 8, 4)], { now: NOW })).toEqual([]);
    const r = ratingTrend([...month(10, 6), ...month(11, 8)], { now: NOW });
    expect(r[0].points.map((p) => [p.avg, p.good])).toEqual([[6, 0], [8, 100]]);
  });
  it('Packungsdauer nur aus fertigen, mindestens halb erfassten Packungen', () => {
    const batches = ['p1', 'p2', 'p3', 'p4'].map((id, i) => ({ id, grams: 250, roastDate: `2026-0${i + 1}-01` }));
    const b = { id: 'a', batches };
    const use = (id, count, start) => Array.from({ length: count }, (_, i) => shot({ batchId: id, createdAt: new Date(2026, start, 1 + i, 9).getTime() }));
    const list = [...use('p1', 10, 0), ...use('p2', 12, 1), ...use('p3', 2, 2), ...use('p4', 14, 3)];
    expect(packDuration(list, [b])).toEqual({ grams: 250, n: 2, days: 11 });
    expect(packDuration(use('p1', 10, 0), [b])).toBeNull();
  });
  it('Frische-Anteile, ohne Röstdatum nicht gezählt', () => {
    const list = [2, 10, 10, 10, 40, null].map((d) => shot({ daysSinceRoast: d }));
    expect(freshShare(list, [bean])).toEqual({ n: 5, early: 1, sweet: 3, late: 1 });
  });
});
