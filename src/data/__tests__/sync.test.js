import { describe, expect, it } from 'vitest';
import { emptyData } from '../model.js';
import { clean, KINDS, mergeRemote, pendingPushes, stamp, trackChanges } from '../../sync/merge.js';
import { canPush, DAY, freshSync, noteRemote, normalizeSync, watchSince } from '../../sync/syncState.js';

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
    expect(out.shots.find((s) => s.id === 's1').rating).toBe(4); // alte Note 8 von 10 = «Sehr gut» (Schema 8)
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

// Nachbau des Servers: Abfrage wie in firebase.js (updatedAt > since).
const server = {
  beans: [{ id: 'b1', name: 'Alt', createdAt: 1, updatedAt: 1000 }, { id: 'b2', name: 'Neu', createdAt: 1, updatedAt: 9.5 * DAY }],
  shots: [shot('s1', 2000), shot('s2', 5 * DAY), { id: 's3', deleted: true, updatedAt: 6 * DAY }],
  devices: [],
};
const query = (kind, since) => server[kind].filter((d) => (d.updatedAt || 0) > since);
// Ein Abgleich-Durchgang wie in useSync: lesen, merken, einspielen.
function pull(data, sync) {
  let out = data;
  for (const kind of KINDS) {
    const docs = query(kind, watchSince(sync, kind));
    noteRemote(sync, kind, docs);
    out = mergeRemote(out, { [kind]: docs });
  }
  return out;
}

describe('Sync nach «Alles löschen» und Backup (Brief Schritt 3)', () => {
  const oldSync = () => ({ pushed: {}, seen: { beans: 10 * DAY, shots: 10 * DAY, devices: 0 }, fullPull: false });

  it('ohne Neuanfang kämen nur die Änderungen der letzten 24 h zurück (der alte Fehler)', () => {
    const back = pull(base(), oldSync());
    expect(back.beans).toHaveLength(1); // b2 ist der einzige Eintrag im 24-h-Fenster
    expect(back.shots).toHaveLength(0);
  });

  it('nach Reset werden alle Server-Dokumente geladen', () => {
    const sync = freshSync();
    expect(KINDS.every((k) => watchSince(sync, k) === 0)).toBe(true);
    const back = pull(base(), sync);
    expect(back.beans.map((b) => b.id).sort()).toEqual(['b1', 'b2']);
    expect(back.shots.map((s) => s.id).sort()).toEqual(['s1', 's2']);
    expect(back.tombstones.shots.s3).toBe(6 * DAY); // Gelöschtes bleibt gelöscht
    expect(pendingPushes({ ...back, devices: [] }, sync.pushed)).toEqual([]); // nichts zurückzuschicken
  });

  it('ein älteres Backup überschreibt Neueres auf dem Server nicht, Fehlendes wird gesendet', () => {
    const backup = { ...base(), devices: [], beans: [{ id: 'b2', name: 'Alt aus Backup', createdAt: 1, updatedAt: 2 * DAY }],
      shots: [shot('s2', 4 * DAY, { rating: 1 }), shot('s3', 3 * DAY), shot('s9', 7 * DAY)] };
    const sync = freshSync();
    const merged = pull(backup, sync);
    expect(merged.beans.find((b) => b.id === 'b2').name).toBe('Neu');
    expect(merged.shots.find((s) => s.id === 's2').rating).toBe(2); // alte Note 5 von 10 = «Geht so»
    expect(merged.shots.some((s) => s.id === 's3')).toBe(false); // auf dem Server später gelöscht
    expect(pendingPushes(merged, sync.pushed).map((p) => p.key)).toEqual(['shots/s9']);
  });

  it('sendet nach einem Neuanfang erst, wenn alles geladen ist', () => {
    const kinds = [...KINDS, 'meta'];
    expect(canPush(freshSync(), new Set(['beans', 'shots']), kinds)).toBe(false);
    expect(canPush(freshSync(), new Set(kinds), kinds)).toBe(true);
    expect(canPush(oldSync(), new Set(), kinds)).toBe(true);
  });

  it('alter gespeicherter Stand läuft unverändert weiter, fehlender Stand lädt alles', () => {
    expect(normalizeSync({ pushed: { a: 1 }, seen: { beans: 5 } })).toEqual({ pushed: { a: 1 }, seen: { beans: 5 }, fullPull: false });
    expect(normalizeSync(null)).toEqual(freshSync());
  });
});
