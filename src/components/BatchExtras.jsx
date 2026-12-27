// Optionale Angaben zur Packung: Preis und Grösse. Daraus entstehen die Kosten pro Bezug.
// Zahlenfelder mit Tastatur: einen Preis wie 24.50 oder 250 g tippt man, statt sich mit Plus hochzuklicken.
import { useState } from 'react';
import { useI18n } from '../i18n/i18n.jsx';

function NumField({ id, label, example, value, max, unit, decimal, onChange }) {
  const [draft, setDraft] = useState(null);
  const shown = draft ?? (value ? String(value) : '');
  const commit = (text) => {
    const n = parseFloat(String(text).replace(',', '.'));
    onChange(Number.isFinite(n) ? Math.min(max, Math.max(0, decimal ? Math.round(n * 100) / 100 : Math.round(n))) : 0);
  };
  return (
    <div className="num-field">
      <label htmlFor={id}>{label}</label>
      <div className="num-field-row">
        <input id={id} type="text" inputMode={decimal ? 'decimal' : 'numeric'} autoComplete="off" placeholder={example} value={shown}
          onChange={(e) => { setDraft(e.target.value); commit(e.target.value); }} onBlur={() => setDraft(null)} />
        {unit && <span className="num-field-unit" aria-hidden="true">{unit}</span>}
      </div>
    </div>
  );
}

export default function BatchExtras({ id, price, grams, currency, onChange }) {
  const { t } = useI18n();
  return (
    <div className="pair batch-extras">
      <NumField id={`${id}-price`} label={t('batch.price', { cur: currency })} example={t('batch.priceEx')} value={price} max={200} decimal onChange={(v) => onChange({ price: v, grams })} />
      <NumField id={`${id}-grams`} label={t('batch.grams')} example={t('batch.gramsEx')} value={grams} max={2000} unit="g" onChange={(v) => onChange({ price, grams: v })} />
    </div>
  );
}
