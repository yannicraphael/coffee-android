import { describe, expect, it } from 'vitest';
import { formatMoney } from '../format.js';

describe('formatMoney', () => {
  it('schreibt die Währung vor den Betrag, mit zwei Stellen und festem Leerzeichen', () => {
    expect(formatMoney(0.54, 'CHF')).toBe('CHF 0.54');
    expect(formatMoney(1.5, 'EUR')).toBe('EUR 1.50');
  });
  it('nimmt CHF, wenn keine Währung gesetzt ist', () => {
    expect(formatMoney(2)).toBe('CHF 2.00');
    expect(formatMoney(2, '')).toBe('CHF 2.00');
  });
  it('gibt bei fehlendem Wert einen leeren Text zurück', () => {
    expect(formatMoney(null, 'CHF')).toBe('');
    expect(formatMoney(undefined)).toBe('');
    expect(formatMoney('abc')).toBe('');
  });
});
