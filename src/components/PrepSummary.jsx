// Getränk, Dosierung der Mühle und Milch als eine Zeile (WDT und Leveler seit 2026-12-27 nicht mehr, Nr. 14). Ändern sich selten,
// darum stehen sie nicht mehr als einzelne Felder im Formular, sondern in einem Sheet.
// Mahlzeit (Dosierung «Nach Zeit») bleibt im Formular, weil sie bei jedem Bezug eingestellt wird.
import { useState } from 'react';
import Icon from './Icon.jsx';
import Chips from './Chips.jsx';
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
  return (
    <>
      <button type="button" className="prep-summary" onClick={() => setOpen(true)}>
        <span className="prep-drink">{t(`drink.${form.drink}`)}</span>{' '}
        <span className="prep-parts">{parts.join(' · ')}</span>
        <span className="visually-hidden">, {t('prep.edit')}</span>
        <Icon name="down" size={20} className="prep-edit" />
      </button>
      <Sheet open={open} title={t('prep.sheetTitle')} onClose={() => setOpen(false)}>
        <div className="prep-sheet">
          <div className="field">
            <div className="field-label">{t('shot.drink')}</div>
            <Chips label={t('shot.drink')} value={form.drink} onChange={(drink) => onChange({ drink })}
              options={DRINKS.map((d) => ({ id: d, label: t(`drink.${d}`) }))} />
          </div>
          {isMilk && (
            <div className="field">
              <div className="field-label">{t('milk.title')}</div>
              <Chips label={t('milk.title')} value={form.milkType} onChange={(milkType) => onChange({ milkType })}
                options={milkTypes.map((m) => ({ id: m, label: t(`milk.${m}`) }))} />
              <Stepper id={`${idPrefix}milkml`} label={t('milk.amount')} value={form.milkMl} onChange={(milkMl) => onChange({ milkMl })} step={10} min={20} max={400} unit="ml" />
            </div>
          )}
          <div className="field">
            <div className="field-label">{t('dosing.label')}</div>
            <Chips label={t('dosing.label')} value={form.dosing} onChange={(dosing) => onChange({ dosing })}
              options={[{ id: 'single', label: t('dosing.single') }, { id: 'timed', label: t('dosing.timed') }]} />
          </div>
        </div>
      </Sheet>
    </>
  );
}
