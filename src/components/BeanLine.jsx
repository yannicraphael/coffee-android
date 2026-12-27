// Aktuelle Bohne beim Bezug: Packung, voller Name, darunter Alter und Frische. Antippen öffnet «Bohne wählen».
import { Bag } from './Drawings.jsx';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function BeanLine({ bean, days, level, unknown = false, onOpen }) {
  const { t } = useI18n();
  return (
    <button type="button" className="line-row bean-line" onClick={onOpen} aria-haspopup="dialog">
      <span className="line-pic"><Bag beanId={bean?.id} size={34} /></span>
      <span className="line-main">
        <span className="line-title bean-line-name">{bean?.name || t('shot.pickBean')}</span>
        {bean && level && (
          <span className="line-sub"><span className={`badge-dot fresh-${level}`} aria-hidden="true" />{t('common.days', { n: days })} · {t(`fresh.${level}.short`)}</span>
        )}
        {bean && unknown && <span className="line-sub">{t('bean.roastUnknown')}</span>}
      </span>
      <span className="visually-hidden">, {t('shot.changeBean')}</span>
      <Icon name="down" size={20} className="line-go" />
    </button>
  );
}
