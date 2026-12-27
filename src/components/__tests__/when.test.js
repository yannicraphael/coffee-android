import { describe, expect, it } from 'vitest';
import { dayText, isToday } from '../when.js';

const t = (k) => k;
const at = (...a) => new Date(...a).getTime();
const now = at(2026, 11, 27, 9, 0);

describe('Tag als Wort', () => {
  it('heute und gestern zählen nach Kalendertag, nicht nach 24 Stunden', () => {
    expect(dayText(t, 'de-CH', at(2026, 11, 27, 0, 5), { now })).toBe('day.today');
    expect(dayText(t, 'de-CH', at(2026, 11, 26, 0, 5), { now })).toBe('day.yesterday');
    expect(dayText(t, 'de-CH', at(2026, 11, 25, 23, 55), { now })).toBe('Freitag, 25. Dezember');
    expect(isToday(at(2026, 11, 26, 23, 59), now)).toBe(false);
  });
  it('nennt das Jahr erst bei alten Bezügen', () => {
    expect(dayText(t, 'de-CH', at(2025, 11, 20, 8, 0), { now })).toContain('2025');
    expect(dayText(t, 'de-CH', at(2026, 10, 3, 8, 0), { now, short: true })).toBe('3.11.');
  });
});
