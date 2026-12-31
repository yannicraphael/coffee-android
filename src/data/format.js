// Kleine Darstellungshilfen.

// Feste Leerzeichen: Zahl und Einheit ("27 s", "Stufe 13") brechen nie auseinander um.
export const nb = (s) => String(s).replace(/ /g, '\u00a0');

// Teile mit " · " verbinden, jeder Teil bleibt zusammen.
export const joinParts = (parts) => parts.filter(Boolean).map(nb).join(' · ');

// Geld in Schweizer Schreibweise: Währung vor dem Betrag, zwei Stellen, festes Leerzeichen ("CHF 0.54").
// digits 0 für gerundete Hochrechnungen («CHF 420»). Überall in der App gleich (FM-27Q1-059).
export const formatMoney = (value, currency = 'CHF', digits = 2) => {
  const n = Number(value);
  if (value == null || value === '' || !Number.isFinite(n)) return '';
  return `${currency || 'CHF'} ${n.toFixed(digits)}`;
};

// Getippte Zahl für Preis und Packungsgrösse lesen (Audit FM-27Q1-015). Liefert eine Zahl,
// 0 für ein leeres Feld, oder null, wenn der Text keine Zahl ist (dann wird nichts still gekürzt).
// Versteht «CHF 24.50», «24,50», «24.–», «1'000 g», «1.000», «1 000» und «1.000,50».
// decimal false (Gramm): Punkt oder Komma vor genau drei Ziffern ist ein Tausendertrennzeichen.
// decimal true (Preis): Ein einzelner Punkt oder ein einzelnes Komma trennt immer die Rappen.
export function parseAmount(text, { decimal = false } = {}) {
  let s = String(text ?? '').trim().toLowerCase();
  s = s.replace(/^(chf|sfr\.?|fr\.?|eur|usd|€|\$)\s*/, '').replace(/\s*(chf|sfr\.?|fr\.?|eur|usd|€|\$|gramm|grams?|gr|g)$/, '');
  s = s.replace(/[.,][-–—]+$/, '').replace(/[\s'’ʼ´`\u00a0\u202f]/g, '');
  if (s === '') return 0;
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
  const marks = s.match(/[.,]/g) || [];
  let plain;
  if (!marks.length) plain = s;
  else if (new Set(marks).size === 2) {
    // Beide Zeichen: das letzte trennt die Dezimalstellen, die anderen die Tausender.
    const at = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
    const head = s.slice(0, at);
    const tail = s.slice(at + 1);
    if (/[.,]/.test(tail)) return null;
    plain = `${head.replace(/[.,]/g, '')}.${tail}`;
  } else if (marks.length > 1) {
    // Mehrmals dasselbe Zeichen: nur als Tausendertrennzeichen («1.000.000»).
    const [first, ...rest] = s.split(/[.,]/);
    if (!first || rest.some((g) => g.length !== 3)) return null;
    plain = first + rest.join('');
  } else {
    const [head, tail] = s.split(/[.,]/);
    const thousands = !decimal && tail.length === 3 && /^[1-9]\d{0,2}$/.test(head);
    plain = thousands ? head + tail : `${head || '0'}.${tail}`;
  }
  const n = Number(plain);
  return Number.isFinite(n) ? n : null;
}

// Prozente, die zusammen genau 100 ergeben (Grösster-Rest-Verfahren, Audit FM-27Q1-028).
// Jeder Teil wird abgerundet, die fehlenden Punkte bekommen die Teile mit dem grössten Rest.
export function percentShares(counts) {
  const sum = counts.reduce((a, n) => a + n, 0);
  if (!sum) return counts.map(() => 0);
  const raw = counts.map((n) => (n / sum) * 100);
  const out = raw.map(Math.floor);
  let missing = 100 - out.reduce((a, n) => a + n, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) { if (missing <= 0) break; out[i] += 1; missing -= 1; }
  return out;
}
