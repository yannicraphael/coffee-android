// Paket 7, FM-27Q1-023: Wann «Verworfen» erscheint.
import { describe, expect, it } from 'vitest';
import { isDirty } from '../useDiscard.js';

describe('isDirty', () => {
  it('unverändert = nichts zu melden', () => {
    expect(isDirty({ name: '', batches: [{ id: 'x' }] }, { name: '', batches: [{ id: 'x' }] })).toBe(false);
  });
  it('getippt = melden', () => {
    expect(isDirty({ name: 'K', batches: [{ id: 'x' }] }, { name: '', batches: [{ id: 'x' }] })).toBe(true);
  });
});
