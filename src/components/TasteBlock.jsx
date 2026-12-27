// Geschmack und Note beim Bewerten, für das Bewerten-Fenster und das Formular (2026-12-27).
// Immer zuerst die Note, dann der Regler (UI-Audit, Nr. 18).
// Milchgetränke: Regler und «Sauer und bitter zugleich» gibt es nur, wenn der Espresso
// pur probiert wurde (Schalter «Espresso pur probiert», shot.pure). Milch dämpft sauer und bitter.
import { MILK_DRINKS } from '../data/model.js';
import { useI18n } from '../i18n/i18n.jsx';
import BalanceSlider from './BalanceSlider.jsx';
import Icon from './Icon.jsx';
import RatingPicker from './RatingPicker.jsx';
import Reveal from './Reveal.jsx';
import SwitchRow from './SwitchRow.jsx';

export const isMilkDrink = (drink) => MILK_DRINKS.includes(drink);

// Was gespeichert wird: Ohne «pur probiert» kein Regler bei Milch; «pure» nur bei Milchgetränken.
export function cleanTaste(drink, form) {
  if (!isMilkDrink(drink)) { const { pure, ...rest } = form; return rest; } // eslint-disable-line no-unused-vars
  if (form.pure) return { ...form, pure: true };
  return { ...form, pure: false, balance: null, channel: false };
}

export default function TasteBlock({ drink, form, set }) {
  const { t } = useI18n();
  const milk = isMilkDrink(drink);
  const on = Boolean(form.pure);
  const slider = (
    <>
      <div className="taste-part">
        <div className="field-label">{t('balance.title')}</div>
        <BalanceSlider value={form.balance} onChange={set('balance')} />
      </div>
      <SwitchRow checked={Boolean(form.channel)} onChange={set('channel')} label={t('balance.channel')} />
    </>
  );
  return (
    <div className="taste">
      <div className="taste-part">
        <div className="field-label">{milk ? t('rate.howGoodDrink', { drink: t(`drink.${drink}`) }) : t('rate.howGood')}</div>
        <RatingPicker value={form.rating} onChange={set('rating')} />
      </div>
      {milk ? (
        <>
          <SwitchRow checked={on} onChange={set('pure')} label={t('rate.pure')} icon={<Icon name="cup" className="switch-icon" />} />
          <Reveal open={on}>{slider}</Reveal>
        </>
      ) : slider}
    </div>
  );
}
