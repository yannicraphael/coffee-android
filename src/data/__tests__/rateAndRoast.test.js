// Schritt 10: Bewerten mit Regler ODER Note, Röstdatum «unbekannt».
import { describe, expect, it } from 'vitest';
import { batchesOf, currentBatch, freshness, daysSince, isRated, roastKnown } from '../coffee.js';
import { openToRate, roastsWithCounts } from '../beanStats.js';
import { recentUnrated } from '../coach.js';
import { agingCurve } from '../profile.js';

describe('isRated', () => {
  it('gilt mit Note, mit Regler oder mit beidem', () => {
    expect(isRated({ rating: 7, balance: null })).toBe(true);
    expect(isRated({ rating: null, balance: -1 })).toBe(true);
    expect(isRated({ rating: null, balance: 0 })).toBe(true); // «ausgewogen» ist eine Bewertung
    expect(isRated({ rating: 8, balance: 1 })).toBe(true);
  });
  it('gilt nicht ohne beides', () => {
    expect(isRated({ rating: null, balance: null })).toBe(false);
    expect(isRated({})).toBe(false);
    expect(isRated(null)).toBe(false);
  });
});

describe('Nur mit Regler bewertet', () => {
  const now = Date.now();
  const shots = [
    { id: 'a', authorId: 'p_yz', createdAt: now - 1000, rating: null, balance: -1 },
    { id: 'b', authorId: 'p_yz', createdAt: now - 2000, rating: null, balance: null },
  ];
  it('zählt nicht mehr als «Noch bewerten»', () => {
    expect(openToRate(shots, 'p_yz').map((s) => s.id)).toEqual(['b']);
    expect(recentUnrated(shots, 'p_yz', { now }).map((s) => s.id)).toEqual(['b']);
  });
});

describe('Röstdatum unbekannt', () => {
  const bean = {
    id: 'b',
    batches: [
      { id: 'alt', roastDate: '2026-11-01', createdAt: new Date(2026, 10, 3).getTime() },
      { id: 'neu', roastDate: null, createdAt: new Date(2026, 11, 10).getTime() },
    ],
  };
  it('gibt keinen Frische-Hinweis', () => {
    expect(roastKnown(bean.batches[1])).toBe(false);
    expect(daysSince(null)).toBeNull();
    expect(freshness(daysSince(null))).toBeNull();
  });
  it('sortiert eine Röstung ohne Datum nach dem Tag, an dem sie erfasst wurde', () => {
    expect(currentBatch(bean).id).toBe('neu');
    expect(batchesOf(bean).map((b) => b.id)).toEqual(['neu', 'alt']);
    const older = { ...bean, batches: [{ ...bean.batches[1], createdAt: new Date(2026, 9, 1).getTime() }, bean.batches[0]] };
    expect(currentBatch(older).id).toBe('alt');
    expect(roastsWithCounts(bean, []).map((b) => b.id)).toEqual(['neu', 'alt']);
  });
  it('Bezüge ohne Datum erscheinen nicht in der Mahlgrad-Kurve', () => {
    const shot = (id, days, grind) => ({ id, beanId: 'b', rating: 8, grind, daysSinceRoast: days, createdAt: 1 });
    const dated = [shot('1', 5, 15), shot('2', 8, 14), shot('3', 12, 13), shot('4', 16, 12)];
    const curve = agingCurve(bean, dated);
    expect(curve.n).toBe(4);
    const withUnknown = [...dated, shot('5', null, 30), shot('6', null, 2)];
    expect(agingCurve(bean, withUnknown).n).toBe(4);
    expect(agingCurve(bean, withUnknown).slope10).toBe(curve.slope10);
    expect(agingCurve(bean, [shot('5', null, 30), shot('6', null, 2), shot('7', null, 9), shot('8', null, 11)])).toBeNull();
  });
});
