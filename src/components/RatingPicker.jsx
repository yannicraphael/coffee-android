// Bewertung in fünf Wörtern (Audit 2026-12-27, Nr. 3): Das Wort erklärt sich selbst, ein Tipp genügt.
import { useI18n } from '../i18n/i18n.jsx';
import { RATING_MAX } from '../data/model.js';

export default function RatingPicker({ value, onChange }) {
  const { t } = useI18n();
  return (
    <div className="rating rating5" role="radiogroup" aria-label={t('shot.ratingAria')}>
      {Array.from({ length: RATING_MAX }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n}
          className={`rate ${value === n ? 'on' : ''}`} onClick={() => onChange(value === n ? null : n)}>
          {t(`rating.${n}`)}
        </button>
      ))}
    </div>
  );
}
