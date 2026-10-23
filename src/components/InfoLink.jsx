// Verweis in die Wissen-Seite, direkt zum passenden Kapitel.
import { useI18n } from '../i18n/i18n.jsx';

export default function InfoLink({ goTo, chapter, label }) {
  const { t } = useI18n();
  return (
    <button type="button" className="info-link" onClick={() => goTo('knowledge', { chapter })}>
      {label || t('knowledge.more')} →
    </button>
  );
}
