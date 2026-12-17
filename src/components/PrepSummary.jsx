// Getränk, Dosierung der Mühle, Zubereitung und Milch als eine Zeile. Ändern sich selten,
// darum stehen sie nicht mehr als einzelne Felder im Formular, sondern in einem Sheet (✎).
// Mahlzeit (Dosierung «Nach Zeit») bleibt im Formular, weil sie bei jedem Bezug eingestellt wird.
import { useState } from 'react';
import Chips from './Chips.jsx';
import Sheet from './Sheet.jsx';
import Stepper from './Stepper.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { DRINKS, MILK_DRINKS, MILK_FROTH, MILK_FROTH_DEFAULT, MILK_TEMP, MILK_TEMP_DEFAULT, MILK_TYPES } from '../data/model.js';

// Teile der Zusammenfassung (ohne Getränk), z. B. ['Einzeldosis', 'WDT'] oder ['Hafer 140 ml', 'Nach Zeit'].
export function prepParts(form, t) {
  const parts = [];
  if (MILK_DRINKS.includes(form.drink) && form.milkType) parts.push(`${t(`milk.${form.milkType}`)} ${form.milkMl} ml`);
  parts.push(t(form.dosing === 'timed' ? 'dosing.timed' : 'dosing.single'));
  if (form.wdt) parts.push(t('prep.wdt'));
  if (form.leveler) parts.push(t('prep.leveler'));
  return parts;
}

// «60° · Schaum 4» (Temperatur und Schaumstufe der Maschine).
export function milkLevels(s, t) {
  return [s.milkTemp != null && `${s.milkTemp}°`, s.milkFroth != null && t('milk.frothN', { n: s.milkFroth })].filter(Boolean).join(' · ');
}

export default function PrepSummary({ form, onChange, idPrefix = '' }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const isMilk = MILK_DRINKS.includes(form.drink);
  const prep = [form.wdt && 'wdt', form.leveler && 'leveler'].filter(Boolean);
  const parts = prepParts(form, t);
  return (
    <>
      <button type="button" className="prep-summary" onClick={() => setOpen(true)}>
        <span className="prep-drink">{t(`drink.${form.drink}`)}</span>{' '}
        <span className="prep-parts">{parts.join(' · ')}</span>
        <span className="visually-hidden">, {t('prep.edit')}</span>
        <span className="prep-edit" aria-hidden="true">✎</span>
      </button>
      <Sheet open={open} title={t('prep.sheetTitle')} onClose={() => setOpen(false)} closeLabel={t('common.done')}>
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
                options={MILK_TYPES.map((m) => ({ id: m, label: t(`milk.${m}`) }))} />
              <Stepper id={`${idPrefix}milkml`} label={t('milk.amount')} value={form.milkMl} onChange={(milkMl) => onChange({ milkMl })} step={10} min={20} max={400} unit="ml" />
              <div className="pair">
                <Stepper id={`${idPrefix}milktemp`} label={t('milk.temp')} value={form.milkTemp ?? MILK_TEMP_DEFAULT} onChange={(milkTemp) => onChange({ milkTemp })}
                  step={MILK_TEMP.step} min={MILK_TEMP.min} max={MILK_TEMP.max} unit="°C" />
                <Stepper id={`${idPrefix}milkfroth`} label={t('milk.froth')} value={form.milkFroth ?? MILK_FROTH_DEFAULT} onChange={(milkFroth) => onChange({ milkFroth })}
                  step={MILK_FROTH.step} min={MILK_FROTH.min} max={MILK_FROTH.max} />
              </div>
            </div>
          )}
          <div className="field">
            <div className="field-label">{t('dosing.label')}</div>
            <Chips label={t('dosing.label')} value={form.dosing} onChange={(dosing) => onChange({ dosing })}
              options={[{ id: 'single', label: t('dosing.single') }, { id: 'timed', label: t('dosing.timed') }]} />
          </div>
          <div className="field">
            <div className="field-label">{t('prep.title')}</div>
            <Chips multiple label={t('prep.title')} value={prep} onChange={(v) => onChange({ wdt: v.includes('wdt'), leveler: v.includes('leveler') })}
              options={[{ id: 'wdt', label: t('prep.wdt') }, { id: 'leveler', label: t('prep.leveler') }]} />
          </div>
          <p className="muted small">{t('prep.sheetHint')}</p>
        </div>
      </Sheet>
    </>
  );
}
