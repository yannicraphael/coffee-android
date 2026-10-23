// Hinweise für den nächsten Bezug, jeder mit eingeklapptem "Warum?" (Ursache und Wirkung in zwei Sätzen).
import { useI18n } from '../i18n/i18n.jsx';

export default function TipList({ tips }) {
  const { t } = useI18n();
  return (
    <ul className="tip-list">
      {tips.map((tip) => (
        <li key={tip.key}>
          <span>{t(tip.key, tip.vars)}</span>
          <details className="why">
            <summary>{t('tips.why')}</summary>
            <p>{t(`why.${tip.key}`)}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
