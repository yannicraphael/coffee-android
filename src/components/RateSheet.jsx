// Zweiter Schritt der Erfassung: Bezug nach dem Probieren bewerten (Regler, Note, Notiz)
// und den Hinweis für den nächsten Bezug sehen und übernehmen.
// Speichern geht, sobald Regler ODER Note gesetzt ist (Audit 2.13): fürs Einstellen zählt der Regler mehr als die Note.
import { haptic } from '../platform/haptics.js';
import { useEffect, useState } from 'react';
import Sheet from './Sheet.jsx';
import RatingPicker from './RatingPicker.jsx';
import BalanceSlider from './BalanceSlider.jsx';
import CheckPanel from './CheckPanel.jsx';
import TipList from './TipList.jsx';
import InfoLink from './InfoLink.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { checkShot, dialInAdvice, isRated } from '../data/coffee.js';

const RATE_HINT_UNTIL = 5;

export default function RateSheet({ shot, data, previous, onClose, onSave, onPlan, goTo }) {
  const { t } = useI18n();
  const [form, setForm] = useState({ rating: null, balance: null, note: '' });
  const [issues, setIssues] = useState(null);

  useEffect(() => {
    if (shot) setForm({ rating: shot.rating ?? null, balance: shot.balance ?? null, note: shot.note || '' });
    setIssues(null);
  }, [shot?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (value) => { setIssues(null); setForm((f) => ({ ...f, [key]: value })); };
  const machine = shot && data.devices.find((d) => d.id === shot.machineId);
  const tempRange = machine?.params?.temperature || null;
  const tips = shot ? dialInAdvice({ balance: form.balance, drink: shot.drink, time: shot.time, dose: shot.dose, out: shot.yield, recipe: data.recipe, temperature: shot.temperature, tempRange }) : [];
  const actionable = tips.find((x) => x.action);

  const ready = isRated(form);
  const save = () => {
    if (!ready) return;
    const found = checkShot({ ...shot, ...form }, { recipe: data.recipe, previous }).filter((i) => ['highNeg', 'lowPos', 'balanceTag', 'balanceHigh'].includes(i.type));
    if (found.length && !issues) return setIssues(found);
    done();
  };
  const done = () => { haptic.success(); onSave(form, actionable); };

  return (
    <Sheet open={Boolean(shot)} title={t('rate.title')} onClose={onClose}
      footer={issues ? null : (
        <button type="button" className={`btn primary big ${ready ? '' : 'pending'}`} disabled={!ready} onClick={save}>
          {ready ? t('rate.save') : t('rate.missing')}
        </button>
      )}>
      {shot && (
        <div className="form">
          {/* Erklärung nur bei den ersten Bewertungen (Audit 2026-12-23, A3); «Warum?» bleibt. */}
          {data.shots.filter(isRated).length < RATE_HINT_UNTIL && <p className="muted small">{t('rate.hint')} {t('rate.needOne')}</p>}
          <div className="field-label">{t('balance.title')} <InfoLink goTo={goTo} chapter="troubleshooting" label={t('knowledge.why')} /></div>
          <BalanceSlider value={form.balance} onChange={set('balance')} />
          <div className="field-label">{t('shot.rating')}</div>
          <RatingPicker value={form.rating} onChange={set('rating')} />
          {tips.length > 0 && (
            <aside className="advice" aria-live="polite">
              <div className="advice-head">{t('shot.nextShot')} <span className="tag-rule">{t('common.ruleOfThumb')}</span></div>
              <TipList tips={tips} />
              <InfoLink goTo={goTo} chapter="troubleshooting" />
            </aside>
          )}
          <label className="field-label" htmlFor="rate-note">{t('shot.note')}</label>
          <textarea id="rate-note" rows={2} value={form.note} onChange={(e) => set('note')(e.target.value)} placeholder={t('shot.notePh')} />
          {issues && <CheckPanel issues={issues} rating={form.rating} onFix={() => setIssues(null)} onOk={done} />}
        </div>
      )}
    </Sheet>
  );
}
