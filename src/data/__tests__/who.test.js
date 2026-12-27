// «Für wen?» (Audit Auswertung 2026-12-27, P1 bis P4): Macher und Trinker können zwei Personen sein.
import { describe, expect, it } from 'vitest';
import { cleanWho, drinkerOf, makerOf, usualDrink, whoTag } from '../who.js';
import { filterShots, openToRate } from '../beanStats.js';
import { recentUnrated } from '../coach.js';
import { planAfterRating } from '../plan.js';
import { quickEntry } from '../quick.js';
import { monthlySeries } from '../trends.js';

const NOW = new Date(2026, 11, 27, 20).getTime();
const people = [{ id: 'y', name: 'Yannic', initials: 'YZ' }, { id: 'p', name: 'Paloma', initials: 'PG' }];
const own = { id: '1', authorId: 'y', beanId: 'b', drink: 'espresso', dose: 18, createdAt: NOW - 3000 };
const forP = { id: '2', authorId: 'y', drinker: 'p', beanId: 'b', drink: 'flatwhite', milkType: 'oat', milkMl: 120, dose: 18, createdAt: NOW - 2000 };
const fromP = { id: '3', authorId: 'y', maker: 'p', beanId: 'b', drink: 'espresso', dose: 18, createdAt: NOW - 1000 };
const all = [own, forP, fromP];

describe('Für wen?', () => {
  it('ältere Bezüge: Erfasser ist Macher und Trinker', () => {
    expect([makerOf(own), drinkerOf(own)]).toEqual(['y', 'y']);
    expect(cleanWho({ authorId: 'y', maker: 'y', drinker: 'y' })).toEqual({ authorId: 'y' });
    expect(cleanWho({ authorId: 'y', maker: 'y', drinker: 'p' })).toEqual({ authorId: 'y', drinker: 'p' });
  });
  it('Filter: getrunken, gemacht oder beides', () => {
    const ids = (person, role) => filterShots(all, { person, role }).map((s) => s.id);
    expect(ids('y', 'drink')).toEqual(['1', '3']);
    expect(ids('y', 'make')).toEqual(['1', '2']);
    expect(ids('p', 'any')).toEqual(['2', '3']);
    expect(ids('all', 'drink')).toHaveLength(3);
  });
  it('der Trinker bewertet, ohne Abgleich der Erfasser', () => {
    expect(recentUnrated(all, 'p', { now: NOW }).map((s) => s.id)).toEqual(['2']);
    expect(recentUnrated(all, 'y', { now: NOW }).map((s) => s.id)).toEqual(['3', '1']);
    expect(openToRate(all, 'y', { synced: false })).toHaveLength(3);
  });
  it('der Plan für den nächsten Bezug gehört dem Macher', () => {
    const tip = { key: 'k', action: { time: 1 } };
    const data = { devices: [], active: {} };
    const run = (shot, me) => planAfterRating({ shots: [shot], shot, tip, data, me, current: null, now: NOW });
    expect(run(forP, 'y')).toMatchObject({ beanId: 'b' });
    expect(run(forP, 'p')).toBeUndefined();
    expect(run(fromP, 'y')).toBeUndefined();
  });
  it('Tassen zählen beim Trinker, auch «Nur 18 g»', () => {
    const q = { id: 'q', createdAt: NOW, ...quickEntry({ bean: { id: 'b', batches: [] }, dose: 18, authorId: 'y', maker: 'y', drinker: 'p' }) };
    expect(q).not.toHaveProperty('maker');
    const m = monthlySeries([...all, q], [], { now: NOW });
    expect([m[0].parts.y.count, m[0].parts.p.count]).toEqual([2, 2]);
  });
  it('übliches Getränk und Kürzel', () => {
    expect(usualDrink(all, 'p')).toEqual({ drink: 'flatwhite', milkType: 'oat', milkMl: 120 });
    expect(usualDrink(all, 'y').drink).toBe('espresso');
    expect(usualDrink([], 'y')).toBeNull();
    expect(whoTag(own, 'y', people)).toBeNull();
    expect(whoTag(forP, 'y', people).initials).toBe('YZ → PG');
    expect(whoTag(own, 'p', people).initials).toBe('YZ');
  });
});
