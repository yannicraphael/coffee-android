// Kaffeebohne als Inline-SVG. Farben kommen aus CSS (currentColor / --bean-crease).
export default function BeanIcon({ size = 28, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <g transform="rotate(-32 32 32)">
        <ellipse cx="32" cy="32" rx="16" ry="23" fill="currentColor" />
        <path d="M32 10 C 24 21, 40 30, 32 39 S 29 51, 32 55" fill="none" stroke="var(--bean-crease)" strokeWidth="3.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
