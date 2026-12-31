// Regressionstests zu Paket 6 (Bohnen und Auswertung, docs/func-audit-master.md).
import { describe, expect, it } from 'vitest';
import { beanLabels, filterShots, topShots } from '../beanStats.js';
import { roundTemp } from '../analysis.js';
import { formatMoney } from '../format.js';
import { monthlySeries } from '../trends.js';

describe('FM-27Q1-035: «Beste Bezüge» unter «Ich» = selbst getrunken', () => {
  it('ein Kaffee, den Yannic für Paloma gemacht hat, zählt bei Yannic nicht', () => {
    const shots = [
      { id: 'mine', beanId: 'b', authorId: 'p_yz', rating: 4, createdAt: 1 },
      { id: 'forPg', beanId: 'b', authorId: 'p_yz', drinker: 'p_pg', rating: 5, createdAt: 2 },
    ];
    expect(topShots(filterShots(shots, { person: 'p_yz', role: 'drink' })).map((s) => s.id)).toEqual(['mine']);
  });
});

describe('FM-27Q1-072: gleichnamige Bohnen', () => {
  it('Rösterei kommt dazu, sonst das Röstdatum', () => {
    const beans = [
      { id: 'a', name: 'Kenia', roaster: 'Mame', batches: [{ id: 'x', roastDate: '2026-12-01' }] },
      { id: 'b', name: 'kenia ', roaster: 'Stoll', batches: [] },
      { id: 'c', name: 'Brasil', roaster: '' },
    ];
    const l = beanLabels(beans);
    expect(l.get('a')).toBe('Kenia · Mame');
    expect(l.get('b')).toBe('kenia  · Stoll');
    expect(l.get('c')).toBe('Brasil');
    const same = beanLabels([
      { id: 'a', name: 'Kenia', batches: [{ id: 'x', roastDate: '2026-12-01' }] },
      { id: 'b', name: 'Kenia', batches: [{ id: 'y', roastDate: '2026-11-03' }] },
    ]);
    expect(same.get('a')).toBe('Kenia · 01.12.26');
    expect(same.get('b')).toBe('Kenia · 03.11.26');
  });
});

describe('FM-27Q1-065: halbe Temperaturen', () => {
  it('runden zum Standard 0 hin, in beide Richtungen gleich', () => {
    expect(roundTemp(-1.5)).toBe(-1);
    expect(roundTemp(1.5)).toBe(1);
    expect(roundTemp(-0.5)).toBe(0);
    expect(Object.is(roundTemp(-0.5), -0)).toBe(false);
    expect(roundTemp(1.6)).toBe(2);
    expect(roundTemp(-2.4)).toBe(-2);
  });
});

describe('FM-27Q1-059: Geld überall gleich geschrieben', () => {
  it('mit Währung, zwei Stellen oder gerundet', () => {
    expect(formatMoney(0.5, 'CHF')).toMatch(/^CHF.0\.50$/);
    expect(formatMoney(419.6, 'EUR', 0)).toMatch(/^EUR.420$/);
  });
});

describe('FM-27Q1-024: Monate nur einmal gezählt', () => {
  it('ein Bezug mit Uhr-Vorsprung fehlt nirgends doppelt, meistgenutzte Bohne kommt aus derselben Zählung', () => {
    const now = new Date(2026, 11, 20, 8, 0).getTime();
    const beans = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }];
    const shots = [
      { id: '1', beanId: 'a', createdAt: now - 3600000, dose: 18 },
      { id: '2', beanId: 'b', createdAt: now - 7200000, dose: 18 },
      { id: '3', beanId: 'b', createdAt: now - 9000000, dose: 18 },
      { id: '4', beanId: 'a', createdAt: now + 120000, dose: 18 }, // anderes Handy, Uhr 2 Minuten vor
    ];
    const [m] = monthlySeries(shots, beans, { now });
    expect(m.count).toBe(3);
    expect(m.topBean.id).toBe('b');
    expect(m.topBeanCount).toBe(2);
  });
});
