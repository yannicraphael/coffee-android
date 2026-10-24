// Bohnenauswahl beim Bezug: zeigt nur die aktuelle Bohne. "Wechseln" öffnet die Liste.
// Am Gerät bleibt man meist bei derselben Bohne, darum ist der Wechsel einen Tipp entfernt.
import { useState } from 'react';
import Sheet from './Sheet.jsx';
import FreshnessBadge from './FreshnessBadge.jsx';
import { currentBatch, daysSince, freshness, roastGroup } from '../data/coffee.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function BeanPicker({ beans, value, batch, note, info = [], onChange, onNewBean, onNewBatch, lastUse, at }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const bean = beans.find((b) => b.id === value);
  const days = batch ? daysSince(batch.roastDate, at) : null;
  const level = freshness(days, roastGroup(bean?.roastLevel));

  return (
    <>
      <button type="button" className="bean-current" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="bean-current-name">{bean?.name || t('shot.pickBean')}</span>
        <span className="bean-current-action">{t('shot.changeBean')} <span aria-hidden="true">▾</span></span>
        {bean && level && (
          <span className={`fresh-line fresh-${level}`}>
            <span className="badge-dot" aria-hidden="true" />
            <span><strong>{t('common.days', { n: days })}</strong> {t('shot.sinceRoast')} · {t(`fresh.${level}.label`)}</span>
          </span>
        )}
        {info.map((line) => <span key={line} className="bean-current-note">{line}</span>)}
        {note && <span className="bean-current-note">{note}</span>}
      </button>

      <Sheet open={open} title={t('shot.pickBean')} onClose={() => setOpen(false)}>
        <ul className="pick-list" role="radiogroup" aria-label={t('shot.pickBean')}>
          {beans.map((b) => {
            const used = lastUse(b.id);
            return (
              <li key={b.id}>
                <button type="button" role="radio" aria-checked={b.id === value} className={`pick-row ${b.id === value ? 'on' : ''}`}
                  onClick={() => { onChange(b.id); setOpen(false); }}>
                  <span className="pick-check" aria-hidden="true">{b.id === value ? '●' : ''}</span>
                  <span className="pick-main">
                    <span className="pick-name">{b.name}</span>
                    <span className="pick-meta">
                      {b.roaster ? `${b.roaster} · ` : ''}
                      {used ? new Date(used).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) : t('shot.noShotsYet')}
                    </span>
                  </span>
                  <FreshnessBadge roastDate={currentBatch(b)?.roastDate} at={at} />
                </button>
              </li>
            );
          })}
        </ul>
        <div className="pick-actions">
          {bean && onNewBatch && (
            <button type="button" className="btn block" onClick={() => { setOpen(false); onNewBatch(); }}>{t('shot.newBatchFor', { name: bean.name })}</button>
          )}
          <button type="button" className="btn block" onClick={() => { setOpen(false); onNewBean(); }}>{t('shot.newBean')}</button>
        </div>
      </Sheet>
    </>
  );
}
