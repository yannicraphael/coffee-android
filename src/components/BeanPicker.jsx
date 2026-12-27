// Bohnenauswahl beim Bezug: eine Zeile mit der aktuellen Bohne (BeanLine). Antippen öffnet die Liste.
// Die Details zur aktuellen Bohne (Frische, Sweet Spot, Vorrat, Vorlage) stehen oben im Sheet.
import { useState } from 'react';
import Icon from './Icon.jsx';
import Sheet from './Sheet.jsx';
import FreshnessBadge from './FreshnessBadge.jsx';
import BeanLine from './BeanLine.jsx';
import { currentBatch, daysSince, freshness, roastGroup } from '../data/coffee.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function BeanPicker({ beans, value, batch, note, info = [], onChange, onNewBean, onNewBatch, lastUse, at }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const bean = beans.find((b) => b.id === value);
  const days = batch ? daysSince(batch.roastDate, at) : null;
  const level = freshness(days, roastGroup(bean?.roastLevel));
  const unknown = Boolean(batch) && !batch.roastDate; // Röstdatum unbekannt

  return (
    <>
      <BeanLine bean={bean} days={days} level={level} unknown={unknown} onOpen={() => setOpen(true)} />

      <Sheet open={open} title={t('shot.pickBean')} onClose={() => setOpen(false)}>
        {bean && (level || unknown || info.length > 0 || note) && (
          <div className="bean-info">
            <p className="bean-info-name">{bean.name}</p>
            {level && (
              <p className={`fresh-line fresh-${level}`}>
                <span className="badge-dot" aria-hidden="true" />
                <span><strong>{t('common.days', { n: days })}</strong> {t('shot.sinceRoast')} · {t(`fresh.${level}.label`)}</span>
              </p>
            )}
            {unknown && <p className="bean-info-note">{t('bean.roastUnknown')}</p>}
            {info.map((line) => <p key={line} className="bean-info-note">{line}</p>)}
            {note && <p className="bean-info-note">{note}</p>}
          </div>
        )}
        <ul className="pick-list" role="radiogroup" aria-label={t('shot.pickBean')}>
          {beans.map((b) => {
            const used = lastUse(b.id);
            return (
              <li key={b.id}>
                <button type="button" role="radio" aria-checked={b.id === value} className={`pick-row ${b.id === value ? 'on' : ''}`}
                  onClick={() => { onChange(b.id); setOpen(false); }}>
                  <span className="pick-main">
                    <span className="pick-name">{b.name}</span>
                    <span className="pick-meta">
                      {b.roaster ? `${b.roaster} · ` : ''}
                      {used ? <span className="num">{new Date(used).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' })}</span> : t('shot.noShotsYet')}
                    </span>
                  </span>
                  <FreshnessBadge roastDate={currentBatch(b)?.roastDate} at={at} />
                  {b.id === value && <Icon name="check" className="pick-check" />}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="pick-actions">
          {bean && onNewBatch && (
            <button type="button" className="btn block" onClick={() => { setOpen(false); onNewBatch(); }}><Icon name="plus" size={18} />{t('shot.newBatchFor', { name: bean.name })}</button>
          )}
          <button type="button" className="btn block" onClick={() => { setOpen(false); onNewBean(); }}><Icon name="plus" size={18} />{t('shot.newBean')}</button>
        </div>
      </Sheet>
    </>
  );
}
