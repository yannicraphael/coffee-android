import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import de from '../../i18n/de.js';
import en from '../../i18n/en.js';
import { knowledgeDe } from '../../knowledge/de.js';
import { knowledgeEn } from '../../knowledge/en.js';

const src = new URL('../../', import.meta.url).pathname;
function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? (f === '__tests__' ? [] : files(p)) : /\.(jsx?|mjs)$/.test(f) ? [p] : [];
  });
}

describe('Übersetzungen', () => {
  it('Deutsch und Englisch haben dieselben Schlüssel', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
  });
  it('jeder fest eingetragene Schlüssel in t(...) existiert', () => {
    const used = new Set();
    for (const f of files(src).filter((p) => !p.endsWith('i18n.jsx'))) {
      for (const m of readFileSync(f, 'utf8').matchAll(/\bt\(\s*['"`]([a-zA-Z0-9_.]+)['"`]/g)) used.add(m[1]);
    }
    const missing = [...used].filter((k) => !(k in de));
    expect(missing).toEqual([]);
  });
  it('Deutsch nutzt Schweizer Anführungszeichen «…» statt „…“', () => {
    const texts = [...Object.values(de), JSON.stringify(knowledgeDe)].join('\n');
    expect(texts.match(/[„“]/g) || []).toEqual([]);
  });
});

describe('Wissen', () => {
  it('beide Sprachen haben dieselben Kapitel und Blockfolgen', () => {
    expect(knowledgeEn.chapters.map((c) => c.id)).toEqual(knowledgeDe.chapters.map((c) => c.id));
    for (const [i, c] of knowledgeDe.chapters.entries()) {
      expect(knowledgeEn.chapters[i].blocks.map((b) => b[0])).toEqual(c.blocks.map((b) => b[0]));
    }
  });
});
