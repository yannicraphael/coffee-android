// Note als Schild: Farbe steigt von Rostrot (Schlecht) bis Grün (Top).
import { ratingWord } from './ratingText.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function RatingBadge({ rating }) {
  const { t } = useI18n();
  if (!rating) return null;
  return <span className={`score score-${rating}`}>{ratingWord(t, rating)}</span>;
}
