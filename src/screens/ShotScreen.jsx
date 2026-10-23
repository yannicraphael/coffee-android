// Bezug erfassen (oder bearbeiten). Ziel: unter 20 Sekunden, einhändig.
// Werte kommen aus dem letzten Bezug derselben Bohne; Zahlen nur über Stepper.
import { useEffect, useMemo, useRef, useState } from 'react';
import Stepper from '../components/Stepper.jsx';
import Chips from '../components/Chips.jsx';
import RatingPicker from '../components/RatingPicker.jsx';
import BeanPicker from '../components/BeanPicker.jsx';
import BatchSheet from '../components/BatchSheet.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { DRINKS, TASTE_TAGS } from '../data/model.js';
import { batchesOf, dialInAdvice, formatRatio, plausibility, ratio, tempLabel, timeStatus } from '../data/coffee.js';

const FALLBACK_GRIND = 15; // Annahme für den allerersten Bezug ohne Vorlage

function lastShotOf(shots, beanId) {
  return shots.filter((s) => !beanId || s.beanId === beanId).sort((a, b) => b.createdAt - a.createdAt)[0] || null;
}

function templateFor(data, beanId) {
  const last = lastShotOf(data.shots, beanId);
  const anyLast = lastShotOf(data.shots);
  const r = data.recipe;
  return {
    beanId,
    batchId: null, // null = aktuelle (jüngste) Röstung der Bohne
    drink: last?.drink || anyLast?.drink || 'espresso',
    grind: last?.grind ?? anyLast?.grind ?? FALLBACK_GRIND,
    dose: last?.dose ?? r.dose,
    yield: last?.yield ?? Math.round((r.yieldMin + r.yieldMax) / 2),
    time: last?.time ?? r.time,
    temperature: last?.temperature ?? 0,
    rating: null,
    tags: [],
    note: '',
    template: last,
  };
}

export default function ShotScreen({ data, actions, me, editShot, onDone, goTo }) {
  const toast = useToast();
  const { t, locale } = useI18n();
  const ratingRef = useRef(null);
  const lastUse = (id) => lastShotOf(data.shots, id)?.createdAt || 0;
  const activeBeans = useMemo(() => data.beans
    .filter((b) => !b.archived || b.id === editShot?.beanId)
    .sort((a, b) => lastUse(b.id) - lastUse(a.id) || (b.createdAt || 0) - (a.createdAt || 0)),
  [data.beans, data.shots, editShot]); // eslint-disable-line react-hooks/exhaustive-deps

  const startBean = editShot?.beanId || (activeBeans.some((b) => b.id === data.lastBeanId) ? data.lastBeanId : activeBeans[0]?.id) || null;
  const [form, setForm] = useState(() => (editShot ? { ...editShot, template: null } : templateFor(data, startBean)));
  const [noteOpen, setNoteOpen] = useState(Boolean(editShot?.note));
  const [check, setCheck] = useState(null); // offene Plausibilitätsfrage
  const [batchOpen, setBatchOpen] = useState(false);

  // Neue Bohne wurde angelegt, Formular hat noch keine: übernehmen.
  useEffect(() => {
    if (!form.beanId && startBean) setForm(templateFor(data, startBean));
  }, [startBean]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (value) => {
    setCheck(null);
    setForm((f) => ({ ...f, [key]: value }));
  };
  const chooseBean = (id) => {
    if (editShot) return set('beanId')(id);
    setForm((f) => ({ ...templateFor(data, id), rating: f.rating, tags: f.tags, note: f.note }));
  };

  if (!activeBeans.length) {
    return (
      <EmptyState title={t('shot.noBean.title')} text={t('shot.noBean.text')}>
        <button type="button" className="btn primary" onClick={() => goTo('beans', { newBean: true })}>{t('shot.addBean')}</button>
        <button type="button" className="btn" onClick={() => { actions.loadDemo(t); toast(t('toast.demoLoaded')); }}>{t('shot.demo')}</button>
      </EmptyState>
    );
  }

  const bean = data.beans.find((b) => b.id === form.beanId);
  const batches = batchesOf(bean);
  // Beim Erfassen zählt nur die aktuelle (jüngste) Röstung. Ältere sind aufgebraucht und nur noch für Verlauf und Auswertung da.
  const batch = (editShot && batches.find((b) => b.id === editShot.batchId)) || batches[0] || null;
  const grinder = data.devices.find((d) => d.id === (editShot?.grinderId || data.active.grinder));
  const machine = data.devices.find((d) => d.id === (editShot?.machineId || data.active.machine));
  const grind = grinder?.grind || { type: 'stepped', min: 1, max: 60, step: 1 };
  const tempRange = machine?.params?.temperature;
  const r = ratio(form.dose, form.yield);
  const ts = timeStatus(form.time, data.recipe);
  const adviceFor = (f) => dialInAdvice({ tags: f.tags, time: f.time, dose: f.dose, out: f.yield, recipe: data.recipe });
  const tips = form.tags.length ? adviceFor(form) : [];
  const inYieldRange = form.yield >= data.recipe.yieldMin && form.yield <= data.recipe.yieldMax;

  const doSave = () => {
    const { template, ...shot } = form;
    actions.saveShot({
      ...shot,
      grinderId: editShot?.grinderId || data.active.grinder,
      machineId: editShot?.machineId || data.active.machine,
      batchId: batch?.id ?? null,
      authorId: editShot?.authorId || me,
      basketId: editShot?.basketId || data.active.basket,
    });
    const advice = adviceFor(form);
    toast(t(editShot ? 'toast.shotUpdated' : 'toast.shotSaved'), {
      detail: advice[0] ? t('toast.advice', { tip: t(advice[0].key, advice[0].vars) }) : undefined,
    });
    setCheck(null);
    setNoteOpen(false);
    try { navigator.vibrate?.(20); } catch { /* nicht überall verfügbar */ }
    if (editShot) onDone?.();
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!editShot) setForm((f) => ({ ...f, rating: null, tags: [], note: '', template: { ...shot, createdAt: Date.now() } }));
  };

  const save = () => {
    if (!form.rating) {
      toast(t('toast.pickRating'), { tone: 'warn' });
      ratingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const issue = plausibility(form);
    if (issue) setCheck(issue);
    else doSave();
  };

  const fix = () => {
    setCheck(null);
    ratingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="shot-form">
      <section className="field">
        <BeanPicker beans={activeBeans} value={form.beanId} batch={batch} onChange={chooseBean} lastUse={lastUse}
          at={editShot?.createdAt} onNewBean={() => goTo('beans', { newBean: true })}
          onNewBatch={editShot ? null : () => setBatchOpen(true)}
          note={!editShot && form.template
            ? `${t('shot.template', { date: new Date(form.template.createdAt).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) })}${form.template.rating ? t('shot.templateRating', { n: form.template.rating }) : ''}`
            : null} />
        <BatchSheet open={batchOpen} beanName={bean?.name} onClose={() => setBatchOpen(false)}
          onAdd={(date) => {
            actions.addBatch(bean.id, date);
            setBatchOpen(false);
            toast(t('toast.batchAdded'));
          }} />
      </section>

      <section className="field">
        <Chips scroll label={t('shot.drink')} value={form.drink} onChange={set('drink')} options={DRINKS.map((d) => ({ id: d, label: t(`drink.${d}`) }))} />
      </section>

      <section className="field grind-field">
        <Stepper id="grind" label={`${t('shot.grind')} · ${grinder?.name || t('shot.grinderFallback')}`} value={form.grind} onChange={set('grind')}
          step={grind.step || 1} min={grind.min ?? 0} max={grind.max ?? 100} />
      </section>

      <section className="pair">
        <Stepper id="dose" label={t('shot.dose')} value={form.dose} onChange={set('dose')} step={0.1} min={5} max={30} unit="g" />
        <Stepper id="yield" label={t('shot.yield')} value={form.yield} onChange={set('yield')} step={0.5} min={5} max={120} unit="g" />
      </section>

      <div className={`ratio-line ${inYieldRange ? '' : 'off'}`}>
        <span>{t('shot.ratio')} <strong>{formatRatio(r)}</strong></span>
        <span className="muted">{t('shot.recipe', { dose: data.recipe.dose, min: data.recipe.yieldMin, max: data.recipe.yieldMax })}</span>
      </div>

      <section className={tempRange ? 'pair' : 'field'}>
        <Stepper id="time" label={t('shot.time')} value={form.time} onChange={set('time')} step={1} min={5} max={90} unit="s"
          hint={ts === 'fast' ? t('shot.fast') : ts === 'slow' ? t('shot.slow') : ts === 'ok' ? t('shot.inWindow') : ''} />
        {tempRange && (
          <Stepper id="temp" label={t('shot.temp')} value={form.temperature} onChange={set('temperature')} step={1}
            min={tempRange.min} max={tempRange.max} format={(n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0')}
            hint={tempLabel(form.temperature, t)} />
        )}
      </section>

      <section className="field" ref={ratingRef}>
        <div className="field-label">{t('shot.rating')}</div>
        <RatingPicker value={form.rating} onChange={set('rating')} />
      </section>

      <section className="field">
        <div className="field-label">{t('shot.taste')}</div>
        <Chips multiple label={t('shot.taste')} value={form.tags} onChange={set('tags')}
          options={TASTE_TAGS.map((id) => ({ id, label: t(`tag.${id}`) }))} />
      </section>

      {tips.length > 0 && (
        <aside className="advice" aria-live="polite">
          <div className="advice-head">{t('shot.nextShot')} <span className="tag-rule">{t('common.ruleOfThumb')}</span></div>
          <ul>{tips.map((tip) => <li key={tip.key}>{t(tip.key, tip.vars)}</li>)}</ul>
        </aside>
      )}

      <section className="field">
        {noteOpen ? (
          <>
            <label className="field-label" htmlFor="note">{t('shot.note')}</label>
            <textarea id="note" rows={3} value={form.note} onChange={(e) => set('note')(e.target.value)} placeholder={t('shot.notePh')} />
          </>
        ) : (
          <button type="button" className="btn ghost" onClick={() => setNoteOpen(true)}>{t('shot.addNote')}</button>
        )}
      </section>

      <div className={`save-bar ${check ? 'checking' : ''}`}>
        {check ? (
          <div className="check-panel" role="alertdialog" aria-labelledby="check-title" aria-describedby="check-text">
            <div className="check-text">
              <strong id="check-title">{t('shot.check.title')}</strong>
              <span id="check-text">
                {t(check.type === 'highNeg' ? 'shot.check.highNeg' : 'shot.check.lowPos', {
                  tags: check.tags.map((x) => t(`tag.${x}`)).join(', '),
                  rating: form.rating,
                })}
              </span>
            </div>
            <div className="check-actions">
              <button type="button" className="btn" onClick={fix}>{t('shot.check.fix')}</button>
              <button type="button" className="btn primary" onClick={doSave}>{t('shot.check.ok')}</button>
            </div>
          </div>
        ) : (
          <>
            {editShot && <button type="button" className="btn" onClick={onDone}>{t('common.cancel')}</button>}
            <button type="button" className={`btn primary big ${form.rating ? '' : 'pending'}`} onClick={save}>
              {form.rating ? t(editShot ? 'shot.saveEdit' : 'shot.saveNew') : t('shot.ratingMissing')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
