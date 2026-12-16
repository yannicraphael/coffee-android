import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createPendingDelete, hidePending, UNDO_MS } from '../pendingDelete.js';

const data = {
  beans: [{ id: 'b1' }, { id: 'b2' }],
  shots: [{ id: 's1', beanId: 'b1' }, { id: 's2', beanId: 'b1' }, { id: 's3', beanId: 'b2' }],
  lastBeanId: 'b1',
};

describe('hidePending', () => {
  it('lässt Daten ohne Vormerkung unverändert', () => {
    expect(hidePending(data, null)).toBe(data);
  });
  it('blendet einen Bezug aus', () => {
    expect(hidePending(data, { kind: 'shot', id: 's2' }).shots.map((s) => s.id)).toEqual(['s1', 's3']);
  });
  it('blendet eine Bohne samt Bezügen aus', () => {
    const v = hidePending(data, { kind: 'bean', id: 'b1' });
    expect(v.beans.map((b) => b.id)).toEqual(['b2']);
    expect(v.shots.map((s) => s.id)).toEqual(['s3']);
    expect(v.lastBeanId).toBe(null);
  });
  it('verändert die echten Daten nicht', () => {
    hidePending(data, { kind: 'bean', id: 'b1' });
    expect(data.shots).toHaveLength(3);
  });
});

describe('createPendingDelete', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('löscht erst nach Ablauf', () => {
    const commit = vi.fn();
    const pd = createPendingDelete({ commit });
    pd.request('shot', 's1');
    vi.advanceTimersByTime(UNDO_MS - 1);
    expect(commit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(commit).toHaveBeenCalledWith(expect.objectContaining({ kind: 'shot', id: 's1' }));
    expect(pd.pending).toBe(null);
  });

  it('Rückgängig innert 5 s: es wird nie gelöscht', () => {
    const commit = vi.fn();
    const onChange = vi.fn();
    const pd = createPendingDelete({ commit, onChange });
    pd.request('bean', 'b1');
    vi.advanceTimersByTime(4000);
    expect(pd.undo()).toBe(true);
    vi.advanceTimersByTime(10000);
    expect(commit).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('nächstes Löschen führt das vorherige sofort aus', () => {
    const commit = vi.fn();
    const pd = createPendingDelete({ commit });
    pd.request('shot', 's1');
    pd.request('shot', 's2');
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit.mock.calls[0][0].id).toBe('s1');
    expect(pd.pending.id).toBe('s2');
    vi.advanceTimersByTime(UNDO_MS);
    expect(commit).toHaveBeenCalledTimes(2);
  });

  it('flush (App im Hintergrund) löscht sofort und nur einmal', () => {
    const commit = vi.fn();
    const pd = createPendingDelete({ commit });
    pd.request('shot', 's1');
    pd.flush();
    vi.advanceTimersByTime(UNDO_MS);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(pd.undo()).toBe(false);
  });
});
