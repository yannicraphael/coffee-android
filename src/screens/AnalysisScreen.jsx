// Tab «Auswertung» (2026-12-27, ersetzt die Seite «Zahlen» im Verlauf): drei Bereiche.
//  Einstellen: pro Bohne Einstellweg (8), gute Bezüge (9) und Was hat gewirkt (10), Rechnung in data/analysis.js.
//  Geschmack: Note nach Röstalter (11), Ihr zwei (A), Note pro Getränk (B), dazu Notenverlauf, Regler und Vorlieben.
//  Verbrauch: Bilanz, Tassen und Ausgaben pro Monat (Antippen zeigt den Monat, Nr. 13), Packungen und Frische.
import { useEffect, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import Segmented from '../components/Segmented.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { insights } from '../data/insights.js';
import { formatMoney, joinParts } from '../data/format.js';
import { monthlySummary } from '../data/extras.js';
import { costOutlook, cupsPerDay, freshShare, monthlySeries, packDuration, ratingTrend } from '../data/trends.js';
import { goodZone, packPath, pairCompare, ratingByAge, ratingByDrink, whatWorked } from '../data/analysis.js';
import { sortBeansByUse } from '../data/beanStats.js';
import { fullShots } from '../data/quick.js';
import MonthBars from '../components/MonthBars.jsx';
import RatingTrend from '../components/RatingTrend.jsx';
import { AgeCurve, DrinkBars, GoodZone, PackPath, PairCompare, WhatWorked } from '../components/AnalysisCharts.jsx';

export const SECTIONS = ['tune', 'taste', 'use'];

export default function AnalysisScreen({ data, me, intent, clearIntent }) {
  const { t, locale } = useI18n();
  const [person, setPerson] = useState('all');
  const [section, setSection] = useState(intent?.section || 'tune');
  // Bohne für «Einstellen»: vom Auftrag (Bohnen-Seite) oder die zuletzt benutzte.
  const used = sortBeansByUse(data.beans.filter((b) => fullShots(data.shots).some((s) => s.beanId === b.id)), data.shots);
  const [bean, setBean] = useState(intent?.bean || used[0]?.id || 'all');
  useEffect(() => {
    if (!intent) return;
    if (intent.bean) { setBean(intent.bean); setSection('tune'); }
    clearIntent();
  }, [intent, clearIntent]);
  const pickSection = (id) => { setSection(id); window.scrollTo(0, 0); };
  const beanId = bean === 'all' || used.some((b) => b.id === bean) ? bean : used[0]?.id || 'all';
  const finerIsLower = data.devices?.find?.((d) => d.id === data.active?.grinder)?.grind?.finerIsLower !== false;

  const r = insights(data.shots, data.beans, { person });
  const { totals, taste, byRoast, byProcess } = r;
  const nothingYet = !taste && !byRoast.length && !byProcess.length;
  const months = monthlySummary(data.shots, data.beans, { person });
  const names = new Map(data.beans.map((b) => [b.id, b.name]));
  // Diagramme. Jede Person behält ihre Farbe, auch wenn nur eine angezeigt wird.
  const series = data.people.map((p, i) => ({ id: p.id, name: p.name, cls: i === 0 ? 'who-a' : 'who-b' })).filter((p) => person === 'all' || p.id === person);
  const bars = monthlySeries(data.shots, data.beans, { person });
  const stacked = series.filter((s) => bars.some((m) => m.parts[s.id]));
  const perDay = cupsPerDay(data.shots, { person });
  const cost = costOutlook(data.shots, data.beans, { person });
  const trend = ratingTrend(data.shots, { person });
  const pack = packDuration(data.shots, data.beans);
  const fresh = freshShare(data.shots, data.beans, { person });
  const n1 = (v) => v.toLocaleString(locale, { maximumFractionDigits: 1 });
  const weight = (g) => (g >= 1000 ? `${(g / 1000).toLocaleString(locale, { maximumFractionDigits: 2 })} kg` : `${Math.round(g)} g`);
  const split = (of) => (stacked.length > 1 ? ` (${stacked.map((s) => `${s.name} ${of(s.id)}`).join(', ')})` : '');
  const money = (v, partial) => `${formatMoney(v, data.currency)}${partial ? '*' : ''}`;
  const pct = (n, of) => Math.round((n / of) * 100);
  const path = beanId !== 'all' ? packPath(data.shots, { beanId, person, finerIsLower }) : null;
  const zone = beanId !== 'all' ? goodZone(data.shots, { beanId, person }) : null;
  const worked = whatWorked(data.shots, { person, bean: beanId, finerIsLower });
  const age = ratingByAge(data.shots, { person });
  const pair = person === 'all' ? pairCompare(data.shots, data.beans, data.people) : null;
  const drinks = ratingByDrink(data.shots, { person });
  const beanOptions = used.map((b) => ({ id: b.id, label: b.name }));
  // Nr. 13: Die Monatsdetails stehen jetzt in der Zeile über den Balken (Antippen wählt den Monat).
  const monthByKey = new Map(months.map((m) => [m.key, m]));
  const monthOf = (m) => monthByKey.get(`${m.year}-${String(m.month + 1).padStart(2, '0')}`);
  const monthExtra = (m) => {
    const x = monthOf(m);
    if (!x) return '';
    return joinParts([
      x.avgRating != null && t('month.avg', { n: x.avgRating.toLocaleString(locale) }),
      x.topBean && t('month.top', { name: x.topBean.name, n: x.topBeanCount }),
    ]);
  };

  return (
    <div className="stack insights-page">
      <Segmented label={t('ana.sections')} value={section} onChange={pickSection}
        options={SECTIONS.map((id) => ({ id, label: t(`ana.${id}`) }))} />
      <FilterBar people={data.people} me={me} person={person} onPerson={setPerson}
        {...(section === 'tune' ? { bean: beanId, onBean: setBean, beanOptions } : {})} />

      {section === 'tune' && (
        <>
          {path && (
            <section className="card">
              <h3 className="card-title">{t('path.title')}</h3>
              <PackPath path={path} />
            </section>
          )}
          {zone && (
            <section className="card">
              <h3 className="card-title">{t('zone.title')}</h3>
              <GoodZone data={zone} />
            </section>
          )}
          {worked && (
            <section className="card">
              <h3 className="card-title">{t('worked.title')}</h3>
              <WhatWorked rows={worked} />
            </section>
          )}
          {!path && !zone && !worked && <p className="muted">{t('ana.tuneEmpty')}</p>}
        </>
      )}

      {section === 'taste' && (
        <>
          {age && (
            <section className="card">
              <h3 className="card-title">{t('age.title')}</h3>
              <AgeCurve data={age} />
            </section>
          )}
          {pair && (
            <section className="card">
              <h3 className="card-title">{t('pair.title')}</h3>
              <PairCompare rows={pair} people={data.people} />
            </section>
          )}
          {drinks && (
            <section className="card">
              <h3 className="card-title">{t('drinks.title')}</h3>
              <DrinkBars rows={drinks} />
            </section>
          )}

        {trend.length > 0 && (
          <section className="card">
            <h3 className="card-title">{t('trend.title')}</h3>
            <RatingTrend trend={trend} series={series} />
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
          {nothingYet && !age && !pair && !drinks && <p className="muted small">{t('ins.more')}</p>}
        </>
      )}

      {section === 'use' && (
        <>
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

        {bars.length > 0 && (
          <section className="card">
            <h3 className="card-title">{t('cups.title')}</h3>
            {perDay && <p className="small">{t('cups.perDay', { days: perDay.days, avg: n1(perDay.avg) })}{split((id) => n1(perDay.parts[id] || 0))}</p>}
            <MonthBars months={bars} series={stacked} label={t('cups.title')} value={(m, id) => m.parts[id]?.count || 0} axis={n1}
              line={(m) => `${joinParts([t('month.count', { n: m.count }), weight(m.grams)])}${split((id) => m.parts[id]?.count || 0)}${monthExtra(m) ? ` · ${monthExtra(m)}` : ''}`} />
          </section>
        )}

        {cost && (
          <section className="card">
            <h3 className="card-title">{t('cost.title')}</h3>
            <p className="small num-line">{joinParts([
              t('cost.year', { money: money(cost.year, cost.partial) }),
              cost.perYear != null && t('cost.perYear', { money: `${data.currency || 'CHF'} ${cost.perYear}${cost.perYearPartial ? '*' : ''}` }),
            ])}</p>
            <MonthBars months={bars} series={stacked} label={t('cost.title')} value={(m, id) => m.parts[id]?.cost || 0} axis={n1}
              line={(m) => `${money(m.cost, m.costPartial)}${split((id) => (m.parts[id]?.cost || 0).toFixed(2))}`} />
            <p className="muted small">{t('cost.basis')}{cost.partial || cost.perYearPartial || bars.some((m) => m.costPartial) ? ` ${t('month.costPartial')}` : ''}</p>
          </section>
        )}

        {(pack || fresh) && (
          <section className="card">
            <h3 className="card-title">{t('pack.statTitle')}</h3>
            {pack && <p>{t('pack.lasts', { grams: pack.grams, days: pack.days, packs: pack.n })}</p>}
            {fresh && (
              <>
                <div className="taste-bar" role="img" aria-label={t('freshShare.line', { sweet: pct(fresh.sweet, fresh.n), early: pct(fresh.early, fresh.n), late: pct(fresh.late, fresh.n) })}>
                  {fresh.early > 0 && <span className="taste-sour" style={{ flex: fresh.early }}>{pct(fresh.early, fresh.n)}%</span>}
                  {fresh.sweet > 0 && <span className="taste-ok" style={{ flex: fresh.sweet }}>{pct(fresh.sweet, fresh.n)}%</span>}
                  {fresh.late > 0 && <span className="taste-bitter" style={{ flex: fresh.late }}>{pct(fresh.late, fresh.n)}%</span>}
                </div>
                <p className="muted small">{t('freshShare.line', { sweet: pct(fresh.sweet, fresh.n), early: pct(fresh.early, fresh.n), late: pct(fresh.late, fresh.n) })}</p>
                {fresh.late / fresh.n >= 0.3 && <p className="small">{t('freshShare.late')}</p>}
                {fresh.early / fresh.n >= 0.3 && <p className="small">{t('freshShare.early')}</p>}
              </>
            )}
          </section>
        )}
        </>
      )}

      <p className="muted small">{t('profile.basis')}</p>
    </div>
  );
}
