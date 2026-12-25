// Ein Eintrag «Nur Verbrauch» im Verlauf: löschen (mit Rückgängig) oder zum vollständigen Bezug ergänzen.
import Sheet from './Sheet.jsx';
import TrashIcon from './TrashIcon.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function QuickShotSheet({ shot, data, onClose, onDelete, onComplete }) {
  const { t, locale } = useI18n();
  if (!shot) return null;
  const who = data.people.find((p) => p.id === shot.authorId);
  return (
    <Sheet open title={t('quick.title')} onClose={onClose} hideClose
      footer={(
        <>
          <button type="button" className="btn danger-outline" onClick={() => onDelete(shot)}><TrashIcon />{t('common.delete')}</button>
          <button type="button" className="btn primary" onClick={() => onComplete(shot)}>{t('quick.complete')}</button>
        </>
      )}>
      <dl className="detail">
        <dt>{t('detail.when')}</dt><dd className="num-line">{new Date(shot.createdAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}</dd>
        {who && (<><dt>{t('detail.by')}</dt><dd>{who.name}</dd></>)}
        <dt>{t('detail.bean')}</dt><dd>{data.beans.find((b) => b.id === shot.beanId)?.name || t('history.deletedBean')}</dd>
        <dt>{t('shot.dose')}</dt><dd className="num">{shot.dose} g</dd>
      </dl>
      <p className="muted small">{t('quick.hint')}</p>
    </Sheet>
  );
}
