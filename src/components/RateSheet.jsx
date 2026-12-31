// Zweiter Schritt der Erfassung: Bezug nach dem Probieren bewerten (Note, Regler, Notiz)
// und den Hinweis für den nächsten Bezug sehen und übernehmen.
// Speichern geht, sobald Regler, Schalter «Sauer und bitter zugleich» ODER Note gesetzt ist (Audit 2.13): fürs Einstellen zählt der Regler mehr als die Note.
// Ohne Einleitungstext und mit nur einem «Warum?» (Audit 2026-12-27, Nr. 4).
import { haptic } from '../platform/haptics.js';
import { useEffect, useRef, useState } from 'react';
import { isDirty, useDiscard } from './useDiscard.js';
import { Cup } from './Drawings.jsx';
import Sheet from './Sheet.jsx';
import TasteBlock, { cleanTaste, isMilkDrink } from './TasteBlock.jsx';
import CheckPanel from './CheckPanel.jsx';
import TipList from './TipList.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { checkShot, dialInAdvice, isRated } from '../data/coffee.js';
import { NOTE_MAX } from '../data/model.js';
import { rememberAdvice } from '../data/memory.js';
import { drinkerOf, makerOf } from '../data/who.js';

// onReopen(shot): öffnet das Fenster wieder (für «Rückgängig» nach «Verworfen», FM-27Q1-023).
export default function RateSheet({ shot, data, previous, onClose, onSave, onPlan, goTo, onReopen = null }) {
  const { t } = useI18n();
  const [form, setForm] = useState({ rating: null, balance: null, channel: false, pure: false, note: '' });
  const [issues, setIssues] = useState(null);

  const discard = useDiscard();
  const pending = useRef(null); // { id, form } nach «Verworfen»
  const fromShot = (s) => ({ rating: s.rating ?? null, balance: s.balance ?? null, channel: Boolean(s.channel), pure: Boolean(s.pure), note: s.note || '' });
  useEffect(() => {
    if (shot) setForm(pending.current?.id === shot.id ? pending.current.form : fromShot(shot));
    pending.current = null;
    setIssues(null);
  }, [shot?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const dismiss = () => {
    const was = shot;
    const wasForm = form;
    onClose();
    if (was && onReopen && isDirty(wasForm, fromShot(was))) discard(() => { pending.current = { id: was.id, form: wasForm }; onReopen(was); });
  };

  const set = (key) => (value) => { setIssues(null); setForm((f) => ({ ...f, [key]: value })); };
  const machine = shot && data.devices.find((d) => d.id === shot.machineId);
  const bean = shot && data.beans.find((b) => b.id === shot.beanId);
  const tempRange = machine?.params?.temperature || null;
  // Milchgetränk ohne «Espresso pur probiert»: nur die Note zählt, der Hinweis kommt aus dem Ertrag.
  const clean = shot ? cleanTaste(shot.drink, form) : form;
  const yieldOnly = Boolean(shot) && isMilkDrink(shot.drink) && !form.pure;
  const tips = shot && (!yieldOnly || form.rating) ? rememberAdvice(dialInAdvice({ balance: clean.balance, channel: clean.channel, drink: shot.drink, time: shot.time, dose: shot.dose, out: shot.yield, recipe: data.recipe, temperature: shot.temperature, tempRange, yieldOnly }), { shots: data.shots, shot: { ...shot, ...clean }, data }) : [];
  const actionable = tips.find((x) => x.action);

  // Nur wenn jemand den Kaffee für jemand anderen gemacht hat.
  const forOther = shot && makerOf(shot) !== drinkerOf(shot);
  const maker = forOther ? data.people.find((p) => p.id === makerOf(shot))?.name : null;
  const drinker = forOther ? data.people.find((p) => p.id === drinkerOf(shot))?.name : null;

  const ready = isRated(clean);
  const save = () => {
    if (!ready) return;
    const found = checkShot({ ...shot, ...clean }, { recipe: data.recipe, previous }).filter((i) => ['balanceHigh', 'balanceLow'].includes(i.type));
    if (found.length && !issues) return setIssues(found);
    done();
  };
  const done = () => { haptic.success(); onSave({ ...clean, note: String(clean.note || '').trim().slice(0, NOTE_MAX) }, actionable); };

  return (
    <Sheet open={Boolean(shot)} title={t('rate.title')} onClose={dismiss}
      footer={issues ? null : (
        <button type="button" className={`btn primary big ${ready ? '' : 'pending'}`} disabled={!ready} onClick={save}>
          {ready ? t('rate.save') : t('rate.missing')}
        </button>
      )}>
      {shot && (
        <div className="rate-sheet">
          <div className="rate-what">
            <Cup drink={shot.drink} size={44} />
            <span className="line-main">
              <span className="line-title">{[t(`drink.${shot.drink}`), bean?.name].filter(Boolean).join(' · ')}</span>
              <span className="line-sub">{t('rate.values', { grind: shot.grind, dose: shot.dose, out: shot.yield, time: shot.time })}</span>
              {maker && drinker && <span className="line-sub">{t('who.fromTo', { from: maker, to: drinker })}</span>}
            </span>
          </div>
          <div className="card taste-card"><TasteBlock drink={shot.drink} form={form} set={set} /></div>
          <TipList tips={tips} />
          <div className="field">
            <label className="field-label" htmlFor="rate-note">{t('shot.note')}</label>
            <textarea id="rate-note" rows={2} value={form.note} maxLength={NOTE_MAX} onChange={(e) => set('note')(e.target.value)} placeholder={t('shot.notePh')} />
          </div>
          {issues && <CheckPanel issues={issues} rating={form.rating} onFix={() => setIssues(null)} onOk={done} />}
        </div>
      )}
    </Sheet>
  );
}
