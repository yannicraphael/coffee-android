// Tab «Auswertung» (2026-12-27, ersetzt die Seite «Zahlen» im Verlauf): drei Bereiche.
//  Einstellen: pro Bohne Einstellweg (8), gute Bezüge (9) und Was hat gewirkt (10), Rechnung in data/analysis.js.
//  Geschmack: Note nach Röstalter (11), Ihr zwei (A), Note pro Getränk (B), dazu Notenverlauf, Regler und Vorlieben.
//  Verbrauch: Bilanz, Tassen und Ausgaben pro Monat (Antippen zeigt den Monat, Nr. 13), Packungen und Frische.
import { useEffect, useState } from 'react';
import EmptyState from '../components/EmptyState.jsx';
import FilterBar from '../components/FilterBar.jsx';
import RatingBadge from '../components/RatingBadge.jsx';
import { ratingWord } from '../components/ratingText.js';
import Segmented from '../components/Segmented.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { insights } from '../data/insights.js';
import { formatMoney, joinParts } from '../data/format.js';
import { monthlySummary } from '../data/extras.js';
import { costOutlook, cupsPerDay, freshShare, monthlySeries, packDuration, ratingTrend } from '../data/trends.js';
import { goodZone, packPath, pairCompare, ratingByAge, ratingByDrink, whatWorked } from '../data/analysis.js';
import { sortBeansByUse } from '../data/beanStats.js';
import { fullShots } from '../data/quick.js';
import ShareBar from '../components/ShareBar.jsx';
import MonthBars from '../components/MonthBars.jsx';
import RatingTrend from '../components/RatingTrend.jsx';
import { AgeCurve, DrinkBars, GoodZone, PackPath, PairCompare, WhatWorked } from '../components/AnalysisCharts.jsx';

export const SECTIONS = ['tune', 'taste', 'use'];

export default function AnalysisScreen({ data, me, goTo, intent, clearIntent }) {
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
  const weight = (g) => (g >= 1000 ? `${(g / 1000).toLocaleString(locale, { maximumFractionDigits: 1 })}\u00a0kg` : `${Math.round(g)}\u00a0g`);
  const money = (v, partial) => `${formatMoney(v, data.currency)}${partial ? '*' : ''}`;
  const money2 = (v) => v.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const word = (avg) => ratingWord(t, Math.round(avg));
  // Teile einer Karte «Was am besten schmeckt»: Name, Anzahl, Note als Schild.
  const likes = (title, rows, name) => rows.length > 0 && (
    <>
      <h4 className="line-label">{title}</h4>
      {rows.map((x) => (
        <div key={x.key} className="line-row flat">
          <span className="line-main"><span className="line-title">{name(x.key)}</span><span className="line-sub">{t('beans.shots', { n: x.n })}</span></span>
          <RatingBadge rating={Math.round(x.avg)} />
        </div>
      ))}
    </>
  );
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
      x.avgRating != null && t('month.avg', { word: word(x.avgRating) }),
      x.topBean && t('month.top', { name: x.topBean.name, n: x.topBeanCount }),
    ]);
  };

  if (!data.shots.length) {
    return (
      <EmptyState title={t('ana.empty.title')} text={t('ana.empty.text')}>
        <button type="button" className="btn primary" onClick={() => goTo('shot')}>{t('bean.logShot')}</button>
      </EmptyState>
    );
  }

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
            <section className="card line-card">
              <h3 className="card-title line-head">{t('worked.title')}</h3>
              <WhatWorked rows={worked} />
            </section>
          )}
          {!path && !zone && !worked && <EmptyState title={t('ana.few')} text={t('ana.tuneEmpty')} />}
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
            <section className="card line-card">
              <h3 className="card-title line-head">{t('drinks.title')}</h3>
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
            <ShareBar parts={[
              { label: t('balance.m2'), n: taste.sour, tone: 'sour' },
              { label: t('balance.z'), n: taste.ok, tone: 'ok' },
              { label: t('balance.p2'), n: taste.bitter, tone: 'bitter' },
            ]} />
            {taste.sour / taste.n >= 0.4 && <p className="small">{t('ins.tasteSour')}</p>}
            {taste.bitter / taste.n >= 0.4 && <p className="small">{t('ins.tasteBitter')}</p>}
          </section>
        )}

        {(byRoast.length > 0 || byProcess.length > 0) && (
          <section className="card line-card">
            <h3 className="card-title line-head">{t('ins.likes')}</h3>
            {likes(t('beans.roastLevel'), byRoast, (k) => t(`ins.roast.${k}`))}
            {likes(t('beans.process'), byProcess, (k) => t(`process.${k}`))}
            <p className="line-foot muted">{t('ins.likesHint')}</p>
          </section>
        )}
          {nothingYet && !age && !pair && !drinks && <EmptyState title={t('ana.few')} text={t('ins.more')} />}
        </>
      )}

      {section === 'use' && (
        <>
        <section className="card line-card">
          <dl className={`value-four ${totals.avgCost == null ? 'three' : ''}`}>
            <div><dt>{t('ins.shots')}</dt><dd>{totals.shots}</dd></div>
            <div><dt>{t('tab.beans')}</dt><dd>{weight(totals.grams)}</dd></div>
            <div><dt>{t('bean.kpi.avg')}</dt><dd>{totals.avgRating != null ? word(totals.avgRating) : '–'}</dd></div>
            {totals.avgCost != null && <div><dt>{t('ins.perShot')}</dt><dd>{money2(totals.avgCost)}</dd></div>}
          </dl>
        </section>

        {bars.length > 0 && (
          <section className="card">
            <h3 className="card-title">{t('cups.title')}</h3>
            <MonthBars months={bars} series={stacked} label={t('cups.title')} value={(m, id) => m.parts[id]?.count || 0} axis={n1}
              total={(m) => t('month.count', { n: m.count })} extra={(m) => (bars.length > 1 ? joinParts([weight(m.grams), monthExtra(m)]) : '')} />
            {perDay && <p className="muted small">{t('cups.perDay', { days: perDay.days, avg: n1(perDay.avg) })}</p>}
          </section>
        )}

        {cost && (
          <section className="card">
            <h3 className="card-title">{t('cost.title')}</h3>
            <MonthBars months={bars} series={stacked} label={t('cost.title')} value={(m, id) => m.parts[id]?.cost || 0} axis={n1} fmt={money2}
              total={(m) => money(m.cost, m.costPartial)} />
            <p className="muted small num-line">{joinParts([
              t('cost.year', { money: money(cost.year, cost.partial) }),
              cost.perYear != null && t('cost.perYear', { money: `${data.currency || 'CHF'} ${cost.perYear}${cost.perYearPartial ? '*' : ''}` }),
            ])}</p>
            {(cost.partial || cost.perYearPartial || bars.some((m) => m.costPartial)) && <p className="muted small">{t('month.costPartial')}</p>}
          </section>
        )}

        {(pack || fresh) && (
          <section className="card">
            <h3 className="card-title">{t('pack.statTitle')}</h3>
            {pack && <p>{t('pack.lasts', { grams: pack.grams, days: pack.days, packs: pack.n })}</p>}
            {fresh && (
              <>
                <ShareBar parts={[
                  { label: t('freshShare.before'), n: fresh.early, tone: 'sour' },
                  { label: t('freshShare.sweet'), n: fresh.sweet, tone: 'ok' },
                  { label: t('freshShare.after'), n: fresh.late, tone: 'bitter' },
                ]} />
                {fresh.late / fresh.n >= 0.3 && <p className="small">{t('freshShare.late')}</p>}
                {fresh.early / fresh.n >= 0.3 && <p className="small">{t('freshShare.early')}</p>}
              </>
            )}
          </section>
        )}
        </>
      )}
    </div>
  );
}
