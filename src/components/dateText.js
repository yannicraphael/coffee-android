// Datum als Text (TT.MM.JJJJ) lesen und schreiben, ohne React (testbar). Gebraucht von DateField.jsx.
import { toIso } from '../data/coffee.js';

export const sepFor = (lang) => (lang === 'de' ? '.' : '/');

export function isoToText(iso, sep) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}${sep}${m}${sep}${y}`;
}

export function maskDigits(digits, sep) {
  const d = digits.slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}${sep}${d.slice(2)}`;
  return `${d.slice(0, 2)}${sep}${d.slice(2, 4)}${sep}${d.slice(4)}`;
}

// Nur ein vollständiges Datum mit vierstelligem Jahr gilt. Während des Tippens bleibt es "unvollständig".
// Mit max (ISO-Text): ein späteres Datum gilt nicht, gleich wie im Kalender.
export function textToIso(text, max = null) {
  const digits = text.replace(/\D/g, '');
  if (digits.length !== 8) return null;
  const day = Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4));
  const year = Number(digits.slice(4));
  if (year < 2000) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  const iso = toIso(date);
  return max && iso > max ? null : iso;
}
