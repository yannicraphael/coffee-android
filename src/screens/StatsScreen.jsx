// Auswertung V1: beste Einstellungen je Bohne und Mahlgrad über die Ruhezeit.
import { useMemo, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import GrindChart from '../components/GrindChart.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { formatRatio, tempLabel } from '../data/coffee.js';
import { joinParts } from '../data/format.js';
import Repeatability from '../components/Repeatability.jsx';
import { balanceKey } from '../components/BalanceSlider.jsx';

function best(shots, n = 3) {
  return [...shots].sort((a, b) => (b.rating || 0) - (a.rating || 0) || b.createdAt - a.createdAt).slice(0, n);
}

export default function StatsScreen({ data, goTo }) {
  const { t } = useI18n();
  const beansWithShots = useMemo(() => {
    const last = (id) => Math.max(0, ...data.shots.filter((s) => s.beanId === id).map((s) => s.createdAt));
    return data.beans.filter((b) => data.shots.some((s) => s.beanId === b.id)).sort((a, b) => last(b.id) - last(a.id));
  }, [data.beans, data.shots]);
  const [beanId, setBeanId] = useState(beansWithShots[0]?.id || null);
  const [person, setPerson] = useState('all');

  if (!beansWithShots.length) {
    return (
      <EmptyState title={t('stats.empty.title')} text={t('stats.empty.text')}>
        <button type="button" className="btn primary" onClick={() => goTo('shot')}>{t('stats.logShot')}</button>
      </EmptyState>
    );
  }

  const current = beansWithShots.some((b) => b.id === beanId) ? beanId : beansWithShots[0].id;
  const shots = data.shots.filter((s) => s.beanId === current && s.rating && (person === 'all' || s.authorId === person));
  const top = best(shots);
  const avg = shots.length ? shots.reduce((a, s) => a + (s.rating || 0), 0) / shots.length : 0;

  return (
    <div className="stack">
      <FilterBar people={data.people} person={person} onPerson={setPerson} bean={current} onBean={setBeanId}
        beanOptions={beansWithShots.map((b) => ({ id: b.id, label: b.name }))} />

      <div className="kpis">
        <div className="kpi"><span className="kpi-num">{shots.length}</span><span className="kpi-label">{t('stats.shots')}</span></div>
        <div className="kpi"><span className="kpi-num">{avg.toFixed(1)}</span><span className="kpi-label">{t('stats.avg')}</span></div>
        <div className="kpi"><span className="kpi-num">{top[0]?.rating ?? '–'}</span><span className="kpi-label">{t('stats.best')}</span></div>
      </div>

      <section className="card">
        <h2 className="card-title">{t('stats.bestSettings')}</h2>
        {!top.length && <p className="muted">{t('stats.noneForFilter')}</p>}
        <ol className="best-list">
          {top.map((s, i) => (
            <li key={s.id} className={i === 0 ? 'first' : ''}>
              <span className={`score score-${Math.ceil((s.rating || 0) / 2.5)}`}>{s.rating}</span>
              <span className="shot-main">
                <span className="shot-title num-line">{joinParts([t('history.grindN', { n: s.grind }), `${s.dose}→${s.yield} g`, `${s.time} s`])}</span>
                <span className="shot-meta num-line">
                  {joinParts([formatRatio(s.yield / s.dose), t('history.dayN', { n: s.daysSinceRoast }), tempLabel(s.temperature, t), t(`drink.${s.drink}`)])}
                  {s.balance != null ? ` · ${t(`balance.${balanceKey(s.balance)}`)}` : ''}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <Repeatability shots={data.shots.filter((s) => s.beanId === current && (person === 'all' || s.authorId === person))} />

      <section className="card">
        <h2 className="card-title">{t('stats.grindTitle')}</h2>
        {shots.length >= 2 ? <GrindChart shots={shots} /> : <p className="muted">{t('stats.needTwo')}</p>}
        <p className="rule-note"><span className="tag-rule">{t('common.ruleOfThumb')}</span> {t('stats.rule')}</p>
      </section>
    </div>
  );
}
