// Neue Röstung (Packung) zu einer vorhandenen Bohne hinzufügen: nur das Röstdatum ist neu.
import { useEffect, useState } from 'react';
import Sheet from './Sheet.jsx';
import DateField from './DateField.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { todayIso } from '../data/coffee.js';

export default function BatchSheet({ open, beanName, onAdd, onClose }) {
  const { t } = useI18n();
  const [date, setDate] = useState('');
  useEffect(() => { if (open) setDate(''); }, [open]);
  return (
    <Sheet open={open} title={`${t('batch.title')} · ${beanName || ''}`} onClose={onClose}
      footer={(
        <button type="button" className="btn primary big" disabled={!date} onClick={() => onAdd(date)}>
          {date ? t('batch.add') : t('beans.dateMissing')}
        </button>
      )}>
      <p className="muted small">{t('batch.hint')}</p>
      <label className="field-label" htmlFor="batch-date">{t('beans.roastDate')}</label>
      <DateField id="batch-date" value={date} onChange={setDate} max={todayIso()} />
    </Sheet>
  );
}
