// Bezug erfassen (oder bearbeiten). Ziel: unter 20 Sekunden, einhändig.
// Zweistufig: erst Bezug speichern, nach dem Probieren bewerten (die Bewertung hier ist optional).
// Werte kommen aus dem letzten Bezug derselben Bohne oder aus dem übernommenen Hinweis; Zahlen nur über Stepper.
// Drei Karten, Reihenfolge wie an der Maschine: Bohne und Getränk, Einstellungen, Ertrag (Messwert). Danach Bewertung und Notiz.
// Der Ertrag ist vorbelegt, gilt aber erst als gewogen, wenn du ihn berührst (yieldTouched).
import { exportFile } from '../components/exportFile.js';
import { useToday } from '../components/useToday.js';
import Icon from '../components/Icon.jsx';
import { ratingWord } from '../components/ratingText.js';
import { haptic } from '../platform/haptics.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import Stepper from '../components/Stepper.jsx';
import TasteBlock, { cleanTaste, isMilkDrink } from '../components/TasteBlock.jsx';
import BeanPicker from '../components/BeanPicker.jsx';
import BatchSheet from '../components/BatchSheet.jsx';
import CheckPanel from '../components/CheckPanel.jsx';
import { isDirty, useDiscard } from '../components/useDiscard.js';
import RateSheet from '../components/RateSheet.jsx';
import CoachLine from '../components/CoachLine.jsx';
import PrepSummary from '../components/PrepSummary.jsx';
import Reveal from '../components/Reveal.jsx';
import { startText } from '../components/startText.js';
import ChangeLine, { signed, useLeverText } from '../components/ChangeLine.jsx';
import TipList from '../components/TipList.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FoldRow from '../components/FoldRow.jsx';
import DateField from '../components/DateField.jsx';
import Chips from '../components/Chips.jsx';
import { clockText, inFuture, withClock, withDay } from '../data/shotTime.js';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { MILK_DRINKS, MILK_TYPES, NOTE_MAX } from '../data/model.js';
import { planAfterRating } from '../data/plan.js';
import { rememberAdvice } from '../data/memory.js';
import { applyAction, batchesOf, changedLevers, checkShot, sameDrinkGroup, sameGrinder, daysSince, toIso, todayIso, dialInAdvice, formatRatio, freshness, isRated, ratio, roastGroup, yieldStatus, yieldWindow } from '../data/coffee.js';
import { backupDue, backupSnoozeUntil, freshHidden, pickCoach, recentUnrated, startWanted, yieldDrift } from '../data/coach.js';
import { batchInfo } from '../data/batchInfo.js';
import { sortBeansByUse } from '../data/beanStats.js';
import { suggestStart } from '../data/profile.js';
import { fullShots } from '../data/quick.js';
import { cleanWho, drinkerOf, makerOf, usualDrink } from '../data/who.js';
import { useQuickEntry } from '../components/useQuickEntry.js';

const FALLBACK_GRIND = 15; // Annahme für den allerersten Bezug ohne Vorlage

// Mitte des Ertragsfensters, auf ganze Gramm gerundet: Ristretto 18 g → 24 g, Espresso → 41 g.
const midYield = (drink, dose, recipe) => { const w = yieldWindow(drink, dose, recipe); return Math.round((w.lo + w.hi) / 2); };

function lastShotOf(shots, beanId) {
  return shots.filter((s) => !beanId || s.beanId === beanId).sort((a, b) => b.createdAt - a.createdAt)[0] || null;
}

// Vorlage pro Person: dein übliches Getränk (was du zuletzt getrunken hast) mit den Werten deines letzten Bezugs dieser Bohne,
// egal für wen er war. Erst dann der der anderen Person. So bekommt Paloma ihren Flat White und Yannic seinen Espresso.
function templateFor(data, beanId, prefs, me) {
  const mine = me ? data.shots.filter((s) => makerOf(s) === me) : [];
  const usual = me ? usualDrink(data.shots, me, beanId) : null;
  const drink = usual?.drink || lastShotOf(data.shots, beanId)?.drink || lastShotOf(data.shots)?.drink || 'espresso';
  const last = lastShotOf(sameDrinkGroup(mine, drink), beanId) || lastShotOf(mine, beanId) || lastShotOf(data.shots, beanId);
  // Mahlgrad nur von Bezügen der aktiven Mühle: Nach einem Mühlenwechsel passen die alten Stufen nicht mehr (Nr. 15).
  const g = data.active?.grinder;
  const grindFrom = lastShotOf(sameGrinder(mine, g), beanId) || lastShotOf(sameGrinder(data.shots, g), beanId)
    || lastShotOf(sameGrinder(mine, g)) || lastShotOf(sameGrinder(data.shots, g));
  const lastMilk = usual?.milkType ? usual : data.shots.filter((s) => s.milkType).sort((a, b) => b.createdAt - a.createdAt)[0];
  const r = data.recipe;
  // Pläne aus älteren Versionen (Hinweise mit Zeit als Messwert) werden nicht mehr angezeigt.
  const plan = prefs?.next?.beanId === beanId && !String(prefs.next.tipKey).startsWith('advice.bal.') ? prefs.next : null;
  return {
    beanId,
    batchId: null, // null = aktuelle (jüngste) Röstung der Bohne
    drink,
    maker: me,
    drinker: me,
    grind: plan?.grind ?? grindFrom?.grind ?? FALLBACK_GRIND,
    dose: last?.dose ?? r.dose,
    // Ohne passenden Bezug: Mitte des Fensters für dieses Getränk, nicht des Standardrezepts (FM-27Q1-067).
    yield: plan?.yield ?? last?.yield ?? midYield(drink, last?.dose ?? r.dose, r),
    time: plan?.time ?? last?.time ?? r.time,
    temperature: plan?.temperature ?? last?.temperature ?? 0,
    dosing: prefs?.dosing || 'single',
    grindTime: last?.grindTime ?? 8,
    milkType: MILK_TYPES.includes(lastMilk?.milkType) ? lastMilk.milkType : 'whole',
    milkMl: lastMilk?.milkMl ?? 140,
    rating: null,
    balance: null,
    channel: false,
    pure: false,
    note: '',
    template: last,
    plan,
  };
}

// «Zum Bezug ergänzen»: Aus «Nur Verbrauch» wird ein vollständiger Bezug. Was fehlt, kommt aus der Vorlage der Person,
// die den Kaffee gemacht hat; Zeitpunkt, Packung, Dosis und Getränk bleiben.
function completeQuick(data, shot, prefs) {
  const { quick, ...kept } = shot;
  return { ...templateFor(data, shot.beanId, { ...prefs, next: null }, makerOf(shot)), maker: makerOf(shot), drinker: drinkerOf(shot), ...kept, template: null, plan: null };
}

// Werte eines Startvorschlags fürs Formular, ohne unbekannte.
const startFields = (v) => Object.fromEntries(['grind', 'temperature', 'time', 'dose', 'yield'].filter((k) => v[k] != null).map((k) => [k, v[k]]));

// Was beim Wechsel der Vorlage stehen bleibt: Bewertung, Notiz, Dosierung und, wenn du für jemanden machst, Person und Getränk.
const keepOf = (f) => ({
  rating: f.rating, balance: f.balance, note: f.note, channel: f.channel, pure: f.pure, dosing: f.dosing,
  ...(f.maker !== f.drinker ? { maker: f.maker, drinker: f.drinker, drink: f.drink, milkType: f.milkType, milkMl: f.milkMl } : {}),
});

export default function ShotScreen({ data, actions, me, prefs, updatePrefs, editShot, draft = null, onDone, onReopen, leaveRef, goTo, sync, intent, clearIntent, active = true }) {
  const toast = useToast();
  const { t, locale } = useI18n();
  const leverText = useLeverText();
  const ratingRef = useRef(null);
  // Neues Formular und Bearbeiten können gleichzeitig offen sein (App.jsx): eigene Element-IDs fürs Bearbeiten.
  const px = editShot ? 'edit-' : '';
  // Vorlage, Vergleich und Vorschläge kennen nur vollständige Bezüge, nicht «Nur Verbrauch» (data/quick.js).
  const learn = useMemo(() => ({ ...data, shots: fullShots(data.shots) }), [data]);
  const quick = useQuickEntry({ data, actions, me });
  const lastUse = (id) => lastShotOf(data.shots, id)?.createdAt || 0;
  // Gleiche Reihenfolge wie die Bohnenliste, auch bei Gleichstand (FM-27Q1-036).
  const activeBeans = useMemo(() => sortBeansByUse(data.beans.filter((b) => !b.archived || b.id === editShot?.beanId), data.shots),
    [data.beans, data.shots, editShot]);

  // Eine Beispielbohne nur vorwählen, wenn es keine eigene gibt (Audit FM-27Q1-032).
  const firstBean = activeBeans.find((b) => !b.demo) || activeBeans[0];
  const startBean = editShot?.beanId || (activeBeans.some((b) => b.id === data.lastBeanId) ? data.lastBeanId : firstBean?.id) || null;
  const firstForm = () => (editShot?.quick ? completeQuick(learn, editShot, prefs) : editShot
    ? { dosing: 'single', grindTime: 8, milkType: 'whole', milkMl: 140, balance: null, channel: false, ...editShot, maker: makerOf(editShot), drinker: drinkerOf(editShot), rating: editShot.rating ?? null, template: null, plan: null }
    : templateFor(learn, startBean, prefs, me));
  // Beim Bearbeiten: Stand beim Öffnen, um zu erkennen, ob «Abbrechen» etwas verwirft. Nach «Rückgängig» kommt das Getippte (draft) zurück.
  const baseForm = useRef(null);
  if (!baseForm.current) baseForm.current = firstForm();
  const [form, setForm] = useState(() => draft || baseForm.current);
  const [noteOpen, setNoteOpen] = useState(Boolean(editShot?.note));
  const [rateOpen, setRateOpen] = useState(Boolean(editShot && isRated(editShot)));
  const [issues, setIssues] = useState(null); // offene Plausibilitätsfragen
  // Formular versteckt (anderer Tab): Die Frage geht zu, sonst bliebe ihre Ebene für die Zurücktaste offen.
  useEffect(() => { if (!active) setIssues(null); }, [active]);
  const [yieldTouched, setYieldTouched] = useState(Boolean(editShot && !editShot.quick)); // beim Bearbeiten ist der Ertrag schon gewogen
  const [saved, setSaved] = useState(false); // Knopf nach dem Speichern kurz grün
  const savedTimer = useRef(null);
  useEffect(() => () => clearTimeout(savedTimer.current), []);
  const [batchOpen, setBatchOpen] = useState(false);
  const [rating, setRating] = useState(null); // Bezug, der gerade nachträglich bewertet wird
  const [coachOff, setCoachOff] = useState({ beanId: null, kinds: [] }); // mit ✕ ausgeblendet: gilt bis zum nächsten Bezug oder zur nächsten Bohne

  // Neue Bohne wurde angelegt, Formular hat noch keine: übernehmen. Ebenso, wenn die Bohne des Formulars
  // inzwischen gelöscht oder archiviert ist (das Formular bleibt beim Tab-Wechsel offen, siehe App.jsx).
  const formBeanGone = !editShot && Boolean(form.beanId) && !activeBeans.some((b) => b.id === form.beanId);
  useEffect(() => {
    if ((!form.beanId || formBeanGone) && startBean) { setForm(templateFor(learn, startBean, prefs, me)); setYieldTouched(false); }
  }, [startBean, formBeanGone]); // eslint-disable-line react-hooks/exhaustive-deps

  // Hinweis wurde im Verlauf übernommen, während dieses Formular offen blieb.
  const nextKey = prefs?.next ? JSON.stringify(prefs.next) : '';
  const firstNext = useRef(true);
  useEffect(() => {
    if (firstNext.current) { firstNext.current = false; return; }
    if (editShot) return;
    if (!prefs?.next) { // Plan wurde aufgehoben: auch hier wieder vom letzten Bezug ausgehen
      setForm((f) => (f.plan ? { ...templateFor(learn, f.beanId, prefs, me), ...keepOf(f) } : f));
      return;
    }
    if (form.beanId === prefs.next.beanId) setYieldTouched(false);
    setForm((f) => (f.beanId === prefs.next.beanId
      ? { ...templateFor(learn, f.beanId, prefs, me), ...keepOf(f) }
      : f));
  }, [nextKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // In «Mehr» kam eine neue Mühle dazu oder «Wer bist du?» hat gewechselt, während das Formular offen blieb (FM-27Q1-061):
  // Mahlgrad aus Bezügen der neuen Mühle, Person neu. Alles andere bleibt, wie du es eingestellt hast.
  const activeGrinder = data.active?.grinder;
  const firstGrinder = useRef(true);
  useEffect(() => {
    if (firstGrinder.current) { firstGrinder.current = false; return; }
    if (editShot || !form.beanId) return;
    setForm((f) => ({ ...f, grind: templateFor(learn, f.beanId, prefs, me).grind }));
  }, [activeGrinder]); // eslint-disable-line react-hooks/exhaustive-deps
  const firstMe = useRef(true);
  useEffect(() => {
    if (firstMe.current) { firstMe.current = false; return; }
    if (editShot) return;
    setForm((f) => (f.maker === f.drinker ? { ...f, maker: me, drinker: me } : f));
  }, [me]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (value) => {
    setIssues(null);
    setForm((f) => ({ ...f, [key]: value }));
  };
  const chooseBean = (id) => {
    if (editShot) return set('beanId')(id);
    setYieldTouched(false);
    setForm((f) => ({ ...templateFor(learn, id, prefs, me), ...keepOf(f) }));
  };

  // Anderes Getränk, Ertrag noch nicht gewogen und ausserhalb des neuen Fensters: Mitte des neuen Fensters vorbelegen (FM-27Q1-067).
  const changePrep = (patch) => {
    setIssues(null);
    setForm((f) => {
      const next = { ...f, ...patch };
      if (!editShot && !yieldTouched && patch.drink && patch.drink !== f.drink
        && yieldStatus(next.yield, yieldWindow(next.drink, next.dose, data.recipe)) !== 'ok') next.yield = midYield(next.drink, next.dose, data.recipe);
      return next;
    });
  };

  // «Für wen?»: Beim Erfassen kommt das übliche Getränk der Person mit, die trinkt. Die Einstellungen bleiben.
  const chooseWho = (who) => {
    setIssues(null);
    setForm((f) => ({ ...f, ...who, ...(!editShot && who.drinker !== f.drinker ? usualDrink(data.shots, who.drinker, f.beanId) : {}) }));
  };

  // Von der Bohnen-Seite: «Bezug erfassen» lädt diese Bohne, «Als Start verwenden» zusätzlich die Werte des besten Bezugs.
  useEffect(() => {
    if (!intent?.useBean || editShot) return;
    if (activeBeans.some((b) => b.id === intent.useBean)) {
      chooseBean(intent.useBean);
      if (intent.start) setForm((f) => ({ ...f, ...startFields(intent.start), plan: null }));
    }
    clearIntent?.();
  }, [intent]); // eslint-disable-line react-hooks/exhaustive-deps

  const synced = Boolean(sync?.available && prefs?.syncOn && sync?.user);
  const today = useToday();
  const unratedRecent = useMemo(
    () => (editShot ? [] : recentUnrated(data.shots, me, { synced })),
    [data.shots, me, editShot, synced, today], // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (!activeBeans.length) {
    return (
      <EmptyState drawing="bag" title={t('shot.noBean.title')} text={t('shot.noBean.text')}>
        <button type="button" className="btn primary" onClick={() => goTo('beans', { newBean: true })}>{t('shot.addBean')}</button>
        <button type="button" className="btn" onClick={() => { actions.loadDemo(t); toast(t('toast.demoLoaded')); }}>{t('shot.demo')}</button>
      </EmptyState>
    );
  }

  const bean = data.beans.find((b) => b.id === form.beanId);
  const batches = batchesOf(bean);
  // Beim Erfassen zählt nur die aktuelle (jüngste) Röstung. Ältere sind aufgebraucht und nur noch für Verlauf und Auswertung da.
  // Beim Bearbeiten lässt sich die Röstung wählen (FM-27Q1-062). Nach einem Bohnenwechsel gilt die jüngste.
  const batch = (editShot && batches.find((b) => b.id === form.batchId)) || batches[0] || null;
  const whenFuture = Boolean(editShot) && inFuture(form.createdAt);
  const grinder = data.devices.find((d) => d.id === (editShot?.grinderId || data.active.grinder));
  const machine = data.devices.find((d) => d.id === (editShot?.machineId || data.active.machine));
  const grind = grinder?.grind || { type: 'stepped', min: 1, max: 60, step: 1 };
  const tempRange = machine?.params?.temperature;
  const r = ratio(form.dose, form.yield);
  // Milchgetränk ohne pur probierten Espresso: Hinweis nur aus dem Ertrag (cleanTaste räumt den Regler weg).
  const yieldOnlyFor = (f) => isMilkDrink(f.drink) && !f.pure;
  const adviceFor = (f0) => { const f = cleanTaste(f0.drink, f0); return rememberAdvice(dialInAdvice({ balance: f.balance, channel: f.channel, drink: f.drink, dose: f.dose, out: f.yield, recipe: data.recipe, temperature: f.temperature, tempRange, yieldOnly: yieldOnlyFor(f) }),
    { shots: data.shots, shot: { ...editShot, ...f, grinderId: grinder?.id, authorId: editShot?.authorId || me }, data }); };
  const tips = (yieldOnlyFor(form) ? form.rating : form.balance != null || form.channel) ? adviceFor(form) : [];
  const win = yieldWindow(form.drink, form.dose, data.recipe);
  const isMilk = MILK_DRINKS.includes(form.drink);
  const timed = form.dosing === 'timed';
  const previous = lastShotOf(sameGrinder(learn.shots.filter((s) => s.id !== editShot?.id), grinder?.id), form.beanId);
  // Startvorschlag nur bei neuer Bohne/Röstung oder nach einem nicht guten Bezug; «Nein danke» gilt pro Röstung (prefs.startOff).
  const startOff = (b) => updatePrefs({ startOff: { ...(prefs?.startOff || {}), [b.id]: batch?.id ?? 'none' } });
  const suggestion = !editShot && bean && !form.plan
    && startWanted(data.shots, { beanId: bean.id, batchId: batch?.id ?? null, me, off: prefs?.startOff })
    ? suggestStart(bean, { beans: data.beans, shots: data.shots, recipe: data.recipe, me, grind, finerIsLower: grind.finerIsLower !== false, drink: form.drink, grinderId: grinder?.id })
    : null;
  const suggestionNew = suggestion && ['grind', 'temperature', 'time'].some((k) => suggestion.values[k] != null && Number(suggestion.values[k]) !== Number(form[k]));
  const applySuggestion = () => {
    const v = suggestion.values;
    setForm((f) => ({ ...f, ...startFields(v) }));
    startOff(bean);
  };

  // Coach-Zeile: höchstens ein Hinweis (Reihenfolge in data/coach.js). Beim Bearbeiten keiner.
  const freshDays = batch ? daysSince(batch.roastDate) : null;
  const drift = editShot || form.plan ? null : yieldDrift(learn.shots, { beanId: bean?.id, batchId: batch?.id ?? null, me, drink: form.drink, grinderId: grinder?.id, form });
  const driftGrind = drift ? applyAction({ grind: { dir: drift.dir, steps: 1 } }, form, { grind, finerIsLower: grind.finerIsLower !== false }).grind : null;
  const coach = editShot ? null : pickCoach({
    plan: form.plan,
    drift: drift && driftGrind !== form.grind ? drift : null,
    suggestion: suggestionNew ? suggestion : null,
    freshLevel: freshHidden(prefs?.freshOff, bean?.id, batch?.id) ? null : freshness(freshDays, roastGroup(bean?.roastLevel)),
    unratedRecent,
    backupDue: backupDue(prefs, data.shots.length, { synced }),
    dismissed: coachOff.beanId === form.beanId ? coachOff.kinds : [],
  });
  const hideCoach = (kind) => setCoachOff((c) => ({ beanId: form.beanId, kinds: [...(c.beanId === form.beanId ? c.kinds : []), kind] }));
  // Alle Hinweise haben dieselbe Form: Aussage gross, kurzer Grund, ein Knopf, ✕.
  const planLevers = coach?.kind === 'plan' ? changedLevers(previous, form).filter((c) => ['grind', 'temperature', 'time', 'yield', 'dose'].includes(c.key)) : [];
  // Ein geänderter Wert steht mit Namen da, mehrere kurz wie beim Vorschlag: «Stufe 12 · +1 · 25 s».
  const shortValues = (levers) => (levers.length === 1 && levers[0].key !== 'grind' ? leverText(levers[0])
    : levers.map((c) => (c.key === 'grind' ? t('coach.drift', { n: c.to }) : c.key === 'temperature' ? signed(c.to) : c.key === 'time' ? `${c.to}\u00a0s` : `${c.to}\u00a0g`)).join(' · '));
  const rateFrom = coach?.kind === 'rate' && makerOf(coach.shots[0]) !== me ? data.people.find((p) => p.id === makerOf(coach.shots[0]))?.name : null;
  const coachItem = !coach ? null : coach.kind === 'plan' ? {
    kind: 'plan',
    label: t('coach.planL'),
    text: planLevers.length ? shortValues(planLevers) : t(coach.plan.tipKey, coach.plan.tipVars),
    detail: planLevers.length ? [planLevers.map(leverText).join(' · '), t(coach.plan.tipKey, coach.plan.tipVars)] : null,
    action: { label: t('plan.reset'), onClick: () => resetPlan() },
  } : coach.kind === 'drift' ? {
    kind: 'drift',
    label: t(`coach.driftL.${coach.drift.dir}`),
    text: coach.drift.yields.map((y) => `${y}`).join(' → ') + '\u00a0g',
    action: { label: t('coach.drift', { n: driftGrind }), onClick: () => set('grind')(driftGrind) },
  } : coach.kind === 'start' ? {
    kind: 'start',
    ...startText(t, locale, coach.suggestion, batch, data.people),
    action: { label: t('start.apply'), onClick: applySuggestion },
  } : coach.kind === 'fresh' ? {
    kind: 'fresh',
    label: t('coach.freshL'),
    text: t(`coach.fresh.${coach.level}`),
    detail: t(`fresh.${coach.level}.text`),
  } : coach.kind === 'rate' ? {
    kind: 'rate',
    // Hat jemand anderes den Kaffee für dich gemacht, sagt der Hinweis welchen und von wem.
    label: rateFrom ? t('coach.rateFromL') : t('coach.rateL'),
    text: rateFrom ? t('coach.rateFrom', { drink: t(`drink.${coach.shots[0].drink}`), name: rateFrom }) : t('coach.rateV', { n: coach.shots.length }),
    action: { label: t('open.rate'), onClick: () => setRating(coach.shots[0]) },
  } : {
    kind: 'backup',
    label: t('coach.backupL'),
    text: synced
      ? (prefs.lastBackupAt ? t('backup.synced.ago', { n: daysSince(toIso(new Date(prefs.lastBackupAt))) }) : t('backup.synced.never'))
      : (prefs.lastBackupAt ? t('backup.ago', { n: daysSince(toIso(new Date(prefs.lastBackupAt))) }) : t('backup.never')),
    // Öffnet gleich das Teilen-Menü wie «Sicherung speichern», nicht nur die Liste «Mehr».
    action: { label: t('backup.now'), onClick: () => exportFile('json', { data, prefs, t, locale, updatePrefs, toast }) },
  };
  // ✕: Plan und Bewerten bis zum nächsten Bezug ausblenden; Frische für diese Packung (prefs.freshOff);
  // Startvorschlag = «Nein danke» für diese Röstung; Backup = später.
  const dismissCoach = !coachItem ? null
    : coachItem.kind === 'start' ? () => startOff(bean)
    : coachItem.kind === 'fresh' ? () => updatePrefs({ freshOff: { ...(prefs?.freshOff || {}), [bean.id]: batch.id } })
    : coachItem.kind === 'backup' ? () => updatePrefs({ backupSnooze: backupSnoozeUntil({ synced }) })
    : () => hideCoach(coachItem.kind);

  const doSave = () => {
    const { template, plan, ...shot } = cleanTaste(form.drink, form);
    // Eine Notiz aus Leerzeichen ist keine Notiz (FM-27Q1-074).
    shot.note = String(shot.note || '').trim().slice(0, NOTE_MAX);
    // Milchtemperatur und Schaumstufe gibt es nicht mehr (manuell geschäumt): auch bei alten Bezügen beim Speichern weg.
    delete shot.milkTemp; delete shot.milkFroth;
    if (!isMilk) { delete shot.milkType; delete shot.milkMl; }
    if (!timed) delete shot.grindTime;
    const full = {
      ...shot,
      grinderId: editShot?.grinderId || data.active.grinder,
      machineId: editShot?.machineId || data.active.machine,
      batchId: batch?.id ?? null,
      authorId: editShot?.authorId || me,
      basketId: editShot?.basketId || data.active.basket,
    };
    actions.saveShot(cleanWho(full));
    // Mit Bewertung entsteht der Plan für den nächsten Bezug automatisch, wie im Bewerten-Sheet.
    // Beim Bearbeiten nur, wenn sich der Regler geändert hat.
    const tip = isRated(form) ? adviceFor(form).find((x) => x.action) : null;
    const rerated = !editShot || (editShot.balance ?? null) !== (form.balance ?? null) || Boolean(editShot.channel) !== Boolean(form.channel);
    const next = rerated ? planAfterRating({ shots: data.shots, shot: full, tip, data, me, current: prefs?.next }) : undefined;
    updatePrefs({ dosing: form.dosing, ...(next !== undefined ? { next } : {}) });
    toast(t(editShot ? 'toast.shotUpdated' : 'toast.shotSaved'), {
      detail: next ? t('toast.planSaved') : undefined,
    });
    setIssues(null);
    setNoteOpen(false);
    haptic.success();
    if (editShot) onDone?.();
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!editShot) {
      setSaved(true);
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setSaved(false), 1100);
      setRateOpen(false);
      setYieldTouched(false);
      setCoachOff({ beanId: null, kinds: [] });
      setForm((f) => ({ ...f, rating: null, balance: null, channel: false, pure: false, note: '', plan: null, template: { ...shot, createdAt: Date.now() },
        // Der nächste ist wieder für dich, mit deinem üblichen Getränk.
        ...(f.maker !== me || f.drinker !== me ? { maker: me, drinker: me, ...usualDrink(data.shots, me, f.beanId) } : {}) }));
    }
  };

  const save = () => {
    if (whenFuture) return;
    const found = checkShot(form, { recipe: data.recipe, previous, yieldTouched });
    if (found.length) setIssues(found);
    else doSave();
  };

  const fix = () => {
    const rateIssue = issues?.some((i) => ['balanceHigh', 'balanceLow'].includes(i.type));
    const yieldIssue = issues?.some((i) => i.type === 'yieldUntouched');
    setIssues(null);
    if (yieldIssue) {
      // Direkt ins Ertragsfeld: Tastatur geht auf, Wert ist markiert, zwei Ziffern genügen.
      const el = document.getElementById(`${px}yield`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
    } else if (rateIssue) {
      setRateOpen(true);
      setTimeout(() => ratingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    }
  };

  const saveRating = (patch, tip) => {
    actions.rateShot(rating.id, patch);
    const next = planAfterRating({ shots: data.shots, shot: { ...rating, ...patch }, tip, data, me, current: prefs?.next });
    if (next !== undefined) updatePrefs({ next });
    toast(t('toast.rated'), { detail: next ? t('toast.planSaved') : undefined });
    setRating(null);
  };

  const resetPlan = () => {
    updatePrefs({ next: null });
    setYieldTouched(false);
    setForm((f) => ({ ...templateFor(learn, f.beanId, { ...prefs, next: null }, me), ...keepOf(f) }));
  };

  const openNote = () => {
    setNoteOpen((v) => !v);
    if (!noteOpen) setTimeout(() => document.getElementById(`${px}note`)?.focus({ preventScroll: true }), 60);
  };

  // «Abbrechen» und Zurücktaste beim Bearbeiten: Wurde etwas geändert, kommt «Verworfen» mit «Rückgängig» wie in den Fenstern (UM-27Q1-027).
  const discard = useDiscard();
  const leave = () => {
    if (editShot && onReopen && isDirty(form, baseForm.current)) {
      const kept = form;
      discard(() => onReopen(editShot, kept));
    }
    onDone?.();
  };
  if (leaveRef) leaveRef.current = leave;

  const grinders = data.devices.filter((d) => d.kind === 'grinder' && !d.retired);
  const offTarget = yieldStatus(form.yield, win) !== 'ok';
  return (
    <div className="shot-form">
      <section className="card line-card">
        <BeanPicker beans={activeBeans} value={form.beanId} batch={batch} onChange={chooseBean} lastUse={lastUse}
          at={editShot ? form.createdAt : undefined} onNewBean={editShot ? null : () => goTo('beans', { newBean: true })}
          onNewBatch={editShot ? null : () => setBatchOpen(true)}
          info={editShot ? [] : batchInfo(t, locale, bean, batch, data.shots, data.recipe)}
          note={!editShot && form.template
            ? `${t('shot.template', { date: new Date(form.template.createdAt).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) })}${form.template.rating ? t('shot.templateRating', { n: ratingWord(t, form.template.rating) }) : ''}`
            : null} />
        <PrepSummary idPrefix={px} form={form} me={me} people={data.people} onWho={chooseWho} onChange={changePrep} />
        {editShot && (
          <FoldRow title={t('shot.when')} value={`${new Date(form.createdAt).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })} · ${clockText(form.createdAt)}`}>
            <label className="field-label" htmlFor="edit-day">{t('shot.whenDate')}</label>
            <DateField id="edit-day" value={toIso(new Date(form.createdAt))} max={todayIso()} showToday={false}
              onChange={(iso) => iso && set('createdAt')(withDay(form.createdAt, iso))} />
            <label className="field-label" htmlFor="edit-clock">{t('shot.whenTime')}</label>
            <input id="edit-clock" type="time" value={clockText(form.createdAt)}
              onChange={(e) => e.target.value && set('createdAt')(withClock(form.createdAt, e.target.value))} />
            {whenFuture && <div className="field-error">{t('shot.whenFuture')}</div>}
            {batches.length > 1 && (
              <>
                <div className="field-label">{t('shot.batch')}</div>
                <Chips label={t('shot.batch')} value={batch?.id} onChange={set('batchId')}
                  options={batches.map((b) => ({ id: b.id, label: b.roastDate ? new Date(`${b.roastDate}T12:00`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) : t('date.unknown') }))} />
              </>
            )}
          </FoldRow>
        )}
      </section>
      <BatchSheet open={batchOpen} beanId={bean?.id} beanName={bean?.name} existing={bean?.batches} currency={data.currency} grams={batches[0]?.grams} price={batches[0]?.price} onClose={() => setBatchOpen(false)} onReopen={() => setBatchOpen(true)}
        onAdd={(date, extra) => {
          actions.addBatch(bean.id, date, undefined, extra);
          setBatchOpen(false);
          toast(t('toast.batchAdded'));
        }} />

      <CoachLine key={coachItem ? `${coachItem.kind}-${form.beanId}` : 'none'} item={coachItem}
        onDismiss={dismissCoach} dismissLabel={coachItem?.kind === 'start' ? t('start.dismiss') : coachItem?.kind === 'fresh' ? t('coach.fresh.dismiss') : coachItem?.kind === 'backup' ? t('backup.later') : null} />

      <section className="card set-card" aria-label={t('shot.settings')}>
        <Stepper big id={`${px}grind`} label={grinders.length > 1 && grinder ? `${t('shot.grind')} · ${grinder.name}` : t('shot.grind')} value={form.grind} onChange={set('grind')}
          step={grind.step || 1} min={grind.min ?? 0} max={grind.max ?? 100} />
        {timed && (
          <Stepper id={`${px}grindtime`} label={t('dosing.time')} value={form.grindTime} onChange={set('grindTime')} step={0.2} min={1} max={40} unit="s" />
        )}
        <div className={tempRange ? 'set-pair' : undefined}>
          <Stepper id={`${px}dose`} label={t('shot.dose')} value={form.dose} onChange={set('dose')} step={0.1} min={5} max={30} unit="g" />
          {tempRange && (
            <Stepper id={`${px}temp`} label={t('shot.temp')} value={form.temperature} onChange={set('temperature')} step={1}
              min={tempRange.min} max={tempRange.max} format={signed} />
          )}
        </div>
        <Stepper id={`${px}time`} label={t('shot.time')} value={form.time} onChange={set('time')} step={1} min={5} max={90} unit="s" />
        {coachItem?.kind !== 'plan' && <ChangeLine prev={previous} cur={form} />}
      </section>

      <section className="card set-card">
        <Stepper big id={`${px}yield`} label={t('shot.yield')} value={form.yield} onChange={set('yield')} step={0.5} min={5} max={120} unit="g"
          describedBy={`${px}yield-state`} onTouch={() => setYieldTouched(true)} />
        <div className="yield-foot" id={`${px}yield-state`}>
          <span className={`weigh ${yieldTouched ? 'done' : ''}`} key={String(yieldTouched)}>
            <Icon name={yieldTouched ? 'check' : 'scale'} size={18} />{t(yieldTouched ? 'shot.weighed' : 'shot.notWeighed')}
          </span>
          <span className="num muted">{formatRatio(r)}</span>
          <span className={`num ${offTarget ? 'off' : 'muted'}`}>{t('shot.window', { min: win.min, max: win.max })}</span>
        </div>
      </section>

      <section className="card line-card" ref={ratingRef}>
        <button type="button" className="line-row rate-toggle" aria-expanded={rateOpen} onClick={() => setRateOpen((v) => !v)}>
          <span className="line-title">{t('shot.rating')}</span>
          <span className="line-value">{form.rating ? ratingWord(t, form.rating) : t('rate.later')}</span>
          <Icon name="down" size={20} className={`line-go turn ${rateOpen ? 'up' : ''}`} />
        </button>
        <Reveal open={rateOpen}><TasteBlock drink={form.drink} form={form} set={set} /></Reveal>
      </section>

      <TipList tips={tips} />

      <section className="card line-card">
        <button type="button" className="line-row note-toggle" aria-expanded={noteOpen} onClick={openNote}>
          <span className="line-title">{t('shot.note')}</span>
          <Icon name={noteOpen ? 'down' : 'plus'} size={20} className={`line-go ${noteOpen ? 'turn up' : ''}`} />
        </button>
        <Reveal open={noteOpen}>
          <div className="note-body">
            <textarea id={`${px}note`} rows={3} aria-label={t('shot.note')} value={form.note} maxLength={NOTE_MAX} onChange={(e) => set('note')(e.target.value)} placeholder={t('shot.notePh')} />
          </div>
        </Reveal>
      </section>

      <div className={`save-bar ${issues ? 'checking' : ''}`}>
        {issues ? (
          <CheckPanel idPrefix={px} issues={issues} rating={form.rating} onFix={fix} onOk={doSave} onClose={() => setIssues(null)} />
        ) : (
          <>
            {editShot && <button type="button" className="btn" onClick={leave}>{t('common.cancel')}</button>}
            {!editShot && bean && (
              <button type="button" className="btn outline quick-btn" aria-label={t('quick.aria', { g: form.dose })} onClick={() => quick({ bean, dose: form.dose, drink: form.drink, maker: form.maker, drinker: form.drinker })}>{t('quick.button', { g: form.dose })}</button>
            )}
            {/* Zeitpunkt in der Zukunft: Knopf gesperrt und sagt warum, wie in den anderen Formularen (UM-27Q1-019). */}
            <button type="button" className={`btn primary big ${saved ? 'saved' : ''}`} disabled={whenFuture} onClick={() => !saved && save()}>
              {saved ? <><Icon name="check" size={20} />{t('shot.saved')}</> : whenFuture ? t('shot.whenFutureBtn') : editShot ? t('shot.saveEdit') : t('shot.saveNew')}
            </button>
          </>
        )}
      </div>

      <RateSheet shot={rating} data={data} previous={null} goTo={goTo} onClose={() => setRating(null)} onReopen={setRating} onSave={saveRating} />
    </div>
  );
}
