// Mehrsprachigkeit (Deutsch/Englisch) ohne Zusatzbibliothek.
// t('schluessel', { n: 3 }) liefert den Text in der aktiven Sprache, Platzhalter {n} werden ersetzt.
import { createContext, useContext, useMemo } from 'react';
import de from './de.js';
import en from './en.js';

export const LANGUAGES = [
  { id: 'de', label: 'Deutsch', locale: 'de-CH' },
  { id: 'en', label: 'English', locale: 'en-GB' },
];
const DICTS = { de, en };

export function defaultLang() {
  try {
    return String(navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en';
  } catch {
    return 'de';
  }
}

export function makeT(lang) {
  const dict = DICTS[lang] || de;
  return (key, vars) => {
    // Einzahl: Schlüssel mit Endung .one, wenn n === 1 und vorhanden
    const one = vars && vars.n === 1 ? (dict[`${key}.one`] ?? de[`${key}.one`]) : undefined;
    let s = one ?? dict[key] ?? de[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
}

const I18nContext = createContext(null);

export function I18nProvider({ lang, setLang, children }) {
  const value = useMemo(() => ({
    lang,
    setLang,
    locale: LANGUAGES.find((l) => l.id === lang)?.locale || 'de-CH',
    t: makeT(lang),
  }), [lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
