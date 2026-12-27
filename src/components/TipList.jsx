// Hinweis für den nächsten Bezug: ein Satz, das «Warum?» eingeklappt darunter.
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function TipList({ tips }) {
  const { t } = useI18n();
  if (!tips.length) return null;
  return (
    <aside className="advice" aria-live="polite">
      <Icon name="bulb" className="advice-icon" />
      <div className="advice-main">
        <div className="advice-head">{t('shot.nextShot')}</div>
        {tips.map((tip) => (
          <div key={tip.key}>
            <p>{t(tip.key, tip.vars)}</p>
            <details className="why">
              <summary>{t('tips.why')}</summary>
              <p>{t(`why.${tip.key}`)}</p>
            </details>
          </div>
        ))}
      </div>
    </aside>
  );
}
