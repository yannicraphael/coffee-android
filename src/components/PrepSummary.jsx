// Getränk, Dosierung der Mühle und Milch als eine Zeile (WDT und Leveler seit 2026-12-27 nicht mehr, Nr. 14). Ändern sich selten,
// darum stehen sie nicht mehr als einzelne Felder im Formular, sondern in einem Sheet.
// Mahlzeit (Dosierung «Nach Zeit») bleibt im Formular, weil sie bei jedem Bezug eingestellt wird.
import { useState } from 'react';
import Chips from './Chips.jsx';
import { Cup } from './Drawings.jsx';
import Icon from './Icon.jsx';
import Reveal from './Reveal.jsx';
import Segmented from './Segmented.jsx';
import Sheet from './Sheet.jsx';
import Stepper from './Stepper.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { DRINKS, MILK_DRINKS, MILK_TYPES } from '../data/model.js';

// Teile der Zusammenfassung (ohne Getränk), z. B. ['Einzeldosis', 'WDT'] oder ['Hafer 140 ml', 'Nach Zeit'].
export function prepParts(form, t) {
  const parts = [];
  if (MILK_DRINKS.includes(form.drink) && form.milkType) parts.push(`${t(`milk.${form.milkType}`)} ${form.milkMl} ml`);
  parts.push(t(form.dosing === 'timed' ? 'dosing.timed' : 'dosing.single'));
  return parts;
}

export default function PrepSummary({ form, onChange, idPrefix = '' }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const isMilk = MILK_DRINKS.includes(form.drink);
  const parts = prepParts(form, t);
  // Beim Bearbeiten eines älteren Bezugs (z. B. Soja) bleibt dessen Sorte als Chip sichtbar.
  const milkTypes = form.milkType && !MILK_TYPES.includes(form.milkType) ? [...MILK_TYPES, form.milkType] : MILK_TYPES;
  const milkProps = { value: form.milkType, onChange: (milkType) => onChange({ milkType }), options: milkTypes.map((m) => ({ id: m, label: t(`milk.${m}`) })) };
  return (
    <>
      <button type="button" className="line-row prep-summary" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span className="line-pic"><Cup drink={form.drink} size={38} /></span>
        <span className="line-main">
          <span className="line-title prep-drink">{t(`drink.${form.drink}`)}</span>
          <span className="line-sub prep-parts">{parts.join(' · ')}</span>
        </span>
        <span className="visually-hidden">, {t('prep.edit')}</span>
        <Icon name="down" size={20} className="line-go" />
      </button>
      <Sheet open={open} title={t('prep.sheetTitle')} onClose={() => setOpen(false)}>
        <div className="prep-sheet">
          <div className="drink-grid" role="radiogroup" aria-label={t('shot.drink')}>
            {DRINKS.map((d) => (
              <button key={d} type="button" role="radio" aria-checked={form.drink === d} className={`drink-tile ${form.drink === d ? 'on' : ''}`} onClick={() => onChange({ drink: d })}>
                <Cup drink={d} size={46} />
                {t(`drink.${d}`)}
                <span className="tile-check"><Icon name="check" size={12} /></span>
              </button>
            ))}
          </div>
          <Reveal open={isMilk}>
            <div className="field milk-field">
              <div className="field-label">{t('milk.title')}</div>
              {milkTypes.length > 3 ? <Chips label={t('milk.title')} {...milkProps} /> : <Segmented label={t('milk.title')} {...milkProps} />}
              <div className="card set-card">
                <Stepper id={`${idPrefix}milkml`} label={t('milk.amount')} value={form.milkMl} onChange={(milkMl) => onChange({ milkMl })} step={10} min={20} max={400} unit="ml" />
              </div>
            </div>
          </Reveal>
          <div className="field">
            <div className="field-label">{t('dosing.label')}</div>
            <Segmented label={t('dosing.label')} value={form.dosing} onChange={(dosing) => onChange({ dosing })}
              options={[{ id: 'single', label: t('dosing.single') }, { id: 'timed', label: t('dosing.timed') }]} />
          </div>
        </div>
      </Sheet>
    </>
  );
}
