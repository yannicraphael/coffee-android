import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AWAKE_MS, createAwake } from '../awake.js';

describe('Bildschirm anlassen mit Zeitlimit', () => {
  let calls;
  let awake;
  beforeEach(() => {
    vi.useFakeTimers();
    calls = [];
    awake = createAwake((on) => calls.push(on));
  });
  afterEach(() => vi.useRealTimers());

  it('gibt den Bildschirm 3 Minuten nach der letzten Berührung frei', () => {
    awake.touch();
    vi.advanceTimersByTime(AWAKE_MS - 1);
    expect(calls).toEqual([true]);
    vi.advanceTimersByTime(1);
    expect(calls).toEqual([true, false]);
  });

  it('jede Berührung startet die 3 Minuten neu, ohne Android erneut aufzurufen', () => {
    awake.touch();
    vi.advanceTimersByTime(AWAKE_MS - 1000);
    awake.touch();
    vi.advanceTimersByTime(AWAKE_MS - 1000);
    expect(calls).toEqual([true]);
    vi.advanceTimersByTime(1000);
    expect(calls).toEqual([true, false]);
  });

  it('eine Berührung nach dem Ablauf hält den Bildschirm wieder an', () => {
    awake.touch();
    vi.advanceTimersByTime(AWAKE_MS);
    awake.touch();
    expect(calls).toEqual([true, false, true]);
  });

  it('beim Verlassen des Tabs sofort freigeben, danach passiert nichts mehr', () => {
    awake.touch();
    awake.release();
    vi.advanceTimersByTime(AWAKE_MS * 2);
    expect(calls).toEqual([true, false]);
  });
});
