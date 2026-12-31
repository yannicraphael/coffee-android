// Neue Röstung (Packung) zu einer vorhandenen Bohne hinzufügen: nur das Röstdatum ist neu (oder «unbekannt»).
import { useEffect, useRef, useState } from 'react';
import { isDirty, useDiscard } from './useDiscard.js';
import { Bag } from './Drawings.jsx';
import Sheet from './Sheet.jsx';
import DateField from './DateField.jsx';
import BatchExtras from './BatchExtras.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { todayIso } from '../data/coffee.js';

// grams/price: von der letzten Packung vorbelegt (meist kauft man dieselbe Grösse).
// onReopen: öffnet das Fenster wieder (für «Rückgängig» nach «Verworfen», FM-27Q1-023).
export default function BatchSheet({ open, beanId, beanName, currency = 'CHF', grams = 0, price = 0, existing = [], onAdd, onClose, onReopen = null }) {
  const { t } = useI18n();
  const [date, setDate] = useState('');
  const [unknown, setUnknown] = useState(false); // Röstdatum unbekannt
  const [extra, setExtra] = useState({ price: price || 0, grams: grams || 0 });
  const discard = useDiscard();
  const pending = useRef(null); // Getipptes nach «Verworfen», bis «Rückgängig» das Fenster wieder öffnet
  const fresh = () => ({ date: '', unknown: false, extra: { price: price || 0, grams: grams || 0 } });
  useEffect(() => {
    if (!open) return;
    const v = pending.current || fresh();
    pending.current = null;
    setDate(v.date); setUnknown(v.unknown); setExtra(v.extra);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const dismiss = () => {
    const was = { date, unknown, extra };
    onClose();
    if (onReopen && isDirty(was, fresh())) discard(() => { pending.current = was; onReopen(); });
  };
  const ok = Boolean(date) || unknown;
  const twice = !unknown && Boolean(date) && existing.some((b) => b.roastDate === date); // Rösttag schon erfasst
  return (
    <Sheet open={open} title={t('batch.title')} onClose={dismiss}
      footer={(
        <button type="button" className="btn primary big" disabled={!ok} onClick={() => onAdd(unknown ? null : date, extra)}>
          {twice ? t('batch.addTwice') : ok ? t('batch.add') : t('beans.dateMissing')}
        </button>
      )}>
      <div className="form form-cards">
        <div className="rate-what">
          <Bag beanId={beanId} size={40} />
          <span className="line-title">{beanName}</span>
        </div>
        <section className="card form-card">
          <label htmlFor="batch-date">{t('beans.roastDate')}</label>
          <DateField id="batch-date" value={date} onChange={setDate} max={todayIso()}
            unknown={unknown} onUnknown={(on) => { setUnknown(on); setDate(''); }} />
          {twice && <p className="small" role="status"><strong>{t('batch.twice')}</strong></p>}
          <BatchExtras id="batch-new" price={extra.price} grams={extra.grams} currency={currency} onChange={setExtra} />
        </section>
      </div>
    </Sheet>
  );
}
