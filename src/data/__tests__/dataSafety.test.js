import { describe, expect, it } from 'vitest';
import { createStorage } from '../../storage/storage.js';
import { SCHEMA_VERSION, demoData, emptyData } from '../model.js';
import { FILE_BACKUP_EVERY, backupFilesNext, fileBackupDue, parseBackupJson, rawBackup, toBackupJson } from '../exportImport.js';
import { makeSnapshot, usableSnapshot } from '../extras.js';
import { backupDue } from '../coach.js';

const memory = (start = {}) => {
  const map = { ...start };
  return { map, persistent: true, async getItem(k) { return map[k] ?? null; }, async setItem(k, v) { map[k] = v; return true; } };
};
const own = () => {
  const d = demoData((k) => k);
  const strip = ({ demo, ...e }) => e;
  return { ...emptyData(), beans: d.beans.map(strip), shots: d.shots.map(strip) };
};

describe('Laden scheitert (R1)', () => {
  it.each([
    ['kein JSON', '{"beans":[', 'broken'],
    ['defekter Eintrag', JSON.stringify({ ...own(), shots: [null] }), 'broken'],
    ['kein Objekt', 'null', 'broken'],
    ['neuere App-Version', JSON.stringify({ ...own(), schemaVersion: SCHEMA_VERSION + 1 }), 'newer'],
  ])('%s: meldet den Fehler, liefert keine leeren Daten und ändert nichts', async (_, raw, error) => {
    const a = memory({ 'barista.data': raw });
    const res = await createStorage(a).load();
    expect(res).toMatchObject({ data: null, error });
    expect(a.map).toEqual({ 'barista.data': raw });
  });
  it('Speicher nicht lesbar', async () => {
    const a = { async getItem() { throw new Error('x'); } };
    expect(await createStorage(a).load()).toMatchObject({ data: null, error: 'read' });
  });
  it('leerer Speicher ist kein Fehler', async () => {
    expect((await createStorage(memory()).load()).error).toBeUndefined();
  });
  it('hebt den beschädigten Stand vor dem Neuanfang auf', async () => {
    const a = memory({ 'barista.data': 'kaputt' });
    expect(await createStorage(a).keepBroken()).toBe(true);
    expect(a.map['barista.data.broken']).toBe('kaputt');
  });
  it('nimmt die neueste Sicherung, die sich laden lässt', () => {
    const good = makeSnapshot(own(), 1);
    expect(usableSnapshot([{ ...good, at: 2, shots: [null] }, good])).toBe(good);
    expect(usableSnapshot([])).toBeNull();
  });
});

describe('Sicherung', () => {
  it('Export und Import ergeben dieselben Daten', () => {
    const d = own();
    expect(parseBackupJson(toBackupJson(d)).data).toEqual(d);
  });
  it('lehnt neuere und beschädigte Dateien ab', () => {
    expect(parseBackupJson(toBackupJson({ ...own(), schemaVersion: SCHEMA_VERSION + 1 })).error).toBe('err.newer');
    expect(parseBackupJson(toBackupJson({ ...own(), shots: [null] })).error).toBe('err.broken');
  });
  it('sichert auch unlesbaren Text unverändert', () => {
    expect(rawBackup('{"beans":[')).toBe('{"beans":[');
  });
  it('Datei in Dokumente: wöchentlich, nur mit eigenen Daten', () => {
    const now = 1e12;
    expect(fileBackupDue({}, emptyData(), now)).toBe(false);
    expect(fileBackupDue({}, { ...emptyData(), ...demoData((k) => k) }, now)).toBe(false);
    expect(fileBackupDue({}, own(), now)).toBe(true);
    expect(fileBackupDue({ fileBackup: { at: now - FILE_BACKUP_EVERY + 1 } }, own(), now)).toBe(false);
  });
  it('behält die letzten 4 Dateien', () => {
    const r = backupFilesNext({ names: ['d', 'c', 'b', 'a'] }, new Date(2026, 11, 23, 9, 5, 7));
    expect(r).toEqual({ name: 'barista-2026-12-23-090507.json', names: ['barista-2026-12-23-090507.json', 'd', 'c', 'b'], remove: ['a'] });
  });
  it('die automatische Datei ersetzt die Erinnerung nur mit Sync', () => {
    const now = 1e12;
    const prefs = { fileBackup: { at: now - 1000 } };
    expect(backupDue(prefs, 20, { now, synced: true })).toBe(false);
    expect(backupDue(prefs, 20, { now, synced: false })).toBe(true);
  });
});
