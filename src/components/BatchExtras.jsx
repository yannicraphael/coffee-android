// Optionale Angaben zur Packung: Preis und Grösse. Daraus entstehen die Kosten pro Bezug.
import Stepper from './Stepper.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function BatchExtras({ id, price, grams, currency, onChange }) {
  const { t } = useI18n();
  const dash = (n) => (n ? String(n) : '–');
  return (
    <div className="pair batch-extras">
      <Stepper id={`${id}-price`} label={t('batch.price', { cur: currency })} value={price || 0} onChange={(v) => onChange({ price: v, grams })}
        step={0.5} min={0} max={200} format={(n) => (n ? Number(n).toFixed(2) : '–')} />
      <Stepper id={`${id}-grams`} label={t('batch.grams')} value={grams || 0} onChange={(v) => onChange({ price, grams: v })}
        step={50} min={0} max={2000} format={dash} unit={grams ? 'g' : ''} />
    </div>
  );
}
