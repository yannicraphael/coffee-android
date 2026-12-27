// Note als Wort (Schlecht · Geht so · Gut · Sehr gut · Top) und Farbstufe für die Noten-Plakette.
export const ratingWord = (t, n) => (n ? t(`rating.${n}`) : '–');
export const scoreClass = (n) => `score-${Math.min(4, Number(n) || 0)}`;

// Geschmack in einem Wort: «Sauer und bitter zugleich» geht vor dem Regler.
const balKey = (n) => (n < 0 ? `m${Math.abs(n)}` : n > 0 ? `p${n}` : 'z');
export const tasteText = (t, s) => (s?.channel ? t('balance.channel') : s?.balance != null && s.balance !== '' ? t(`balance.${balKey(Number(s.balance))}`) : null);
