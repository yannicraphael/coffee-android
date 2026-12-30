// Bohnenauswahl beim Bezug: eine Zeile mit der aktuellen Bohne (BeanLine). Antippen öffnet die Liste.
// Die gewählte Bohne trägt ein Häkchen und zeigt zusätzlich Sweet Spot, Vorrat und Vorlage.
import { useState } from 'react';
import { Bag } from './Drawings.jsx';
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
        <ul className="line-list" role="radiogroup" aria-label={t('shot.pickBean')}>
          {beans.map((b) => {
            const used = lastUse(b.id);
            const on = b.id === value;
            // Bei der gewählten Bohne zusätzlich: Sweet Spot, Vorrat, Vorlage.
            const details = on ? [...info, note].filter(Boolean) : [];
            return (
              <li key={b.id}>
                <button type="button" role="radio" aria-checked={on} className={`line-row pick-row ${on ? 'on' : ''}`}
                  onClick={() => { onChange(b.id); setOpen(false); }}>
                  <span className="line-pic"><Bag beanId={b.id} size={34} /></span>
                  <span className="line-main">
                    <span className="line-title pick-name">{b.name}</span>
                    <span className="line-sub">
                      {[b.roaster, used ? new Date(used).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) : t('shot.noShotsYet')].filter(Boolean).join(' · ')}
                    </span>
                    <FreshnessBadge roastDate={(on && batch ? batch : currentBatch(b))?.roastDate} at={at} roastLevel={b.roastLevel} />
                    {details.map((line) => <span key={line} className="line-sub">{line}</span>)}
                  </span>
                  {on && <Icon name="check" className="pick-check" />}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="pick-actions">
          {bean && onNewBatch && (
            <button type="button" className="btn" onClick={() => { setOpen(false); onNewBatch(); }}><Icon name="plus" size={18} />{t('shot.newBatch')}</button>
          )}
          {/* Beim Bearbeiten gibt es keine «Neue Bohne»: Der Sprung zum Formular würde das Bearbeiten beenden (FM-27Q1-020). */}
          {onNewBean && <button type="button" className="btn" onClick={() => { setOpen(false); onNewBean(); }}><Icon name="plus" size={18} />{t('shot.newBean')}</button>}
        </div>
      </Sheet>
    </>
  );
}
