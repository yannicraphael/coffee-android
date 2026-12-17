// «Zahlen»: Zusatzinformationen aus euren eigenen Bezügen (Bilanz, Sweet Spot, Geschmack, Rhythmus, Vorlieben).
// Öffnet im Verlauf als eigene Ebene (Zurücktaste schliesst sie). Rechnet in data/insights.js, alles aus vorhandenen Daten.
import { useEffect, useRef, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { pushLayer } from '../platform/backStack.js';
import { insights } from '../data/insights.js';
import { formatMoney } from '../data/format.js';

function Bars({ items, max, label }) {
  return (
    <ul className="bars" aria-label={label}>
      {items.map((it) => (
        <li key={it.key} className="bar-col">
          <span className="bar-n num">{it.n || ''}</span>
          <span className="bar-track"><span className={`bar-fill ${it.hot ? 'hot' : ''}`} style={{ height: `${max ? Math.max(it.n ? 6 : 0, (it.n / max) * 100) : 0}%` }} /></span>
          <span className="bar-label">{it.label}</span>
        </li>
      ))}
    </ul>
  );
}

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
  const { totals, sweet, taste, parts, byRoast, byProcess } = r;
  const monday = new Date(2024, 0, 1); // ein Montag, nur für die Namen der Wochentage
  const dayNames = Array.from({ length: 7 }, (_, i) => new Date(monday.getTime() + i * 86400000).toLocaleDateString(locale, { weekday: 'short' }));
  const maxDay = Math.max(...r.weekdays);
  const partRows = ['morning', 'noon', 'evening'].filter((p) => parts[p].avg != null);
  const nothingYet = !sweet && !taste && !byRoast.length && !byProcess.length;
  const pct = (n, of) => Math.round((n / of) * 100);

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
        <div className="kpis kpis-4">
          <div className="kpi"><span className="kpi-num num">{totals.shots}</span><span className="kpi-label">{t('ins.shots')}</span></div>
          <div className="kpi"><span className="kpi-num num">{totals.grams >= 1000 ? `${(totals.grams / 1000).toLocaleString(locale, { maximumFractionDigits: 1 })}\u00a0kg` : `${totals.grams}\u00a0g`}</span><span className="kpi-label">{t('ins.beansUsed')}</span></div>
          <div className="kpi"><span className="kpi-num num">{totals.avgRating ?? '–'}</span><span className="kpi-label">{t('bean.kpi.avg')}</span></div>
          <div className="kpi"><span className="kpi-num num">{totals.avgCost != null ? totals.avgCost.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '–'}</span><span className="kpi-label">{t('ins.perShot', { cur: data.currency || 'CHF' })}</span></div>
        </div>
        {totals.cost != null && <p className="muted small num-line">{t('ins.costTotal', { money: `${formatMoney(totals.cost, data.currency)}${totals.costPartial ? '*' : ''}` })}{totals.costPartial ? ` ${t('month.costPartial')}` : ''}</p>}
        <p className="muted small">{t('ins.streakLine', { c: r.streak.current, l: r.streak.longest })}</p>
        <p className="muted small">{t('ins.days', { n: r.streak.days })}</p>
      </section>

      {sweet && (
        <section className="card">
          <h3 className="card-title">{t('ins.sweet')}</h3>
          <p className="num-line"><strong>{sweet.dose} g → {sweet.yield} g{sweet.ratio ? ` (1:${sweet.ratio})` : ''} · {sweet.time} s</strong></p>
          <p className="muted small">{t('ins.sweetHint', { n: sweet.n })}</p>
        </section>
      )}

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

      {totals.shots >= 7 && (
        <section className="card">
          <h3 className="card-title">{t('ins.rhythm')}</h3>
          <Bars label={t('ins.rhythm')} max={maxDay} items={r.weekdays.map((n, i) => ({ key: i, n, label: dayNames[i], hot: n === maxDay && n > 0 }))} />
          {partRows.length > 0 && (
            <ul className="tip-list">
              {partRows.map((p) => <li key={p}>{t(`ins.part.${p}`, { avg: parts[p].avg, n: parts[p].rated })}</li>)}
            </ul>
          )}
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

      {(r.topBean || r.topDrink) && (
        <section className="card">
          <h3 className="card-title">{t('ins.fav')}</h3>
          {r.topBean && <p>{t('ins.favBean', { name: r.topBean.name, n: r.topBeanCount })}</p>}
          {r.topDrink && <p>{t('ins.favDrink', { name: t(`drink.${r.topDrink}`), n: r.topDrinkCount })}</p>}
        </section>
      )}

      {nothingYet && <p className="muted small">{t('ins.more')}</p>}
      <p className="muted small">{t('profile.basis')}</p>
    </div>
  );
}
