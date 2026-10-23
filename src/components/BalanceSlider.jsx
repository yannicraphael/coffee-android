// Regler "sauer bis bitter" in fünf Stufen. Das Werkzeug, mit dem Baristas einstellen:
// Die Richtung (feiner oder gröber) lässt sich daraus direkt ableiten. Nochmal tippen hebt die Auswahl auf.
import { BALANCE_LEVELS } from '../data/coffee.js';
import { useI18n } from '../i18n/i18n.jsx';

export const balanceKey = (n) => (n < 0 ? `m${Math.abs(n)}` : n > 0 ? `p${n}` : 'z');

export default function BalanceSlider({ value, onChange }) {
  const { t } = useI18n();
  return (
    <div className="balance" role="radiogroup" aria-label={t('balance.aria')}>
      {BALANCE_LEVELS.map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n}
          className={`bal bal-${balanceKey(n)} ${value === n ? 'on' : ''}`} onClick={() => onChange(value === n ? null : n)}>
          <span className="bal-dot" aria-hidden="true" />
          <span className="bal-text">{t(`balance.${balanceKey(n)}`)}</span>
        </button>
      ))}
    </div>
  );
}
