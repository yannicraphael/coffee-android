// Startvorschlag zu Beginn eines Bezugs: dezent, mit "Übernehmen" und "Nein danke".
import { useState } from 'react';
import { useI18n } from '../i18n/i18n.jsx';
import { daysSince, tempLabel } from '../data/coffee.js';

export default function StartSuggestion({ suggestion, bean, batch, onApply, onDismiss }) {
  const { t, locale } = useI18n();
  const [how, setHow] = useState(false);
  const { kind, values, shot, from } = suggestion;
  const fmt = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
  const vars = {
    rating: shot?.rating, grind: values.grind, temp: fmt(values.temperature ?? 0), time: values.time, dose: values.dose, yield: values.yield,
    date: shot ? new Date(shot.createdAt).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) : '',
    name: from?.name,
    why: from ? ['roast', 'origin', 'process', 'roaster', 'variety'].filter((k) => suggestion.matches?.includes(k)).map((k) => t(`start.sim.${k}`)).join(', ') : '',
  };
  const then = shot?.daysSinceRoast;
  const now = batch ? daysSince(batch.roastDate) : null;
  const text = kind === 'rule' ? t(`start.rule.${suggestion.rule}`, vars) : t(`start.${kind}`, vars);
  return (
    <aside className="advice start" aria-live="polite">
      <div className="advice-head">{t(`start.title.${kind}`)} <span className="tag-rule">{t(kind === 'rule' ? 'common.ruleOfThumb' : 'start.sim.suggestion')}</span></div>
      <p>{text}</p>
      {kind !== 'rule' && then != null && now != null && Math.abs(then - now) >= 3 && <p className="muted small">{t('start.day', { d: then, n: now })}</p>}
      {how && <p className="muted small">{t(`start.how.${kind}`)}</p>}
      <div className="row-actions wrap">
        <button type="button" className="btn" onClick={onApply}>{t('start.apply')}</button>
        <button type="button" className="link-btn" onClick={onDismiss}>{t('start.dismiss')}</button>
        <button type="button" className="link-btn" aria-expanded={how} onClick={() => setHow((v) => !v)}>{t('start.how')}</button>
      </div>
    </aside>
  );
}
