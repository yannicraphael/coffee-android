// Regressionstests zu Paket 4 des Funktions-Audits 2027-q1 (docs/func-audit-master.md): Texte.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import de from '../../i18n/de.js';
import { makeT } from '../../i18n/i18n.jsx';
import { knowledgeDe } from '../../knowledge/de.js';
import { freshness, sweetSpotUntil, toIso } from '../coffee.js';

const src = new URL('../../', import.meta.url).pathname;
const keysIn = (file) => [...readFileSync(src + file, 'utf8').matchAll(/(?:^|[,{]\s*)'([\w.]+)':/gm)].map((m) => m[1]);

describe('FM-27Q1-016: keine doppelten Schlüssel', () => {
  it.each(['i18n/de.js', 'i18n/en.js'])('%s', (file) => {
    const keys = keysIn(file);
    const twice = keys.filter((k, i) => keys.indexOf(k) !== i);
    expect(twice).toEqual([]);
  });
  it('«Wer bist du?» und «Für wen?» sind zwei Schlüssel', () => {
    const t = makeT('de');
    expect(t('whoami.title')).toBe('Wer bist du?');
    expect(t('who.title')).toBe('Für wen?');
  });
});

describe('FM-27Q1-038 / 039: Einzahl', () => {
  const t = makeT('de');
  const e = makeT('en');
  it('Vorrat, Nachbestellen, Wissen-Suche', () => {
    expect(t('stock.line', { left: 20, n: 1 })).toBe('Noch ca. 20 g, reicht für ca. 1 Bezug');
    expect(t('refill.left', { g: 20, n: 1 })).toBe('20 g, noch 1 Bezug');
    expect(t('refill.left', { g: 90, n: 5 })).toBe('90 g, noch 5 Bezüge');
    expect(t('knowledge.glossaryHits', { n: 1 })).toBe('1 passender Begriff');
    expect(e('stock.line', { left: 20, n: 1 })).toBe('About 20 g left, enough for about 1 shot');
  });
  it('Alle Daten löschen und Sicherung einlesen', () => {
    const parts = { beans: t('snap.beans', { n: 1 }), shots: t('snap.shots', { n: 1 }) };
    expect(t('more.deleteAllText', parts)).toMatch(/^1 Bohne und 1 Bezug werden/);
    expect(t('more.importSummary', { ...parts, curBeans: t('snap.beans', { n: 2 }), curShots: t('snap.shots', { n: 1 }) }))
      .toBe('Die Sicherung enthält 1 Bohne und 1 Bezug. Sie ersetzt alle Daten auf diesem Handy (2 Bohnen, 1 Bezug).');
  });
  it('Tag statt «1 Tage»', () => {
    expect(t('start.day', { d: 1, n: 8 })).toMatch(/^Damals Tag 1 nach der Röstung, jetzt Tag 8\./);
  });
});

describe('FM-27Q1-040 bis 043: Wörter der App', () => {
  it('deutsche Texte ohne Shot, Sync, Cloud, Temp, Abkürzungen', () => {
    const bad = Object.entries(de).filter(([, v]) => /\b(Shots?|Sync|Cloud|Temp)\b|\bmind\.|\bMin\.|diesem Gerät|\{n\} T\b/.test(v));
    expect(bad).toEqual([]);
  });
  it('Wissen: kein «Ausbeute» für den Ertrag, keine Stoppuhr, Kommazahlen mit Punkt', () => {
    const text = JSON.stringify(knowledgeDe);
    expect(text).not.toMatch(/\bShots?\b/);
    expect(text).not.toMatch(/Stoppuhr|Zeit stoppen/);
    expect(text).not.toMatch(/Ausbeute/); // nur noch «Extraktionsausbeute» (Prozent)
    expect(text).not.toMatch(/\d,\d/);
  });
});

describe('FM-27Q1-046: Frische wie im Wissen (Espresso 7 bis 28 Tage)', () => {
  it('mittlere Röstung am besten Tag 7 bis 28', () => {
    expect(freshness(7, 'medium')).toBe('sweet');
    expect(freshness(28, 'medium')).toBe('sweet');
    expect(freshness(29, 'medium')).toBe('aging');
    expect(toIso(sweetSpotUntil('2026-12-01', 'medium'))).toBe('2026-12-29');
  });
});
