// Geschmack und Note beim Bewerten, für das Bewerten-Fenster und das Formular (2026-12-27).
// Espresso, Americano, Ristretto, Lungo: zuerst der Regler, dann die Note (wie bisher).
// Milchgetränke: zuerst die Note. Regler und «Sauer und bitter zugleich» gibt es nur, wenn der Espresso
// pur probiert wurde (Schalter «Espresso pur probiert», shot.pure). Milch dämpft sauer und bitter.
import { MILK_DRINKS } from '../data/model.js';
import { useI18n } from '../i18n/i18n.jsx';
import BalanceSlider from './BalanceSlider.jsx';
import RatingPicker from './RatingPicker.jsx';

export const isMilkDrink = (drink) => MILK_DRINKS.includes(drink);

// Was gespeichert wird: Ohne «pur probiert» kein Regler bei Milch; «pure» nur bei Milchgetränken.
export function cleanTaste(drink, form) {
  if (!isMilkDrink(drink)) { const { pure, ...rest } = form; return rest; } // eslint-disable-line no-unused-vars
  if (form.pure) return { ...form, pure: true };
  return { ...form, pure: false, balance: null, channel: false };
}

export default function TasteBlock({ drink, form, set }) {
  const { t } = useI18n();
  const slider = <BalanceSlider value={form.balance} onChange={set('balance')} channel={form.channel} onChannel={set('channel')} />;
  if (!isMilkDrink(drink)) {
    return (
      <>
        <div className="field-label">{t('balance.title')}</div>
        {slider}
        <div className="field-label">{t('rate.howGood')}</div>
        <RatingPicker value={form.rating} onChange={set('rating')} />
      </>
    );
  }
  const on = Boolean(form.pure);
  return (
    <>
      <div className="field-label">{t('rate.howGoodDrink', { drink: t(`drink.${drink}`) })}</div>
      <RatingPicker value={form.rating} onChange={set('rating')} />
      <div className={`pure-card ${on ? 'on' : ''}`}>
        <button type="button" role="switch" aria-checked={on} className="pure-row" onClick={() => set('pure')(!on)}>
          <svg className="pure-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 10h10v3.5a4.5 4.5 0 0 1-4.5 4.5h-1A4.5 4.5 0 0 1 5 13.5z" /><path d="M15 11h1.5a2 2 0 0 1 0 4H15" /><path d="M9 4.5c0 1.2.8 1.2.8 2.5M12 4.5c0 1.2.8 1.2.8 2.5" />
          </svg>
          <span className="pure-label">{t('rate.pure')}</span>
          <span className="switch" aria-hidden="true"><span className="knob" /></span>
        </button>
        {on && (
          <div className="pure-body">
            <div className="field-label">{t('balance.title')}</div>
            {slider}
          </div>
        )}
      </div>
    </>
  );
}
