// Neue Röstung (Packung) zu einer vorhandenen Bohne hinzufügen: nur das Röstdatum ist neu (oder «unbekannt»).
import { useEffect, useState } from 'react';
import Sheet from './Sheet.jsx';
import DateField from './DateField.jsx';
import BatchExtras from './BatchExtras.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { todayIso } from '../data/coffee.js';

// grams/price: von der letzten Packung vorbelegt (meist kauft man dieselbe Grösse).
export default function BatchSheet({ open, beanName, currency = 'CHF', grams = 0, price = 0, existing = [], onAdd, onClose }) {
  const { t } = useI18n();
  const [date, setDate] = useState('');
  const [unknown, setUnknown] = useState(false); // Röstdatum unbekannt
  const [extra, setExtra] = useState({ price: price || 0, grams: grams || 0 });
  useEffect(() => { if (open) { setDate(''); setUnknown(false); setExtra({ price: price || 0, grams: grams || 0 }); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = Boolean(date) || unknown;
  const twice = !unknown && Boolean(date) && existing.some((b) => b.roastDate === date); // Rösttag schon erfasst
  return (
    <Sheet open={open} title={`${t('batch.title')} · ${beanName || ''}`} onClose={onClose}
      footer={(
        <button type="button" className="btn primary big" disabled={!ok} onClick={() => onAdd(unknown ? null : date, extra)}>
          {twice ? t('batch.addTwice') : ok ? t('batch.add') : t('beans.dateMissing')}
        </button>
      )}>
      <p className="muted small">{t('batch.hint')}</p>
      <label className="field-label" htmlFor="batch-date">{t('beans.roastDate')}</label>
      <DateField id="batch-date" value={date} onChange={setDate} max={todayIso()}
        unknown={unknown} onUnknown={(on) => { setUnknown(on); setDate(''); }} />
      {twice && <p className="small" role="status"><strong>{t('batch.twice')}</strong></p>}
      <div className="field-label">{t('batch.optional')}</div>
      <BatchExtras id="batch-new" price={extra.price} grams={extra.grams} currency={currency} onChange={setExtra} />
    </Sheet>
  );
}
