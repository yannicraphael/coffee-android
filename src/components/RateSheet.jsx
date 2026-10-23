// Zweiter Schritt der Erfassung: Bezug nach dem Probieren bewerten (Regler, Note, Tags, Notiz)
// und den Hinweis für den nächsten Bezug sehen und übernehmen.
import { useEffect, useState } from 'react';
import Sheet from './Sheet.jsx';
import Chips from './Chips.jsx';
import RatingPicker from './RatingPicker.jsx';
import BalanceSlider from './BalanceSlider.jsx';
import CheckPanel from './CheckPanel.jsx';
import InfoLink from './InfoLink.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { TASTE_TAGS } from '../data/model.js';
import { checkShot, dialInAdvice } from '../data/coffee.js';

export default function RateSheet({ shot, data, previous, onClose, onSave, onPlan, goTo }) {
  const { t } = useI18n();
  const [form, setForm] = useState({ rating: null, balance: null, tags: [], note: '' });
  const [issues, setIssues] = useState(null);

  useEffect(() => {
    if (shot) setForm({ rating: shot.rating ?? null, balance: shot.balance ?? null, tags: shot.tags || [], note: shot.note || '' });
    setIssues(null);
  }, [shot?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (value) => { setIssues(null); setForm((f) => ({ ...f, [key]: value })); };
  const machine = shot && data.devices.find((d) => d.id === shot.machineId);
  const tempRange = machine?.params?.temperature || null;
  const tips = shot ? dialInAdvice({ tags: form.tags, balance: form.balance, time: shot.time, dose: shot.dose, out: shot.yield, recipe: data.recipe, temperature: shot.temperature, tempRange }) : [];
  const actionable = tips.find((x) => x.action);

  const save = () => {
    if (!form.rating) return;
    const found = checkShot({ ...shot, ...form }, { recipe: data.recipe, previous }).filter((i) => ['highNeg', 'lowPos', 'balanceTag', 'balanceHigh'].includes(i.type));
    if (found.length && !issues) return setIssues(found);
    onSave(form, actionable);
  };

  return (
    <Sheet open={Boolean(shot)} title={t('rate.title')} onClose={onClose}
      footer={issues ? null : (
        <button type="button" className={`btn primary big ${form.rating ? '' : 'pending'}`} disabled={!form.rating} onClick={save}>
          {form.rating ? t('rate.save') : t('shot.ratingMissing')}
        </button>
      )}>
      {shot && (
        <div className="form">
          <p className="muted small">{t('rate.hint')}</p>
          <div className="field-label">{t('balance.title')} <InfoLink goTo={goTo} chapter="troubleshooting" label={t('knowledge.why')} /></div>
          <BalanceSlider value={form.balance} onChange={set('balance')} />
          <div className="field-label">{t('shot.rating')}</div>
          <RatingPicker value={form.rating} onChange={set('rating')} />
          <div className="field-label">{t('shot.taste')}</div>
          <Chips multiple label={t('shot.taste')} value={form.tags} onChange={set('tags')} options={TASTE_TAGS.map((id) => ({ id, label: t(`tag.${id}`) }))} />
          {tips.length > 0 && (
            <aside className="advice" aria-live="polite">
              <div className="advice-head">{t('shot.nextShot')} <span className="tag-rule">{t('common.ruleOfThumb')}</span></div>
              <ul>{tips.map((tip) => <li key={tip.key}>{t(tip.key, tip.vars)}</li>)}</ul>
              <InfoLink goTo={goTo} chapter="troubleshooting" />
            </aside>
          )}
          <label className="field-label" htmlFor="rate-note">{t('shot.note')}</label>
          <textarea id="rate-note" rows={2} value={form.note} onChange={(e) => set('note')(e.target.value)} placeholder={t('shot.notePh')} />
          {issues && <CheckPanel issues={issues} rating={form.rating} onFix={() => setIssues(null)} onOk={() => onSave(form, actionable)} />}
        </div>
      )}
    </Sheet>
  );
}
