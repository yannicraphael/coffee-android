// Regressionstests zu Paket 2 des Funktions-Audits 2027-q1 (docs/func-audit-master.md): gleiche Zahl auf jedem Bildschirm.
import { describe, expect, it } from 'vitest';
import { stockLow } from '../extras.js';
import { beanRating } from '../beanStats.js';
import { costPerShot, flowStatus, shotCost, yieldWindow } from '../coffee.js';
import { reorder, steadiness } from '../analysis.js';
import { costOutlook, cupsPerDay } from '../trends.js';
import { percentShares } from '../format.js';
import { daysBetween } from '../days.js';
import { emptyData, migrate } from '../model.js';
import { toShotsCsv } from '../exportImport.js';
import { makeT } from '../../i18n/i18n.jsx';

const DAY = 86400000;
const recipe = { dose: 18, yieldMin: 36, yieldMax: 45, time: 25, timeTolerance: 4 };
let n = 0;
const shot = (o) => ({ id: `p${n++}`, beanId: 'a', batchId: 'a1', authorId: 'y', createdAt: 1, dose: 18, yield: 40, time: 26, grind: 13, temperature: 0, drink: 'espresso', ...o });

describe('FM-27Q1-011: leer und bald leer', () => {
  const bean = (grams) => ({ id: 'a', batches: [{ id: 'a1', roastDate: '2026-12-01', grams }] });
  it('10 g Rest bei 18 g Dosis: bald leer, nicht leer', () => {
    expect(stockLow(bean(28), [shot()], 18)).toMatchObject({ left: 10, shots: 0, level: 'soon' });
  });
  it('0 g: leer', () => {
    expect(stockLow(bean(18), [shot()], 18)).toMatchObject({ left: 0, level: 'empty' });
    expect(stockLow(bean(10), [shot()], 18)).toMatchObject({ left: 0, level: 'empty' });
  });
  it('ein paar Bezüge übrig: knapp', () => {
    expect(stockLow(bean(72), [shot()], 18)).toMatchObject({ shots: 3, level: 'low' });
  });
});

describe('FM-27Q1-012: Note einer Bohne', () => {
  it('11 Noten mit Summe 27 ergeben überall dasselbe Wort', () => {
    const shots = [...Array(6)].map(() => shot({ rating: 2 })).concat([...Array(5)].map(() => shot({ rating: 3 })));
    expect(shots.reduce((a, s) => a + s.rating, 0)).toBe(27);
    expect(beanRating(shots, 'a')).toBe(2); // 2,4545 → 2, nicht über 2,5 → 3
  });
  it('ohne Note: nichts', () => expect(beanRating([shot()], 'a')).toBeNull());
});

describe('FM-27Q1-013: Kosten pro Bezug', () => {
  const bean = { id: 'a', batches: [{ id: 'a2', price: 20, grams: 250 }, { id: 'a1', price: 14.5, grams: 250 }] };
  it('20 g Dosis bei CHF 14.50 für 250 g: 1.16, Packung des Bezugs', () => {
    expect(shotCost(shot({ dose: 20 }), bean)).toBeCloseTo(1.16, 2);
    expect(costPerShot(bean.batches[1], 18)).toBeCloseTo(1.044, 3);
  });
  it('Bezug ohne Packung zählt mit der aktuellen, unbekannte Packung mit nichts', () => {
    expect(shotCost(shot({ batchId: null }), bean)).toBeCloseTo(1.44, 2);
    expect(shotCost(shot({ batchId: 'weg' }), bean)).toBeNull();
  });
});

describe('FM-27Q1-014: Band im Diagramm «Wie konstant»', () => {
  it('20 g Dosis: Band 40 bis 50 g wie auf dem Bezug', () => {
    const shots = [44, 46, 48].map((y, i) => shot({ dose: 20, yield: y, createdAt: i + 1 }));
    const st = steadiness(shots, { beanId: 'a' });
    expect(st).toMatchObject({ dose: 20, drink: 'espresso' });
    expect(yieldWindow(st.drink, st.dose, recipe)).toMatchObject({ min: 40, max: 50 });
    expect(flowStatus(20, 48, recipe)).toBe('ok');
  });
});

describe('FM-27Q1-025: Kalendertage für «Wann nachbestellen»', () => {
  it('23.12. 20:00 bis 29.12. 08:00 sind 7 Tage, wie bei «Tassen pro Tag»', () => {
    const first = new Date(2026, 11, 23, 20).getTime();
    const now = new Date(2026, 11, 29, 8).getTime();
    expect(daysBetween(first, now) + 1).toBe(7);
    const bean = { id: 'a', batches: [{ id: 'a1', roastDate: '2026-12-20', grams: 500 }] };
    const list = [0, 1, 2, 3, 4, 5].map((d) => shot({ createdAt: first + d * DAY }));
    expect(cupsPerDay(list, { now })).not.toBeNull();
    expect(reorder(list, [bean], { now })).not.toBeNull();
  });
});

describe('FM-27Q1-026: keine Hochrechnung ohne Kosten', () => {
  it('90 Tage ohne Preis: aufs Jahr nichts, statt CHF 0', () => {
    const now = new Date(2026, 11, 30, 12).getTime();
    const beans = [{ id: 'a', batches: [{ id: 'a1', price: 20, grams: 250 }] }, { id: 'b', batches: [{ id: 'b1' }] }];
    const list = [shot({ createdAt: now - 200 * DAY }), ...[1, 10, 30, 60].map((d) => shot({ beanId: 'b', batchId: 'b1', createdAt: now - d * DAY }))];
    const out = costOutlook(list, beans, { now });
    expect(out.perYear).toBeNull();
  });
});

describe('FM-27Q1-028: Prozente', () => {
  it.each([[[2, 2, 3]], [[1, 1, 1]], [[1, 2, 3, 4, 5, 6]], [[0, 5]]])('%j ergibt 100', (counts) => {
    expect(percentShares(counts).reduce((a, x) => a + x, 0)).toBe(100);
  });
  it('(2, 2, 3) → 29, 28, 43', () => expect(percentShares([2, 2, 3])).toEqual([29, 28, 43]));
  it('nichts gezählt: alles 0', () => expect(percentShares([0, 0])).toEqual([0, 0]));
});

describe('FM-27Q1-031: Rand des Ertragsfensters', () => {
  it('Ristretto 30,6 g bei 18 g (genau 1,7 ×) ist ok, Anzeige bleibt 30,5', () => {
    expect(flowStatus(18, 30.6, recipe, 'ristretto')).toBe('ok');
    expect(flowStatus(18, 30.7, recipe, 'ristretto')).toBe('high');
    expect(yieldWindow('ristretto', 18, recipe).max).toBe(30.5);
  });
});

describe('FM-27Q1-029 / 056: CSV', () => {
  it('Verhältnis mit Komma, Spalte «Sauer und bitter zugleich», Skala der Bewertung', () => {
    const t = makeT('de');
    const bean = { id: 'a', name: 'A', batches: [{ id: 'a1', roastDate: '2026-12-01' }] };
    const data = migrate({ ...emptyData(t), beans: [bean], shots: [shot({ yield: 40, rating: 2, balance: 0, channel: true, createdAt: Date.now() })] });
    const [head, row] = toShotsCsv(data, t, 'de-CH').replace('\ufeff', '').split('\r\n').map((l) => l.split(';'));
    const col = (name) => row[head.indexOf(name)];
    expect(col('Verhältnis 1:x')).toBe('2,2');
    expect(col('Sauer und bitter zugleich')).toBe('ja');
    expect(head).toContain('Bewertung (1 bis 5)');
    expect(row.join(';')).not.toMatch(/1:2\.2/);
  });
});
