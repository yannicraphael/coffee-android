import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createPress } from '../press.js';

describe('Plus/Minus: Tippen, Halten, Scrollen', () => {
  let steps;
  let p;
  beforeEach(() => {
    vi.useFakeTimers();
    steps = 0;
    p = createPress(() => { steps += 1; });
  });
  afterEach(() => vi.useRealTimers());

  it('Aufsetzen allein zählt nicht, erst Loslassen zählt einmal', () => {
    p.down(100, 100);
    expect(steps).toBe(0);
    p.up();
    expect(steps).toBe(1);
  });

  it('kleines Zittern (unter 10 px) zählt trotzdem als Tipp', () => {
    p.down(100, 100);
    p.move(104, 106);
    p.up();
    expect(steps).toBe(1);
  });

  it('Scrollen ab der Taste zählt nie (Bewegung über 10 px)', () => {
    p.down(100, 100);
    p.move(100, 130);
    p.up();
    vi.advanceTimersByTime(2000);
    expect(steps).toBe(0);
  });

  it('Scrollen, das der Browser übernimmt (pointercancel), zählt nie', () => {
    p.down(100, 100);
    p.cancel();
    p.up();
    vi.advanceTimersByTime(2000);
    expect(steps).toBe(0);
  });

  it('Halten ohne Bewegung zählt nach 420 ms schnell weiter, Loslassen zählt nicht extra', () => {
    p.down(100, 100);
    vi.advanceTimersByTime(419);
    expect(steps).toBe(0);
    vi.advanceTimersByTime(1);
    expect(steps).toBe(1);
    vi.advanceTimersByTime(90 * 3);
    expect(steps).toBe(4);
    p.up();
    vi.advanceTimersByTime(1000);
    expect(steps).toBe(4);
  });

  it('langsames Scrollen nach kurzem Halten zählt nicht', () => {
    p.down(100, 100);
    vi.advanceTimersByTime(300);
    p.move(100, 120);
    vi.advanceTimersByTime(1000);
    p.up();
    expect(steps).toBe(0);
  });
});
