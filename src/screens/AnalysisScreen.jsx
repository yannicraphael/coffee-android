// Tab «Auswertung» (2026-12-27, ersetzt die Seite «Zahlen» im Verlauf): drei Bereiche.
//  Einstellen (pro Bohne): 1 Dein Rezept, 2 So reagiert dein Ertrag, 3 Wann kippt der Geschmack, 4 Wie konstant, Einstellweg.
//  Geschmack: 5 Wann eine Packung am besten ist, 6 Temperatur, Welche Bohne wofür, 7 Lohnt sich die Bohne, Ihr zwei, Note pro Getränk.
//  Verbrauch: Bilanz, 8 Was trinken wir, 9 Wann nachbestellen, Tassen oder Franken pro Monat, Packungen und Frische.
// Rechnung in data/analysis.js. Einstellen zählt für den Macher, alles andere für den Trinker (data/who.js).
import { useEffect, useState } from 'react';
import EmptyState from '../components/EmptyState.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Segmented from '../components/Segmented.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { insights } from '../data/insights.js';
import { formatMoney, joinParts } from '../data/format.js';
import { costOutlook, cupsPerDay, freshShare, monthlySeries, packDuration } from '../data/trends.js';
import { beanDrinks, beanValue, drinkCounts, packAge, packPath, pairCompare, ratingByDrink, recipeOf, reorder, steadiness, tasteByRatio, tempByRoast, yieldReaction } from '../data/analysis.js';
import { beanLabels, sortBeansByUse } from '../data/beanStats.js';
import { yieldWindow } from '../data/coffee.js';
import { fullShots } from '../data/quick.js';
import ShareBar from '../components/ShareBar.jsx';
import MonthBars, { Legend } from '../components/MonthBars.jsx';
import { BeanDrinks, DrinkBars, DrinkCounts, PackAge, PackPath, PairCompare, RecipeCard, Steady, TasteRatio, TempRows, ValueRow, YieldReaction } from '../components/AnalysisCharts.jsx';

export const SECTIONS = ['tune', 'taste', 'use'];

export default function AnalysisScreen({ data, me, goTo, intent, clearIntent, keep = null }) {
  const { t, locale } = useI18n();
  // Ohne Auftrag (Tab angetippt): Stand vom letzten Besuch, solange die App offen ist (keep in App.jsx, UM-27Q1-066).
  const last = intent ? null : keep?.analysis;
  const [person, setPerson] = useState(last?.person || 'all');
  const [unit, setUnit] = useState(last?.unit || 'cups'); // Monatsbalken: Tassen oder Geld
  const [chosen, setSection] = useState(intent?.section || last?.section || null); // null = erster Bereich mit Inhalt
  // Bohne für «Einstellen»: vom Auftrag (Bohnen-Seite) oder die zuletzt benutzte.
  const used = sortBeansByUse(data.beans.filter((b) => fullShots(data.shots).some((s) => s.beanId === b.id)), data.shots);
  const [bean, setBean] = useState(intent?.bean || last?.bean || used[0]?.id || 'all');
  useEffect(() => { if (keep) keep.analysis = { person, unit, section: chosen, bean }; }, [keep, person, unit, chosen, bean]);
  useEffect(() => {
    if (!intent) return;
    if (intent.bean) { setBean(intent.bean); setSection('tune'); }
    clearIntent();
  }, [intent, clearIntent]);
  const pickSection = (id) => { setSection(id); window.scrollTo(0, 0); };
  const beanId = bean === 'all' || used.some((b) => b.id === bean) ? bean : used[0]?.id || 'all';
  const finerIsLower = data.devices?.find?.((d) => d.id === data.active?.grinder)?.grind?.finerIsLower !== false;

  const { totals } = insights(data.shots, data.beans, { person });
  // Diagramme. Jede Person behält ihre Farbe, auch wenn nur eine angezeigt wird.
  const series = data.people.map((p, i) => ({ id: p.id, name: p.name, cls: i === 0 ? 'who-a' : 'who-b' })).filter((p) => person === 'all' || p.id === person);
  const bars = monthlySeries(data.shots, data.beans, { person });
  const stacked = series.filter((s) => bars.some((m) => m.parts[s.id]));
  const perDay = cupsPerDay(data.shots, { person });
  const cost = costOutlook(data.shots, data.beans, { person });
  const pack = packDuration(data.shots, data.beans);
  const fresh = freshShare(data.shots, data.beans, { person });
  const n1 = (v) => v.toLocaleString(locale, { maximumFractionDigits: 1 });
  const weight = (g) => (g >= 1000 ? `${(g / 1000).toLocaleString(locale, { maximumFractionDigits: 1 })}\u00a0kg` : `${Math.round(g)}\u00a0g`);
  const money = (v, partial) => `${formatMoney(v, data.currency)}${partial ? '*' : ''}`;
  const money2 = (v) => formatMoney(v, data.currency);
  const path = beanId !== 'all' ? packPath(data.shots, { beanId, person, finerIsLower }) : null;
  const tune = { beanId, person, grinderId: data.active?.grinder, finerIsLower, dose: data.recipe?.dose };
  const one = beanId !== 'all';
  const recipe = one ? recipeOf(data.shots, tune) : null;
  const react = yieldReaction(data.shots, tune);
  const tip = one ? tasteByRatio(data.shots, tune) : null;
  const steady = one ? steadiness(data.shots, tune) : null;
  // Grünes Band wie auf dem Bezug: Fenster für Getränk und Dosis dieser Einstellung (Audit FM-27Q1-014).
  const steadyBand = steady ? yieldWindow(steady.drink, steady.dose, data.recipe) : null;
  const age = packAge(data.shots, { person });
  const temps = tempByRoast(data.shots, data.beans, { person });
  const value = beanValue(data.shots, data.beans, { person });
  const beanFit = beanDrinks(data.shots, data.beans, { person });
  const cups = drinkCounts(data.shots, { person });
  const refill = reorder(data.shots, data.beans, { dose: data.recipe?.dose });
  const tempRange = data.devices?.find?.((d) => d.id === data.active?.machine)?.params?.temperature;
  const shortDate = (d) => d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });
  const pair = person === 'all' ? pairCompare(data.shots, data.beans, data.people) : null;
  const drinks = ratingByDrink(data.shots, { person });
  const labels = beanLabels(used, locale);
  const beanOptions = used.map((b) => ({ id: b.id, label: labels.get(b.id) }));
  // Ohne Wahl öffnet die Auswertung den ersten Bereich mit Inhalt, nicht eine leere Seite (UM-27Q1-065).
  const hasTune = Boolean(recipe || react || tip || steady || path);
  const hasTaste = Boolean(age || temps || value || beanFit || pair || drinks);
  const section = chosen || (hasTune ? 'tune' : hasTaste ? 'taste' : 'use');
  // Nr. 13: Die Monatsdetails stehen jetzt in der Zeile über den Balken (Antippen wählt den Monat).
  const monthExtra = (m) => (m.topBean ? t('month.top', { name: m.topBean.name, n: m.topBeanCount }) : '');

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
      <FilterBar people={data.people} me={me} shots={data.shots} person={person} onPerson={setPerson}
        {...(section === 'tune' ? { bean: beanId, onBean: setBean, beanOptions } : {})} />

      {section === 'tune' && (
        <>
          {recipe && (
            <section className="card line-card">
              <h3 className="card-title line-head">{t('recipe.title')}</h3>
              <RecipeCard r={recipe} />
            </section>
          )}
          {react && (
            <section className="card line-card">
              <h3 className="card-title line-head">{t('react.title')}</h3>
              <YieldReaction data={react} />
            </section>
          )}
          {tip && (
            <section className="card">
              <h3 className="card-title">{t('tip.title')}</h3>
              <TasteRatio data={tip} />
            </section>
          )}
          {steady && (
            <section className="card">
              <h3 className="card-title">{t('steady.title')}</h3>
              <Steady data={steady} {...steadyBand} />
            </section>
          )}
          {path && (
            <section className="card">
              <h3 className="card-title">{t('path.title')}</h3>
              <PackPath path={path} />
            </section>
          )}
          {!hasTune && <EmptyState title={t('ana.few')} text={t('ana.tuneEmpty')} />}
        </>
      )}

      {section === 'taste' && (
        <>
          {age && (
            <section className="card">
              <h3 className="card-title">{t('age.title')}</h3>
              <PackAge data={age} />
            </section>
          )}
          {temps && (
            <section className="card line-card">
              <h3 className="card-title line-head">{t('temp.title')}</h3>
              <TempRows rows={temps} range={tempRange} />
            </section>
          )}
          {beanFit && (
            <section className="card line-card">
              <h3 className="card-title line-head">{t('fit.title')}</h3>
              <BeanDrinks rows={beanFit} />
              <p className="line-foot muted">{t('share.top')}</p>
            </section>
          )}
          {value && (
            <section className="card line-card">
              <h3 className="card-title line-head">{t('value.title')}</h3>
              {value.map((v) => (
                <ValueRow key={v.beanId} title={v.name} sub={t('value.cost', { money: formatMoney(v.cost, data.currency) })} value={`${v.share}\u00a0%`}>
                  <span className="drink-track" aria-hidden="true"><span className="drink-fill" style={{ width: `${v.share}%` }} /></span>
                </ValueRow>
              ))}
              <p className="line-foot muted">{t('share.top')}</p>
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
              <p className="line-foot muted">{t('share.top')}</p>
            </section>
          )}
          {!hasTaste && <EmptyState title={t('ana.few')} text={t('ins.more')} />}
        </>
      )}

      {section === 'use' && (
        <>
        <section className="card line-card">
          <dl className={`value-four ${totals.avgCost == null ? 'three' : ''}`}>
            <div><dt>{t('ins.shots')}</dt><dd>{totals.shots}</dd></div>
            <div><dt>{t('tab.beans')}</dt><dd>{weight(totals.grams)}</dd></div>
            <div><dt>{t('ins.perDay')}</dt><dd>{perDay ? n1(perDay.avg) : '–'}</dd></div>
            {totals.avgCost != null && <div><dt>{t('ins.perShot')}</dt><dd>{money2(totals.avgCost)}</dd></div>}
          </dl>
        </section>

        {cups && (
          <section className="card">
            <h3 className="card-title">{t('cups.what')}</h3>
            <DrinkCounts rows={cups} series={series} />
            <Legend series={series} />
          </section>
        )}

        {refill && (
          <section className="card line-card">
            <h3 className="card-title line-head">{t('refill.title')}</h3>
            {refill.map((x) => (
              <ValueRow key={x.beanId} title={x.name} value={t('refill.empty', { date: shortDate(x.empty) })}
                sub={[t('refill.left', { g: x.left, n: x.cups }), x.roast && t('refill.roast', { date: shortDate(x.roast) })].filter(Boolean).join(' · ')} />
            ))}
          </section>
        )}

        {bars.length > 0 && (
          <section className="card">
            {cost ? (
              <Segmented label={t('month.unit')} value={unit} onChange={setUnit}
                options={[{ id: 'cups', label: t('cups.title') }, { id: 'cost', label: t('cost.title') }]} />
            ) : <h3 className="card-title">{t('cups.title')}</h3>}
            {cost && unit === 'cost' ? (
              <>
                <MonthBars key="cost" months={bars} series={stacked} label={t('cost.title')} value={(m, id) => m.parts[id]?.cost || 0} axis={n1} fmt={money2}
                  total={(m) => money(m.cost, m.costPartial)} />
                <p className="muted small num-line">{joinParts([
                  t('cost.year', { money: money(cost.year, cost.partial) }),
                  cost.perYear != null && t('cost.perYear', { money: `${formatMoney(cost.perYear, data.currency, 0)}${cost.perYearPartial ? '*' : ''}` }),
                ])}</p>
                {(cost.partial || cost.perYearPartial || bars.some((m) => m.costPartial)) && <p className="muted small">{t('month.costPartial')}</p>}
              </>
            ) : (
              <>
                {/* Ohne feste Leerzeichen, damit lange Bohnennamen umbrechen statt rechts hinauszulaufen (F2). */}
                <MonthBars key="cups" months={bars} series={stacked} label={t('cups.title')} value={(m, id) => m.parts[id]?.count || 0} axis={n1}
                  total={(m) => t('month.count', { n: m.count })} extra={(m) => (bars.length > 1 ? [weight(m.grams), monthExtra(m)].filter(Boolean).join(' · ') : '')} />
              </>
            )}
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
