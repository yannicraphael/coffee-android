// Alle Symbole der App aus einem Satz (Audit 2026-12-27, Nr. 1): gleiche Linienstärke, Farbe vom Text (currentColor).
// Keine Textzeichen wie ▼ oder ✎ verwenden, die sehen je nach Handy anders aus.
const PATHS = {
  cup: 'M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3',
  list: 'M4 6h16M4 12h16M4 18h10',
  bean: 'M7.5 4.2A6 9 -30 1 1 16.5 19.8A6 9 -30 1 1 7.5 4.2zM14.5 4.5c-3 3 1 6-2 9s-1 4-2.5 6',
  bars: 'M5 20V11M12 20V4M19 20v-6',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M9 8h6',
  cloud: 'M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 9.1 4.5 4.5 0 0 0 7 18zM12 9.5v3.5M12 15.6v.01',
  down: 'M6 9l6 6 6-6',
  right: 'M9 6l6 6-6 6',
  left: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  scale: 'M4 10h16v9H4zM6 10V6h12v4M10 14.5h4',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V15h7v-1.1A6 6 0 0 0 12 3z',
  trash: 'M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5',
  compare: 'M8 4L4 8l4 4M4 8h13M16 12l4 4-4 4M20 16H7',
  box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  out: 'M10 14l8.5-8.5M12.5 5H19v6.5M17 14v5H5V7h5',
  note: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 13h4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0',
  grinder: 'M7 4h10l-1.5 6h-7zM8 10h8v10H8zM10.5 14h3M16 6.5h4',
  drop: 'M12 3.5c3.5 4 6 6.8 6 10a6 6 0 0 1-12 0c0-3.2 2.5-6 6-10z',
  thermo: 'M14 14V5a2 2 0 0 0-4 0v9a4 4 0 1 0 4 0zM12 9v7',
  gauge: 'M4 17a8 8 0 1 1 16 0M12 17l4-5',
  flame: 'M12 21a6 6 0 0 0 6-6c0-4-3-6-4-11-3 2-4 5-3.5 8C9 11.5 8.5 10 8.5 9 7 10.5 6 12.5 6 15a6 6 0 0 0 6 6z',
  smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14a4 4 0 0 0 7 0M9 9.5v.01M15 9.5v.01',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.5 4.5',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6',
  spark: 'M12 3l2 6.5 6.5 2.5-6.5 2L12 21l-2-7-6.5-2L10 9.5z',
  phone: 'M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3zM11 18h2',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  upload: 'M12 16V4M7.5 8.5L12 4l4.5 4.5M5 16v4h14v-4',
  download: 'M12 4v12M7.5 11.5L12 16l4.5-4.5M5 16v4h14v-4',
  tag: 'M4 4h8l8 8-8 8-8-8zM8.5 8.5v.01',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
};

export default function Icon({ name, size = 22, className = '' }) {
  return (
    <svg className={`icon ${className}`} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth={name === 'more' ? 3.4 : 1.9} strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
