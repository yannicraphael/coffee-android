// Aktuelle Bohne beim Bezug, auf eine Zeile gekürzt: «Haus-Blend · 24 T · wird älter   Wechseln».
// Röstdatum unbekannt: «Haus-Blend · ohne Datum» (kurz, damit der Name Platz hat), keine Frische-Meldung.
// Antippen öffnet «Bohne wählen» mit den Details (Sweet Spot, Vorrat, Vorlage).
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function BeanLine({ bean, days, level, unknown = false, onOpen }) {
  const { t } = useI18n();
  return (
    <button type="button" className="bean-line" onClick={onOpen} aria-haspopup="dialog">
      <span className="bean-line-name">{bean?.name || t('shot.pickBean')}</span>
      {bean && level && (
        <span className="bean-line-meta">
          <span className={`badge-dot fresh-${level}`} aria-hidden="true" />
          <span className="bean-line-days">{t('common.daysShort', { n: days })}</span>
          <span className="bean-line-level">· {t(`fresh.${level}.short`)}</span>
        </span>
      )}
      {bean && unknown && (
        <span className="bean-line-meta"><span className="bean-line-days" title={t('bean.roastUnknown')}>· {t('bean.noDate')}</span></span>
      )}
      <span className="bean-line-action"><span className="bean-line-change">{t('shot.changeBean')} </span><Icon name="down" size={20} /></span>
    </button>
  );
}
