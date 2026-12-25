import { describe, expect, it } from 'vitest';
import { backupDue, backupSnoozeUntil, freshHidden, pickCoach, recentUnrated, RATE_WINDOW_MS, startWanted } from '../coach.js';

const DAY = 86400000;
const NOW = new Date('2026-12-16T09:00:00Z').getTime();

describe('pickCoach', () => {
  const all = {
    plan: { beanId: 'b1', tipKey: 'advice.yieldHigh' },
    suggestion: { kind: 'own', values: { grind: 13 } },
    freshLevel: 'young',
    unratedRecent: [{ id: 's1' }],
    backupDue: true,
  };

  it('zeigt nichts, wenn es nichts zu sagen gibt', () => {
    expect(pickCoach({})).toBeNull();
    expect(pickCoach()).toBeNull();
  });

  it('hält die Reihenfolge Plan, Start, Frische, Bewertung, Backup ein', () => {
    expect(pickCoach(all).kind).toBe('plan');
    expect(pickCoach({ ...all, plan: null }).kind).toBe('start');
    expect(pickCoach({ ...all, plan: null, suggestion: null }).kind).toBe('fresh');
    expect(pickCoach({ ...all, plan: null, suggestion: null, freshLevel: 'sweet' }).kind).toBe('rate');
    expect(pickCoach({ backupDue: true, unratedRecent: [] }).kind).toBe('backup');
  });

  it('warnt bei der Frische nur bei «zu frisch» und «alt»', () => {
    for (const level of ['resting', 'sweet', 'aging', 'future', null]) expect(pickCoach({ freshLevel: level })).toBeNull();
    expect(pickCoach({ freshLevel: 'old' })).toEqual({ kind: 'fresh', level: 'old' });
  });

  it('überspringt ausgeblendete Hinweise und zeigt den nächsten', () => {
    expect(pickCoach({ ...all, dismissed: ['plan'] }).kind).toBe('start');
    expect(pickCoach({ ...all, dismissed: ['plan', 'start', 'fresh', 'rate'] }).kind).toBe('backup');
    expect(pickCoach({ ...all, dismissed: ['plan', 'start', 'fresh', 'rate', 'backup'] })).toBeNull();
  });

  it('gibt die Daten zum Hinweis mit', () => {
    expect(pickCoach({ plan: all.plan }).plan).toBe(all.plan);
    expect(pickCoach({ unratedRecent: all.unratedRecent }).shots).toBe(all.unratedRecent);
  });
});

describe('freshHidden', () => {
  it('gilt für die ausgeblendete Packung, nicht für die nächste oder andere Bohnen', () => {
    const off = { b1: 'r1' };
    expect(freshHidden(off, 'b1', 'r1')).toBe(true);
    expect(freshHidden(off, 'b1', 'r2')).toBe(false);
    expect(freshHidden(off, 'b2', 'r1')).toBe(false);
  });

  it('blendet ohne Eintrag oder ohne Packung nichts aus', () => {
    expect(freshHidden(undefined, 'b1', 'r1')).toBe(false);
    expect(freshHidden({}, 'b1', undefined)).toBe(false);
  });
});

describe('recentUnrated', () => {
  const shots = [
    { id: 'a', authorId: 'p_yz', createdAt: NOW - 2 * 3600000 },
    { id: 'b', authorId: 'p_yz', createdAt: NOW - RATE_WINDOW_MS - 1 },
    { id: 'c', authorId: 'p_yz', createdAt: NOW - 3600000, rating: 7 },
    { id: 'd', authorId: 'p_pg', createdAt: NOW - 600000 },
    { id: 'e', authorId: 'p_yz', createdAt: NOW - 600000 },
  ];

  it('nimmt nur eigene, unbewertete Bezüge der letzten 24 h, neuester zuerst', () => {
    expect(recentUnrated(shots, 'p_yz', { now: NOW }).map((s) => s.id)).toEqual(['e', 'a']);
  });

  it('lässt den gerade bearbeiteten Bezug weg', () => {
    expect(recentUnrated(shots, 'p_yz', { now: NOW, exceptId: 'e' }).map((s) => s.id)).toEqual(['a']);
  });

  it('kommt mit fehlender Liste zurecht', () => {
    expect(recentUnrated(undefined, 'p_yz', { now: NOW })).toEqual([]);
  });
});

describe('backupDue', () => {
  it('erinnert erst ab 5 Bezügen', () => {
    expect(backupDue({}, 4, { now: NOW })).toBe(false);
    expect(backupDue({}, 5, { now: NOW })).toBe(true);
  });

  it('ohne Sync nach 14 Tagen', () => {
    expect(backupDue({ lastBackupAt: NOW - 13 * DAY }, 10, { now: NOW })).toBe(false);
    expect(backupDue({ lastBackupAt: NOW - 15 * DAY }, 10, { now: NOW })).toBe(true);
  });

  it('mit Sync erst nach 60 Tagen', () => {
    expect(backupDue({ lastBackupAt: NOW - 30 * DAY }, 10, { now: NOW, synced: true })).toBe(false);
    expect(backupDue({ lastBackupAt: NOW - 61 * DAY }, 10, { now: NOW, synced: true })).toBe(true);
  });

  it('respektiert «Später»', () => {
    expect(backupDue({ backupSnooze: NOW + DAY }, 10, { now: NOW })).toBe(false);
    expect(backupSnoozeUntil({ now: NOW })).toBe(NOW + 7 * DAY);
    expect(backupSnoozeUntil({ now: NOW, synced: true })).toBe(NOW + 30 * DAY);
  });
});

describe('startWanted (A1: Startvorschlag nur wenn nötig)', () => {
  const shot = (o) => ({ beanId: 'b1', batchId: 'r1', authorId: 'p_yz', createdAt: NOW, ...o });
  it('neue Bohne oder neue Röstung: ja', () => {
    expect(startWanted([], { beanId: 'b1', batchId: 'r1', me: 'p_yz' })).toBe(true);
    expect(startWanted([shot({ batchId: 'r0', rating: 8 })], { beanId: 'b1', batchId: 'r1', me: 'p_yz' })).toBe(true);
  });
  it('letzter Bezug gut und ausgewogen: nein', () => {
    expect(startWanted([shot({ rating: 7, balance: 0 })], { beanId: 'b1', batchId: 'r1', me: 'p_yz' })).toBe(false);
    expect(startWanted([shot({ balance: 0 })], { beanId: 'b1', batchId: 'r1', me: 'p_yz' })).toBe(false);
  });
  it('letzter Bezug nicht gut (Note oder Regler): ja', () => {
    expect(startWanted([shot({ rating: 5 })], { beanId: 'b1', batchId: 'r1', me: 'p_yz' })).toBe(true);
    expect(startWanted([shot({ rating: 8, balance: -1 })], { beanId: 'b1', batchId: 'r1', me: 'p_yz' })).toBe(true);
  });
  it('nimmt den neuesten eigenen Bezug, unbewertet zählt nicht als schlecht', () => {
    const shots = [shot({ rating: 4, createdAt: NOW - DAY }), shot({ rating: 8, balance: 0 }), shot({ authorId: 'p_pg', rating: 3, createdAt: NOW + 1 })];
    expect(startWanted(shots, { beanId: 'b1', batchId: 'r1', me: 'p_yz' })).toBe(false);
    expect(startWanted([shot({})], { beanId: 'b1', batchId: 'r1', me: 'p_yz' })).toBe(false);
  });
  it('«Nein danke» gilt für diese Röstung', () => {
    expect(startWanted([], { beanId: 'b1', batchId: 'r1', me: 'p_yz', off: { b1: 'r1' } })).toBe(false);
    expect(startWanted([], { beanId: 'b1', batchId: 'r2', me: 'p_yz', off: { b1: 'r1' } })).toBe(true);
  });
});
