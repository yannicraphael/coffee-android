// Röstgrad wie auf Packungen: fünf Bohnen, 1 (hell) bis 5 (dunkel).
import { useI18n } from '../i18n/i18n.jsx';
import { ROAST_LEVELS } from '../data/model.js';

// Kaffeebohne mit Mittelfurche (S-Kurve), damit sie wie eine echte Bohne aussieht.
function Bean({ size, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <g transform="rotate(-32 32 32)">
        <ellipse cx="32" cy="32" rx="16" ry="23" fill="currentColor" />
        <path d="M32 10 C 24 21, 40 30, 32 39 S 29 51, 32 55" fill="none" stroke="var(--roast-crease)" strokeWidth="3.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

// Reine Anzeige (z. B. in Listen und im Profil).
export function RoastBeans({ level, size = 14 }) {
  const { t } = useI18n();
  if (!level) return null;
  return (
    <span className="roast-beans" role="img" aria-label={t('roast.level', { n: level })}>
      {ROAST_LEVELS.map((n) => (
        <Bean key={n} size={size} className={`roast-bean ${n <= level ? 'on' : ''}`} />
      ))}
    </span>
  );
}

// Auswahl: antippen setzt den Röstgrad, nochmals auf denselben tippen löscht ihn.
export default function RoastScale({ value, onChange }) {
  const { t } = useI18n();
  return (
    <div>
      <div className="roast-scale" role="radiogroup" aria-label={t('roast.scale')}>
        {ROAST_LEVELS.map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} · ${t(`roastLevel.${n}`)}`}
            className={`roast-pick ${value && n <= value ? 'on' : ''} ${value === n ? 'cur' : ''}`} onClick={() => onChange(value === n ? null : n)}>
            <Bean size={34} />
          </button>
        ))}
      </div>
      <div className="roast-scale-label muted small">{value ? `${value}/5 · ${t(`roastLevel.${value}`)}` : t('roast.scale')}</div>
    </div>
  );
}
