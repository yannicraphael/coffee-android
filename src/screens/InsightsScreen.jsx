// «Zahlen»: Zusatzinformationen aus euren eigenen Bezügen (Bilanz, Geschmack, Vorlieben, Monate).
// Öffnet im Verlauf als eigene Ebene (Zurücktaste schliesst sie). Rechnet in data/insights.js, alles aus vorhandenen Daten.
import { useEffect, useRef, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { pushLayer } from '../platform/backStack.js';
import { insights } from '../data/insights.js';
import { formatMoney, joinParts } from '../data/format.js';
import { monthlySummary } from '../data/extras.js';

const MONTHS_SHOWN = 3; // die neuesten Monate offen, ältere eingeklappt

export default function InsightsScreen({ data, me, onBack }) {
  const { t, locale } = useI18n();
  const [person, setPerson] = useState('all');
  const backRef = useRef(onBack);
  backRef.current = onBack;
  useEffect(() => {
    window.scrollTo(0, 0);
    return pushLayer(() => backRef.current());
  }, []);

  const r = insights(data.shots, data.beans, { person });
  const { totals, taste, byRoast, byProcess } = r;
  const nothingYet = !taste && !byRoast.length && !byProcess.length;
  const months = monthlySummary(data.shots, data.beans, { person });
  const names = new Map(data.beans.map((b) => [b.id, b.name]));
  const pct = (n, of) => Math.round((n / of) * 100);

  const month = (m) => {
    const [y, mo] = m.key.split('-').map(Number);
    return (
      <li key={m.key} className="month-card">
        <h4 className="month-name">{new Date(y, mo - 1, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</h4>
        <p className="num-line">{joinParts([
          t('month.count', { n: m.count }),
          m.cost != null && `${formatMoney(m.cost, data.currency)}${m.costPartial ? '*' : ''}`,
          m.avgRating != null && t('month.avg', { n: m.avgRating.toLocaleString(locale) }),
        ])}</p>
        {m.topBean && <p className="muted small">{t('month.top', { name: m.topBean.name, n: m.topBeanCount })}</p>}
        {m.best && <p className="muted small num-line">{t('month.best', { rating: m.best.rating, name: names.get(m.best.beanId) || t('history.deletedBean'), grind: m.best.grind, time: m.best.time })}</p>}
      </li>
    );
  };

  return (
    <div className="stack insights-page">
      <div className="page-head">
        <button type="button" className="icon-btn" aria-label={t('bean.back')} onClick={onBack}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <h2 className="page-title">{t('ins.title')}</h2>
      </div>
      <FilterBar people={data.people} me={me} person={person} onPerson={setPerson} />

      <section className="card">
        <h3 className="card-title">{t('ins.totals')}</h3>
        <div className={`kpis ${totals.avgCost != null ? 'kpis-4' : ''}`}>
          <div className="kpi"><span className="kpi-num num">{totals.shots}</span><span className="kpi-label">{t('ins.shots')}</span></div>
          <div className="kpi"><span className="kpi-num num">{totals.grams >= 1000 ? `${(totals.grams / 1000).toLocaleString(locale, { maximumFractionDigits: 1 })}\u00a0kg` : `${totals.grams}\u00a0g`}</span><span className="kpi-label">{t('ins.beansUsed')}</span></div>
          <div className="kpi"><span className="kpi-num num">{totals.avgRating ?? '–'}</span><span className="kpi-label">{t('bean.kpi.avg')}</span></div>
          {totals.avgCost != null && <div className="kpi"><span className="kpi-num num">{totals.avgCost.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span><span className="kpi-label">{t('ins.perShot', { cur: data.currency || 'CHF' })}</span></div>}
        </div>
        {totals.cost != null && <p className="muted small num-line">{t('ins.costTotal', { money: `${formatMoney(totals.cost, data.currency)}${totals.costPartial ? '*' : ''}` })}{totals.costPartial ? ` ${t('month.costPartial')}` : ''}</p>}
      </section>

      {taste && (
        <section className="card">
          <h3 className="card-title">{t('ins.taste')}</h3>
          <div className="taste-bar" role="img" aria-label={t('ins.tasteLine', taste)}>
            {taste.sour > 0 && <span className="taste-sour" style={{ flex: taste.sour }}>{pct(taste.sour, taste.n)}%</span>}
            {taste.ok > 0 && <span className="taste-ok" style={{ flex: taste.ok }}>{pct(taste.ok, taste.n)}%</span>}
            {taste.bitter > 0 && <span className="taste-bitter" style={{ flex: taste.bitter }}>{pct(taste.bitter, taste.n)}%</span>}
          </div>
          <p className="muted small">{t('ins.tasteLine', taste)}</p>
          {taste.sour / taste.n >= 0.4 && <p className="small">{t('ins.tasteSour')}</p>}
          {taste.bitter / taste.n >= 0.4 && <p className="small">{t('ins.tasteBitter')}</p>}
        </section>
      )}

      {(byRoast.length > 0 || byProcess.length > 0) && (
        <section className="card">
          <h3 className="card-title">{t('ins.likes')}</h3>
          {byRoast.length > 0 && (
            <>
              <div className="field-label">{t('beans.roastLevel')}</div>
              <ul className="rank-rows">{byRoast.map((x) => <li key={x.key}><span>{t(`ins.roast.${x.key}`)}</span><span className="num">{t('ins.avgN', { avg: x.avg, n: x.n })}</span></li>)}</ul>
            </>
          )}
          {byProcess.length > 0 && (
            <>
              <div className="field-label">{t('beans.process')}</div>
              <ul className="rank-rows">{byProcess.map((x) => <li key={x.key}><span>{t(`process.${x.key}`)}</span><span className="num">{t('ins.avgN', { avg: x.avg, n: x.n })}</span></li>)}</ul>
            </>
          )}
          <p className="muted small">{t('ins.likesHint')}</p>
        </section>
      )}

      {months.length > 0 && (
        <section className="card">
          <h3 className="card-title">{t('month.title')}</h3>
          <ul className="month-list">{months.slice(0, MONTHS_SHOWN).map(month)}</ul>
          {months.length > MONTHS_SHOWN && (
            <details>
              <summary className="month-more">{t('month.older', { n: months.length - MONTHS_SHOWN })}</summary>
              <ul className="month-list">{months.slice(MONTHS_SHOWN).map(month)}</ul>
            </details>
          )}
          {months.some((m) => m.costPartial) && <p className="muted small">{t('month.costPartial')}</p>}
        </section>
      )}

      {nothingYet && <p className="muted small">{t('ins.more')}</p>}
      <p className="muted small">{t('profile.basis')}</p>
    </div>
  );
}
