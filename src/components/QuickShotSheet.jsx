// Ein Eintrag «Nur Verbrauch» im Verlauf: löschen (mit Rückgängig) oder zum vollständigen Bezug ergänzen.
import Sheet from './Sheet.jsx';
import ShotHead from './ShotHead.jsx';
import TrashIcon from './TrashIcon.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function QuickShotSheet({ shot, data, onClose, onDelete, onComplete }) {
  const { t } = useI18n();
  if (!shot) return null;
  const who = data.people.find((p) => p.id === shot.authorId);
  return (
    <Sheet open title={t('quick.title')} onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn danger-outline" onClick={() => onDelete(shot)}><TrashIcon />{t('common.delete')}</button>
          <button type="button" className="btn primary" onClick={() => onComplete(shot)}>{t('quick.complete')}</button>
        </>
      )}>
      <div className="shot-detail">
        <ShotHead shot={shot} person={who}>
          <span className="line-title">{shot.dose} g · {data.beans.find((b) => b.id === shot.beanId)?.name || t('history.deletedBean')}</span>
        </ShotHead>
        <p className="muted small">{t('quick.hint')}</p>
      </div>
    </Sheet>
  );
}
