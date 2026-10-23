// Bewertung 1–10 als Raster aus zwei Reihen à fünf, damit jedes Feld gross genug für den Daumen bleibt.
import { useI18n } from '../i18n/i18n.jsx';

export default function RatingPicker({ value, onChange }) {
  const { t } = useI18n();
  return (
    <div className="rating" role="radiogroup" aria-label={t('shot.ratingAria')}>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n}
          className={`rate ${value === n ? 'on' : ''} ${value && n <= value ? 'filled' : ''}`} onClick={() => onChange(n)}>
          {n}
        </button>
      ))}
    </div>
  );
}
