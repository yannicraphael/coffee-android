import { describe, expect, it } from 'vitest';
import { shotsUpToStage } from '../historyPages.js';

// Bezug vor n Tagen (Ortszeit), h = Stunde
const shot = (n, h = 8) => ({ id: `${n}-${h}`, createdAt: new Date(2026, 11, 25 - n, h).getTime() });
const daily = (count) => Array.from({ length: count }, (_, n) => shot(n));

describe('Verlauf in Etappen', () => {
  it('zeigt zuerst 30 Tage, dann je 30 Tage mehr, bis alles da ist', () => {
    const list = daily(70);
    expect(shotsUpToStage(list, 1)).toMatchObject({ shown: list.slice(0, 30), more: 40 });
    expect(shotsUpToStage(list, 2)).toMatchObject({ shown: list.slice(0, 60), more: 10 });
    expect(shotsUpToStage(list, 3)).toMatchObject({ shown: list, more: 0 });
    expect(shotsUpToStage(list, 9)).toMatchObject({ shown: list, more: 0 });
  });

  it('trennt nie einen Tag, auch nicht über die Zeitumstellung', () => {
    const list = Array.from({ length: 120 }, (_, n) => [shot(n, 23), shot(n, 0)]).flat();
    for (const stage of [1, 2, 3]) {
      const { shown } = shotsUpToStage(list, stage);
      expect(shown).toHaveLength(stage * 60);
    }
  });

  it('zählt ab dem neuesten Bezug: nach einer langen Pause ist die erste Etappe nicht leer', () => {
    const list = daily(40).map((s) => ({ ...s, createdAt: s.createdAt - 200 * 86400000 }));
    expect(shotsUpToStage(list, 1).shown.length).toBeGreaterThanOrEqual(30);
  });

  it('nimmt bei seltenen Bezügen ganze ältere Tage dazu, bis 20 da sind', () => {
    const list = Array.from({ length: 30 }, (_, n) => [shot(n * 10, 9), shot(n * 10, 8), shot(n * 10, 7)]).flat();
    expect(shotsUpToStage(list, 1)).toMatchObject({ shown: list.slice(0, 21), more: 69 });
  });

  it('kommt mit wenigen und mit keinen Bezügen zurecht', () => {
    expect(shotsUpToStage([], 1)).toEqual({ shown: [], more: 0 });
    expect(shotsUpToStage(daily(3), 1).more).toBe(0);
  });
});
