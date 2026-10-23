// Kleine Darstellungshilfen.

// Feste Leerzeichen: Zahl und Einheit ("27 s", "Stufe 13") brechen nie auseinander um.
export const nb = (s) => String(s).replace(/ /g, '\u00a0');

// Teile mit " · " verbinden, jeder Teil bleibt zusammen.
export const joinParts = (parts) => parts.filter(Boolean).map(nb).join(' · ');
