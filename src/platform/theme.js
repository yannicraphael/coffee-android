// Hell oder dunkel: «Wie Handy» (Standard), «Hell» oder «Dunkel». Gilt nur für dieses Handy (prefs.theme).
// Das CSS wechselt über data-theme am <html>-Element, ohne Attribut gilt die Einstellung des Handys.
import { setBars } from './native.js';

export const THEMES = ['system', 'light', 'dark'];
const COLORS = { light: '#f4ece3', dark: '#161210' }; // wie --bg in styles.css
// Kopie der Wahl: prefs lädt verzögert, das würde beim Start kurz in der falschen Farbe aufblitzen.
const KEY = 'barista.theme';

export const cleanTheme = (theme) => (THEMES.includes(theme) ? theme : 'system');
export const isDark = (theme, systemDark) => (theme === 'system' ? systemDark : theme === 'dark');

function paint(theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.content = COLORS[theme === 'system' ? (m.media.includes('dark') ? 'dark' : 'light') : theme];
  });
}

// Vor dem ersten Bild (main.jsx).
export function paintStoredTheme() {
  let stored = null;
  try { stored = window.localStorage.getItem(KEY); } catch { /* gesperrt: dann wie das Handy */ }
  paint(cleanTheme(stored));
}

// Wahl anwenden, auch auf Status- und Navigationsleiste. Bei «Wie Handy» dem Handy folgen. Liefert das Aufräumen.
export function applyTheme(value) {
  const theme = cleanTheme(value);
  paint(theme);
  try { window.localStorage.setItem(KEY, theme); } catch { /* nur die Kopie, die Wahl steht in prefs */ }
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const bars = () => setBars(theme, isDark(theme, mq.matches));
  bars();
  mq.addEventListener('change', bars);
  return () => mq.removeEventListener('change', bars);
}
