import { daysSince, freshness, roastGroup } from '../data/coffee.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function FreshnessBadge({ roastDate, at, showDays = true, roastLevel = null }) {
  const { t } = useI18n();
  if (!roastDate) return null;
  const days = daysSince(roastDate, at);
  const level = freshness(days, roastGroup(roastLevel));
  if (!level) return null;
  return (
    <span className={`badge fresh-${level}`}>
      {showDays && <strong>{t('common.daysShort', { n: days })}</strong>} {t(`fresh.${level}.short`)}
    </span>
  );
}
