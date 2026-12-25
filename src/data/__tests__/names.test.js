import { describe, expect, it } from 'vitest';
import { allDuplicateGroups, countryKey, duplicateGroups, fold, mergeNames, sameName, suggestNames, unmergeNames } from '../names.js';
import { similarityDetail } from '../profile.js';
import { compareCandidates } from '../compare.js';

const bean = (id, roaster, origin = '', extra = {}) => ({ id, name: id, roaster, origin, createdAt: 1, ...extra });

describe('Namen vergleichen', () => {
  it('Umlaute, Akzente, Leerzeichen und Gross/Klein zählen nicht', () => {
    expect(fold(' Kaffeeküche ')).toBe(fold('KAFFEEKUECHE'));
    expect(fold('Café Noir')).toBe('cafenoir');
  });
  it('Land in Deutsch, Englisch oder Landessprache', () => {
    expect(countryKey('Äthiopien, Guji')).toBe('ethiopia');
    expect(countryKey('Ethiopia')).toBe('ethiopia');
    expect(countryKey('Brasil')).toBe(countryKey('Brasilien'));
    expect(countryKey('Atlantis')).toBe('atlantis');
  });
  it('ein Tippfehler bei langen Namen, aber nicht bei Nummern', () => {
    expect(sameName('roaster', 'Kafeeküche', 'Kaffeeküche')).toBe(true);
    expect(sameName('roaster', 'Rösterei 1', 'Rösterei 2')).toBe(false);
    expect(sameName('roaster', 'Mame', 'Name')).toBe(false);
    expect(sameName('origin', 'Ethiopia, Guji', 'Äthiopien, Guji')).toBe(true);
    expect(sameName('origin', 'Äthiopien, Sidamo', 'Äthiopien, Guji')).toBe(false);
  });
});

describe('Vorschläge beim Tippen', () => {
  const beans = [bean('a', 'Kaffeeküche', 'Äthiopien, Guji'), bean('b', 'Kaffeeküche', 'Kolumbien'), bean('c', 'Rösterei Nord', 'Brasilien'), bean('d', 'Demo', '', { demo: true })];
  it('leeres Feld: häufigste zuerst, ohne Beispieldaten', () => {
    expect(suggestNames(beans, 'roaster', '')).toEqual(['Kaffeeküche', 'Rösterei Nord']);
  });
  it('Anfang und Teilwort', () => {
    expect(suggestNames(beans, 'roaster', 'nord')).toEqual(['Rösterei Nord']);
    expect(suggestNames(beans, 'roaster', 'kaffeek')).toEqual(['Kaffeeküche']);
  });
  it('Land in anderer Sprache findet die gespeicherte Herkunft', () => {
    expect(suggestNames(beans, 'origin', 'Ethiopia')).toEqual(['Äthiopien, Guji']);
  });
  it('genau ein bekannter Wert im Feld: keine Vorschläge', () => {
    expect(suggestNames(beans, 'roaster', 'Kaffeeküche')).toEqual([]);
  });
});

describe('Doppelte Namen zusammenführen', () => {
  const beans = [bean('a', 'Kaffeeküche'), bean('b', 'Kaffeeküche'), bean('c', 'Kaffeekueche'), bean('d', 'Nord', 'Ethiopia'), bean('e', 'Süd', 'Äthiopien')];
  it('findet Gruppen, häufigste Schreibweise vorgeschlagen', () => {
    const g = duplicateGroups(beans, 'roaster');
    expect(g).toHaveLength(1);
    expect(g[0].target).toBe('Kaffeeküche');
    expect(g[0].values.map((v) => v.value)).toEqual(['Kaffeeküche', 'Kaffeekueche']);
    expect(allDuplicateGroups(beans)).toHaveLength(2);
  });
  it('zusammenführen und rückgängig', () => {
    const { beans: merged, undo } = mergeNames(beans, 'roaster', ['Kaffeeküche', 'Kaffeekueche'], 'Kaffeeküche', 5);
    expect(undo).toEqual([{ id: 'c', value: 'Kaffeekueche' }]);
    expect(merged.find((b) => b.id === 'c')).toMatchObject({ roaster: 'Kaffeeküche', updatedAt: 5 });
    expect(merged.find((b) => b.id === 'a')).toBe(beans[0]);
    const back = unmergeNames(merged, 'roaster', undo, 'Kaffeeküche', 6);
    expect(back.find((b) => b.id === 'c').roaster).toBe('Kaffeekueche');
  });
});

describe('Ähnliche Bohne nutzt dieselben Regeln', () => {
  it('gleiches Land in anderer Sprache und andere Region zählt als Herkunft', () => {
    const d = similarityDetail({ origin: 'Ethiopia, Yirgacheffe', roaster: 'kaffeekueche' }, { origin: 'Äthiopien, Guji', roaster: 'Kaffeeküche' });
    expect(d.matches).toEqual(['origin', 'roaster']);
  });
});

describe('Bezüge vergleichen', () => {
  const s = (id, createdAt, rating = null) => ({ id, beanId: 'x', createdAt, rating });
  const shots = [s('1', 1, 6), s('2', 2, 9), s('3', 3, 7), s('4', 4), { ...s('o', 5, 10), beanId: 'y' }];
  it('vorgewählt ist der beste, wenn er besser ist', () => {
    const c = compareCandidates(shots, shots[3]);
    expect(c.initial.id).toBe('2');
    expect(c.prev.id).toBe('3');
    expect(c.list.map((x) => x.id)).toEqual(['3', '2', '1']);
  });
  it('ist dieser der beste, dann der davor', () => {
    expect(compareCandidates(shots, shots[1]).initial.id).toBe('1');
  });
  it('erster Bezug der Bohne: der neueste andere', () => {
    expect(compareCandidates(shots, { ...shots[0], rating: 10 }).initial.id).toBe('4');
  });
});

describe('Vorschläge ohne Doppel', () => {
  it('von gleich gemeinten Schreibweisen nur die häufigste', () => {
    const beans = [bean('a', 'Kaffeeküche'), bean('b', 'Kaffeeküche'), bean('c', 'Kaffeekueche')];
    expect(suggestNames(beans, 'roaster', 'kaff')).toEqual(['Kaffeeküche']);
    expect(suggestNames(beans, 'roaster', '')).toEqual(['Kaffeeküche']);
  });
});
