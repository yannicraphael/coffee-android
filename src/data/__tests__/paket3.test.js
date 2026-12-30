// Regressionstests zu Paket 3 des Funktions-Audits 2027-q1 (docs/func-audit-master.md): Navigation, Rückgängig, Sicherung.
import { describe, expect, it, vi } from 'vitest';
import { mergeRemote, pendingPushes } from '../../sync/merge.js';
import { createPendingDelete } from '../pendingDelete.js';
import { createToastQueue } from '../../components/toastQueue.js';
import { msToMidnight } from '../../components/useToday.js';
import { emptyData } from '../model.js';

const fakeTimers = () => {
  let id = 0; const list = new Map();
  return {
    setTimeout: (fn, ms) => { id += 1; list.set(id, fn); return id; },
    clearTimeout: (i) => list.delete(i),
    run: () => { const fns = [...list.values()]; list.clear(); fns.forEach((f) => f()); },
  };
};

describe('FM-27Q1-003: Sicherung einlesen mit Abgleich', () => {
  it('seither Gelöschtes bleibt gelöscht, Neues aus der Sicherung kommt dazu und wird gesendet', () => {
    const dec10 = new Date(2026, 11, 10).getTime();
    const dec20 = new Date(2026, 11, 20).getTime();
    // Nach replaceAll: Die Daten sind die der Sicherung. Dann lädt der Abgleich alles vom Server (fullPull).
    const fromBackup = { ...emptyData(), shots: [{ id: 'x', beanId: 'b', updatedAt: dec10 }, { id: 'neu', beanId: 'b', updatedAt: dec10 }] };
    const server = { shots: [{ id: 'x', deleted: true, updatedAt: dec20 }] };
    const merged = mergeRemote(fromBackup, server);
    expect(merged.shots.map((s) => s.id)).toEqual(['neu']);
    expect(pendingPushes(merged, { 'shots/x': dec20 }).map((p) => p.key).filter((k) => k.startsWith('shots/'))).toEqual(['shots/neu']);
  });
});

describe('FM-27Q1-005: kein totes «Rückgängig»', () => {
  it('vorzeitig gelöscht: die Meldung geht weg', () => {
    const timers = fakeTimers();
    const shown = [];
    const q = createToastQueue({ onShow: (x) => shown.push(x?.text ?? null), timers });
    let toastId = null;
    const pd = createPendingDelete({ commit: () => { q.dismiss(toastId); }, timers });
    pd.request('shot', 's1');
    toastId = q.show('Gelöscht', { action: { label: 'Rückgängig', onClick() {} } });
    pd.flush(); // App geht in den Hintergrund
    expect(q.current).toBeNull();
    expect(shown.at(-1)).toBeNull();
    expect(pd.undo()).toBe(false);
  });
  it('eine Meldung ohne Knopf verdrängt «Rückgängig» nicht, sie kommt danach', () => {
    const timers = fakeTimers();
    const q = createToastQueue({ onShow: () => {}, timers });
    const undo = q.show('Gelöscht', { action: { label: 'Rückgängig', onClick() {} } });
    q.show('Bezug gespeichert');
    expect(q.current.key).toBe(undo);
    q.dismiss(undo);
    expect(q.current.text).toBe('Bezug gespeichert');
  });
  it('eine neue Meldung mit Knopf ersetzt sofort', () => {
    const q = createToastQueue({ onShow: () => {}, timers: fakeTimers() });
    q.show('A', { action: { label: 'x', onClick() {} } });
    q.show('B', { action: { label: 'y', onClick() {} } });
    expect(q.current.text).toBe('B');
  });
  it('nach Ablauf geht sie weg', () => {
    const timers = fakeTimers();
    const onClick = vi.fn();
    const q = createToastQueue({ onShow: () => {}, timers });
    q.show('A', { action: { label: 'x', onClick } });
    timers.run();
    expect(q.current).toBeNull();
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('FM-27Q1-008: neuer Tag', () => {
  it('Zeit bis Mitternacht', () => {
    expect(msToMidnight(new Date(2026, 11, 30, 23, 59).getTime())).toBe(60000);
    expect(msToMidnight(new Date(2026, 11, 31, 0, 0).getTime())).toBe(86400000);
  });
});
