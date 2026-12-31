// Regressionstests zu Paket 8 (Texte und Englisch, docs/func-audit-master.md).
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import de from '../../i18n/de.js';
import en from '../../i18n/en.js';
import { defaultRecipe } from '../model.js';

const root = new URL('../../', import.meta.url).pathname;
const read = (f) => readFileSync(root + f, 'utf8');

describe('Englisch einheitlich (FM-27Q1-080, 081, 082, 054)', () => {
  const values = Object.values(en).join('\n');
  it('«rating» statt «score», «Step» statt «Grind {n}»', () => {
    expect(values).not.toMatch(/\bscores?\b/);
    expect(values).not.toMatch(/Grind \{/);
  });
  it('typografische Anführungszeichen, «dialled»', () => {
    expect(values).not.toMatch(/["']/);
    expect(read('knowledge/en.js')).not.toMatch(/[a-z]"\W|\W"[A-Za-z]/);
    expect(values + read('knowledge/en.js')).not.toMatch(/[Dd]ialed|[Dd]ialing/);
  });
  it('Version ohne «prototype»', () => {
    expect(en['more.version']).toBe('Barista');
  });
  it('Glossar hat «Basket size» (FM-27Q1-083)', () => {
    expect(read('knowledge/en.js')).toContain("'Basket size'");
  });
});

describe('Deutsche Texte (FM-27Q1-050, 076, 077, 078)', () => {
  it('ohne «Sie lernt», «Mit einem Tipp», «deine» im Profil, «bewerteten Bezügen»', () => {
    expect(de['start.how.rule']).toContain('lernt die App mit');
    expect(de['intro.hint.text']).not.toContain('Mit einem Tipp');
    for (const k of ['profile.none', 'profile.noTendency', 'profile.basis']) expect(de[k]).not.toMatch(/\b[Dd]ein/);
    expect(de['rank.none']).toBe('Noch keine Bohne mit 3 Noten.');
  });
});

describe('FM-27Q1-066: Standardrezept ohne «± 4 s»', () => {
  it('timeTolerance fällt weg', () => {
    expect(defaultRecipe()).not.toHaveProperty('timeTolerance');
  });
});

describe('FM-27Q1-084: keine Grossbuchstaben-Beschriftungen im Wissen', () => {
  it('k-kicker, k-note-label, k-row dt, tag-rule ohne uppercase', () => {
    const css = read('styles.css');
    for (const sel of ['.k-kicker', '.k-note-label', '.k-row dt']) {
      const rule = css.slice(css.indexOf(sel)).split('}')[0];
      expect(rule).not.toContain('uppercase');
    }
  });
});

describe('FM-27Q1-075: keine unbenutzten Texte', () => {
  it('jeder Schlüssel aus de.js kommt im Code vor (direkt oder als Präfix mit ${…})', () => {
    const files = [];
    const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (!/__tests__|i18n$/.test(p)) walk(p); } else if (/\.jsx?$/.test(f)) files.push(p); } };
    walk(root);
    const code = files.map((f) => readFileSync(f, 'utf8')).join('\n');
    const prefixes = [...code.matchAll(/`([a-zA-Z]+\.[a-zA-Z.]*)\$\{/g)].map((m) => m[1]);
    const unused = Object.keys(de).filter((k) => {
      const base = k.replace(/\.one$/, '');
      return !code.includes(`'${base}'`) && !prefixes.some((p) => base.startsWith(p));
    });
    expect(unused).toEqual([]);
  });
});
