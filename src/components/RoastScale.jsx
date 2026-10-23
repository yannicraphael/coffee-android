// Röstgrad wie auf Packungen: fünf Bohnen, 1 (hell) bis 5 (dunkel).
import { useI18n } from '../i18n/i18n.jsx';
import { ROAST_LEVELS } from '../data/model.js';

// Reine Anzeige (z. B. in Listen und im Profil).
export function RoastBeans({ level, size = 14 }) {
  const { t } = useI18n();
  if (!level) return null;
  return (
    <span className="roast-beans" role="img" aria-label={t('roast.level', { n: level })}>
      {ROAST_LEVELS.map((n) => (
        <svg key={n} className={`roast-bean ${n <= level ? 'on' : ''}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <g transform="rotate(-32 32 32)"><ellipse cx="32" cy="32" rx="16" ry="23" fill="currentColor" /></g>
        </svg>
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
            <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
              <g transform="rotate(-32 32 32)"><ellipse cx="32" cy="32" rx="16" ry="23" fill="currentColor" /></g>
            </svg>
          </button>
        ))}
      </div>
      <div className="roast-scale-label muted small">{value ? `${value}/5 · ${t(`roastLevel.${value}`)}` : t('roast.scale')}</div>
    </div>
  );
}
