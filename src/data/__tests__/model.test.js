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
