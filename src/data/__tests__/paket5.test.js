// Regressionstests zu Paket 5 (offene Punkte nach dem Funktions-Audit 2027-q1, docs/func-audit-master.md).
import { describe, expect, it } from 'vitest';
import { clockText, inFuture, withClock, withDay } from '../shotTime.js';
import { backupPrefs, parseBackupJson, toBackupJson } from '../exportImport.js';
import { makeSnapshot, snapshotData } from '../extras.js';
import { emptyData } from '../model.js';
import { yieldWindow } from '../coffee.js';

const own = () => ({
  ...emptyData(),
  beans: [{ id: 'b1', name: 'Eigene', batches: [{ id: 'k1', roastDate: '2026-12-01' }] }],
  shots: [{ id: 's1', beanId: 'b1', batchId: 'k1', createdAt: 1, dose: 18, yield: 40 }],
});

describe('FM-27Q1-062: Zeitpunkt eines Bezugs ändern', () => {
  const ts = new Date(2026, 11, 30, 8, 15, 42).getTime();
  it('Datum ändern lässt die Uhrzeit stehen', () => {
    const d = new Date(withDay(ts, '2026-12-28'));
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 11, 28, 8, 15]);
  });
  it('Uhrzeit ändern lässt den Tag stehen', () => {
    const d = new Date(withClock(ts, '19:05'));
    expect([d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()]).toEqual([30, 19, 5, 0]);
    expect(clockText(withClock(ts, '07:03'))).toBe('07:03');
  });
  it('ungültige Eingaben ändern nichts', () => {
    expect(withDay(ts, '')).toBe(ts);
    expect(withClock(ts, '25:00')).toBe(ts);
    expect(withClock(ts, '')).toBe(ts);
  });
  it('Zukunft erst ab einer Minute', () => {
    expect(inFuture(1000 + 30000, 1000)).toBe(false);
    expect(inFuture(1000 + 120000, 1000)).toBe(true);
  });
});

describe('FM-27Q1-057: Handy-Einstellungen in der Sicherung', () => {
  const prefs = { lang: 'en', theme: 'dark', haptics: false, me: 'p_pg', next: { beanId: 'b1' }, lastBackupAt: 5 };
  it('nur Sprache, Hell/Dunkel, Vibration und Person kommen mit', () => {
    expect(backupPrefs(prefs)).toEqual({ lang: 'en', theme: 'dark', haptics: false, me: 'p_pg' });
  });
  it('kommen beim Einlesen zurück', () => {
    const res = parseBackupJson(toBackupJson(own(), prefs));
    expect(res.prefs).toEqual({ lang: 'en', theme: 'dark', haptics: false, me: 'p_pg' });
  });
  it('alte Datei ohne Einstellungen: prefs null, Daten wie vorher', () => {
    const res = parseBackupJson(toBackupJson(own()));
    expect(res.prefs).toBeNull();
    expect(res.data.beans).toHaveLength(1);
  });
  it('ungültige Werte und unbekannte Person fallen weg', () => {
    const text = JSON.stringify({ app: 'barista', schemaVersion: 8, data: own(), prefs: { lang: 'fr', theme: 'dark', me: 'p_xx' } });
    expect(parseBackupJson(text).prefs).toEqual({ theme: 'dark' });
  });
});

describe('FM-27Q1-034: Sicherung im Handy behält Rezept, Währung, Geräte, Löschmarker', () => {
  it('kommt nach «Mit Sicherung weitermachen» zurück', () => {
    const d = { ...own(), currency: 'EUR', recipe: { ...emptyData().recipe, dose: 20 }, active: { grinder: 'g2', machine: 'dev_bt', basket: 'dev_nc' },
      tombstones: { beans: { x: 5 }, shots: {}, devices: {} } };
    const back = snapshotData(makeSnapshot(d, 1));
    expect(back.currency).toBe('EUR');
    expect(back.recipe.dose).toBe(20);
    expect(back.active.grinder).toBe('g2');
    expect(back.tombstones.beans).toEqual({ x: 5 });
  });
  it('ältere Sicherung ohne diese Felder bekommt den Standard', () => {
    const back = snapshotData({ at: 1, beans: own().beans, shots: own().shots, devices: emptyData().devices });
    expect(back.currency).toBe('CHF');
    expect(back.recipe).toEqual(emptyData().recipe);
  });
});

describe('FM-27Q1-068: Ertragsfenster ohne Rezept', () => {
  it('stürzt nicht ab und nimmt 1:2 bis 1:2,5', () => {
    expect(yieldWindow('espresso', 18, null)).toMatchObject({ min: 36, max: 45 });
    expect(yieldWindow('ristretto', 18)).toMatchObject({ min: 18, max: 30.5 });
  });
});
