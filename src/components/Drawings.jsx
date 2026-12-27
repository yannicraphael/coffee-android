// Gezeichnete Tassen und Packungen (UI-Audit 2026-12-27, Nr. 15 und 25).
// Die Tasse zeigt, was drin ist: Kaffee, Wasser, Milch, Schaum. Höhen als Anteil der Tasse, von unten nach oben.
import { useId } from 'react';

const LAYERS = {
  espresso: [['coffee', 0.42]],
  americano: [['coffee', 0.3], ['water', 0.5]],
  ristretto: [['coffee', 0.28]],
  lungo: [['coffee', 0.68]],
  flatwhite: [['coffee', 0.3], ['milk', 0.42], ['foam', 0.08]],
  cappuccino: [['coffee', 0.28], ['milk', 0.3], ['foam', 0.26]],
  cortado: [['coffee', 0.32], ['milk', 0.3]],
  latte: [['coffee', 0.2], ['milk', 0.58], ['foam', 0.08]],
  other: [],
};
const CUP = 'M7 8h28l-2.5 21a8 8 0 0 1-8 7h-9a8 8 0 0 1-8-7z';

export function Cup({ drink, size = 44 }) {
  const clip = useId();
  const layers = [];
  let y = 36;
  for (const [kind, share] of LAYERS[drink] || LAYERS.other) {
    const h = share * 28;
    y -= h;
    layers.push(<rect key={kind} x="6" y={y} width="30" height={h + 0.4} className={`cup-${kind}`} />);
  }
  return (
    <svg className="cup" width={size} height={size} viewBox="0 0 48 44" aria-hidden="true">
      <clipPath id={clip}><path d={CUP} /></clipPath>
      <g clipPath={`url(#${clip})`}><rect width="48" height="44" className="cup-empty" />{layers}</g>
      <path d={`${CUP}M34.5 13H38a5 5 0 0 1 0 12h-4.5`} className="cup-line" />
      {!layers.length && <path d="M21 15v12M15 21h12" className="cup-line" />}
    </svg>
  );
}

// Jede Bohne behält ihre Packungsfarbe: aus der ID abgeleitet, nichts wird gespeichert.
const BAG_COLORS = ['#8a3b2a', '#c07f2c', '#4f6b52', '#47637a', '#7a4a68', '#a35a3a', '#5d5a3c', '#3f5f5f'];
export function bagColor(id) {
  let h = 0;
  for (const c of String(id || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return BAG_COLORS[h % BAG_COLORS.length];
}

export function Bag({ beanId, size = 36 }) {
  const color = bagColor(beanId);
  return (
    <svg className="bag" width={size} height={size * 1.18} viewBox="0 0 46 54" aria-hidden="true">
      <path d="M8 9h30l3 39a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill={color} />
      <path d="M8 9l2-6h26l2 6z" fill={color} />
      <path d="M8 9l2-6h26l2 6z" fill="#000" opacity="0.18" />
      <rect x="11" y="19" width="24" height="22" rx="4" fill="#fffaf5" />
      <g transform="translate(23 30) rotate(-32)">
        <ellipse rx="5" ry="7.4" fill={color} />
        <path d="M0-7c-3 4 2.5 6 0 9s-1 4 0 5" fill="none" stroke="#fffaf5" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

// Grosse Tasse mit Dampf: Einstieg und leere Seiten.
export function BigCup({ width = 170 }) {
  return (
    <svg className="big-cup" width={width} height={width * 0.74} viewBox="0 0 190 140" aria-hidden="true">
      <ellipse cx="92" cy="124" rx="78" ry="9" className="bc-saucer" />
      <path d="M38 48h104l-8 44a28 28 0 0 1-28 24H74a28 28 0 0 1-28-24z" className="bc-cup" />
      <path d="M139 58h9a15 15 0 0 1 0 32h-15" className="bc-handle" />
      <ellipse cx="90" cy="48" rx="52" ry="11" className="bc-cup" />
      <ellipse cx="90" cy="49" rx="45" ry="8" className="bc-crema" />
      <path d="M72 30c-6-8 6-12 0-22M92 28c-6-8 6-14 0-24M112 30c-6-8 6-12 0-22" className="bc-steam" />
    </svg>
  );
}
