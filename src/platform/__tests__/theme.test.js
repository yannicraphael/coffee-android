import { describe, expect, it } from 'vitest';
import { cleanTheme, isDark } from '../theme.js';

describe('Hell oder dunkel', () => {
  it('«Wie Handy» folgt dem Handy, «Hell» und «Dunkel» nicht', () => {
    expect([isDark('system', true), isDark('system', false)]).toEqual([true, false]);
    expect([isDark('light', true), isDark('light', false)]).toEqual([false, false]);
    expect([isDark('dark', true), isDark('dark', false)]).toEqual([true, true]);
  });

  it('ohne oder mit unbekannter Wahl gilt «Wie Handy»', () => {
    for (const v of [undefined, null, '', 'blau']) expect(cleanTheme(v)).toBe('system');
    expect(cleanTheme('dark')).toBe('dark');
  });
});
