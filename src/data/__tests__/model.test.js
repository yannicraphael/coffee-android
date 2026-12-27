import { describe, expect, it } from 'vitest';
import { SCHEMA_VERSION, demoData, emptyData, migrate, validateImport } from '../model.js';
import { parseBackupJson, toBackupJson } from '../exportImport.js';

const t = (k) => k;

describe('migrate', () => {
  it('hebt Version 1 mit Röstdatum an der Bohne auf Röstungen und Autor', () => {
    const old = {
      beans: [{ id: 'b1', name: 'Milano', roastDate: '2026-10-01', createdAt: 5 }],
      shots: [{ id: 's1', beanId: 'b1', drink: 'Flat White', rating: 7 }],
    };
    const d = migrate(old);
    expect(d.schemaVersion).toBe(SCHEMA_VERSION);
    expect(d.beans[0].batches).toHaveLength(1);
    expect(d.beans[0].roastDate).toBeUndefined();
    expect(d.shots[0].drink).toBe('flatwhite');
    expect(d.shots[0].batchId).toBe(d.beans[0].batches[0].id);
    expect(d.shots[0].authorId).toBe(d.people[0].id);
  });
  it('lässt unbekannte Felder und neue Felder unberührt', () => {
    const d = migrate({ beans: [], shots: [{ id: 's', beanId: 'x', balance: -1, wdt: true, authorId: 'p_pg' }] });
    expect(d.shots[0]).toMatchObject({ balance: -1, wdt: true, authorId: 'p_pg' });
  });
  it('setzt Standardwerte für fehlende Teile', () => {
    const d = migrate({});
    expect(d.devices.length).toBeGreaterThan(0);
    expect(d.recipe.dose).toBe(18);
    expect(d.currency).toBe('CHF');
  });
  it('gibt bei Müll eine leere Datenbasis zurück', () => {
    expect(migrate(null).beans).toEqual([]);
  });
});

describe('Schema 7: Röstdatum «unbekannt»', () => {
  // Ein vollständiger Datenstand aus Schema 6, wie er heute auf den Handys liegt.
  const schema6 = () => {
    const demo = demoData(t, new Date(2026, 11, 16));
    return {
      ...emptyData(t),
      schemaVersion: 6,
      beans: demo.beans.map((b, i) => ({ ...b, demo: false, roastLevel: 3, origin: 'Brasilien', process: 'natural', recipe: i ? { grind: 13, temperature: 2, time: 27, dose: 18, yield: 43, savedAt: 7 } : undefined, batches: b.batches.map((x) => ({ ...x, price: 18.5, grams: 250 })) })),
      shots: demo.shots.map((s) => ({ ...s, demo: false, dosing: 'single', wdt: true, leveler: false, ratedAt: 9, extraFeld: 'bleibt' })),
      recipe: { dose: 18.5, yieldMin: 37, yieldMax: 46, time: 26, timeTolerance: 3 },
      currency: 'EUR',
      lastBeanId: 'demo_bean_b',
      tombstones: { beans: { alt: 5 }, shots: { weg: 6 }, devices: {} },
      metaUpdatedAt: 1234,
      unbekannt: { x: 1 },
    };
  };

  it('Daten aus Schema 6 bleiben vollständig und unverändert', () => {
    const before = schema6();
    const after = migrate(JSON.parse(JSON.stringify(before)));
    expect(SCHEMA_VERSION).toBe(8);
    expect(after.schemaVersion).toBe(8);
    const { schemaVersion: _a, ...restAfter } = after;
    const { schemaVersion: _b, ...restBefore } = JSON.parse(JSON.stringify(before));
    expect(restAfter).toEqual(restBefore);
  });

  it('ist wiederholbar (zweimal migrieren ändert nichts mehr)', () => {
    const once = migrate(schema6());
    expect(migrate(JSON.parse(JSON.stringify(once)))).toEqual(once);
  });

  it('macht leere Röstdaten zu «unbekannt» und entfernt deren Tage seit Röstung', () => {
    const d = migrate({
      schemaVersion: 6,
      beans: [{ id: 'b', name: 'Geschenk', batches: [{ id: 'x', roastDate: '', createdAt: 1 }] }],
      shots: [{ id: 's', beanId: 'b', batchId: 'x', daysSinceRoast: 12, grind: 14, rating: 8 }],
    });
    expect(d.beans[0].batches[0].roastDate).toBeNull();
    expect(d.shots[0].daysSinceRoast).toBeNull();
    expect(d.shots[0]).toMatchObject({ grind: 14, rating: 4, batchId: 'x' });
  });

  it('gibt einer Bohne ohne Röstung eine Röstung mit unbekanntem Datum', () => {
    const d = migrate({ beans: [{ id: 'b1', name: 'Alt', createdAt: 3 }], shots: [{ id: 's1', beanId: 'b1' }] });
    expect(d.beans[0].batches).toEqual([{ id: 'batch_b1', roastDate: null, createdAt: 3 }]);
    expect(d.shots[0].batchId).toBe('batch_b1');
  });
});

describe('Beispieldaten', () => {
  it('enthalten bewertete und einen unbewerteten Bezug', () => {
    const { shots } = demoData(t);
    expect(shots.some((s) => s.rating == null)).toBe(true);
    expect(shots.filter((s) => s.rating).length).toBeGreaterThan(5);
  });
});

describe('Backup', () => {
  it('JSON-Export lässt sich wieder einlesen', () => {
    const data = { ...emptyData(t), shots: demoData(t).shots, beans: demoData(t).beans };
    const parsed = parseBackupJson(toBackupJson(data));
    expect(parsed.error).toBeUndefined();
    expect(parsed.data.shots).toHaveLength(data.shots.length);
  });
  it('lehnt falsche Dateien ab', () => {
    expect(parseBackupJson('kein json').error).toBe('err.notJson');
    expect(validateImport({ app: 'anders' })).toBe('err.notBarista');
    expect(validateImport({ app: 'barista', data: {} })).toBe('err.missing');
  });
});

describe('Schema 8: Note in fünf Wörtern', () => {
  it('rechnet alte Noten 1 bis 10 um und lässt neue unverändert', () => {
    const d = migrate({ shots: [
      { id: 'a', rating: 3 }, { id: 'b', rating: 5 }, { id: 'c', rating: 7 }, { id: 'd', rating: 9 }, { id: 'e', rating: 10 },
      { id: 'f', rating: 2, rs: 5 }, { id: 'g', rating: null },
    ] });
    expect(d.shots.map((s) => s.rating)).toEqual([1, 2, 3, 4, 5, 2, null]);
    expect(d.shots.slice(0, 5).every((s) => s.rs === 5)).toBe(true);
    expect(migrate(d).shots.map((s) => s.rating)).toEqual([1, 2, 3, 4, 5, 2, null]); // zweimal laden ändert nichts
  });
});
