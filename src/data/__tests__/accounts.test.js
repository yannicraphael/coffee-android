import { describe, expect, it } from 'vitest';
import { ACCOUNTS, personForUid } from '../../sync/accounts.js';
import { ATTENTION_GRACE, DAY, needsAttention } from '../../sync/syncState.js';
import { emptyData } from '../model.js';

describe('personForUid', () => {
  it('ordnet die zwei Konten Yannic und Paloma zu', () => {
    expect(personForUid('eB5m58SyUhhiOZcY2f2Qtw7ILxh1')).toBe('p_yz');
    expect(personForUid('M2zcmearP2hOsC1HpIbA2s1JMe12')).toBe('p_pg');
  });
  it('kennt unbekannte oder leere Konten nicht', () => {
    expect(personForUid('fremd')).toBeNull();
    expect(personForUid(null)).toBeNull();
    expect(personForUid('toString')).toBeNull();
  });
  it('jede zugeordnete Person gibt es in den Daten', () => {
    const ids = emptyData().people.map((p) => p.id);
    for (const person of Object.values(ACCOUNTS)) expect(ids).toContain(person);
  });
  it('dieselben Konten stehen in firestore.rules', async () => {
    const { readFileSync } = await import('node:fs');
    const rules = readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8');
    for (const uid of Object.keys(ACCOUNTS)) expect(rules).toContain(uid);
  });
});

describe('needsAttention (Sync-Punkt)', () => {
  const now = 10 * DAY;
  const base = { on: true, status: 'ok', lastSync: now - 2 * DAY, contact: false, startedAt: now - 1000, now };
  it('ohne Sync nie', () => {
    expect(needsAttention({ ...base, on: false, status: 'error' })).toBe(false);
  });
  it('Fehler, aber letzter Abgleich unter 24 h: kein Punkt', () => {
    expect(needsAttention({ ...base, status: 'error', lastSync: now - DAY + 1 })).toBe(false);
  });
  it('Fehler und letzter Abgleich über 24 h: Punkt', () => {
    expect(needsAttention({ ...base, status: 'error' })).toBe(true);
  });
  it('App lange nicht geöffnet: beim Start kein Punkt, erst wenn nach einer Minute kein Kontakt kam', () => {
    expect(needsAttention(base)).toBe(false);
    expect(needsAttention({ ...base, startedAt: now - ATTENTION_GRACE - 1 })).toBe(true);
    expect(needsAttention({ ...base, startedAt: now - ATTENTION_GRACE - 1, contact: true })).toBe(false);
  });
  it('noch nie abgeglichen und Fehler: Punkt', () => {
    expect(needsAttention({ ...base, lastSync: 0, status: 'error' })).toBe(true);
  });
});
