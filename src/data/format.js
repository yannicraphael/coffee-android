// Kleine Darstellungshilfen.

// Feste Leerzeichen: Zahl und Einheit ("27 s", "Stufe 13") brechen nie auseinander um.
export const nb = (s) => String(s).replace(/ /g, '\u00a0');

// Teile mit " · " verbinden, jeder Teil bleibt zusammen.
export const joinParts = (parts) => parts.filter(Boolean).map(nb).join(' · ');

// Geld in Schweizer Schreibweise: Währung vor dem Betrag, zwei Stellen, festes Leerzeichen ("CHF 0.54").
export const formatMoney = (value, currency = 'CHF') => {
  const n = Number(value);
  if (value == null || value === '' || !Number.isFinite(n)) return '';
  return `${currency || 'CHF'} ${n.toFixed(2)}`;
};
