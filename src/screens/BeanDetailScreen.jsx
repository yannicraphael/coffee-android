// Bohnen-Seite (Lesen): alles zu einer Bohne an einem Ort. Frische, Vorrat, Rezept, beste Bezüge,
// Mahlgrad über Ruhezeit, Wiederholbarkeit, Tendenzen und Röstungen. Ersetzt den früheren Tab «Auswertung».
// Eigene Ebene: die Android-Zurücktaste schliesst sie (pushLayer). «Bearbeiten» öffnet das Formular-Sheet.
import { useEffect, useMemo, useRef, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import GrindChart from '../components/GrindChart.jsx';
import Repeatability from '../components/Repeatability.jsx';
import BeanProfile from '../components/BeanProfile.jsx';
import BatchSheet from '../components/BatchSheet.jsx';
import { RoastBeans } from '../components/RoastScale.jsx';
import { balanceKey } from '../components/BalanceSlider.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { pushLayer } from '../platform/backStack.js';
import { currentBatch, daysSince, formatRatio, freshness, parseDate, roastGroup, stockLeft, sweetSpotFrom, sweetSpotUntil, tempLabel } from '../data/coffee.js';
import { bestShot } from '../data/profile.js';
import { filterShots, roastsWithCounts, topShots } from '../data/beanStats.js';
import { joinParts } from '../data/format.js';
import Chips from '../components/Chips.jsx';
import { REBUY, shopHref, stockLow } from '../data/extras.js';
// In der APK öffnet Capacitor fremde Adressen beim normalen Antippen im Browser des Handys (target _blank würde dort nichts tun).
import { isNative } from '../platform/native.js';

const fmt = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

export default function BeanDetailScreen({ bean, data, actions, me, goTo, onEdit, onBack }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [person, setPerson] = useState('all');
  const [batchOpen, setBatchOpen] = useState(false);

  // Zurücktaste: Seite schliessen (offene Sheets darüber zuerst, die melden sich später an).
  const backRef = useRef(onBack);
  backRef.current = onBack;
  useEffect(() => {
    window.scrollTo(0, 0);
    return pushLayer(() => backRef.current());
  }, []);

  const own = useMemo(() => data.shots.filter((s) => s.beanId === bean.id), [data.shots, bean.id]);
  const shots = filterShots(own, { person });
  const rated = shots.filter((s) => s.rating);
  // Mahlgrad-Kurve: nur Bezüge mit bekanntem Röstdatum (ohne Datum keine Tage seit Röstung).
  const charted = rated.filter((s) => s.daysSinceRoast != null);
  const top = topShots(shots);
  const best = bestShot(own); // fürs Rezept zählen alle Bezüge, unabhängig vom Filter
  const rec = bean.recipe;
  const sameAsBest = rec && best && rec.grind === best.grind && rec.time === best.time && (rec.temperature || 0) === (best.temperature || 0) && rec.dose === best.dose && rec.yield === best.yield;

  const cur = currentBatch(bean);
  const group = roastGroup(bean.roastLevel);
  const days = cur ? daysSince(cur.roastDate) : null;
  const level = freshness(days, group);
  const shortDate = (d) => d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });
  const freshExtra = !cur || bean.archived ? null
    : level === 'young' || level === 'resting' ? t('fresh.sweetFrom', { date: shortDate(sweetSpotFrom(cur.roastDate, group)) })
      : level === 'sweet' ? t('bean.sweetUntil', { date: shortDate(sweetSpotUntil(cur.roastDate, group)) }) : null;
  const stock = cur && !bean.archived ? stockLeft(cur, data.shots, data.recipe?.dose) : null;
  const roasts = roastsWithCounts(bean, data.shots);
  const low = stockLow(bean, data.shots, data.recipe?.dose);
  const shop = shopHref(bean.shopUrl);

  const startShot = () => goTo('shot', { useBean: bean.id });

  return (
    <div className="stack bean-page">
      <div className="page-head">
        <button type="button" className="icon-btn" aria-label={t('bean.back')} onClick={onBack}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <h2 className="page-title">{bean.name}</h2>
        <button type="button" className="link-btn page-action" onClick={onEdit}>{t('common.edit')}</button>
      </div>

      <section className="card bean-facts">
        {level && !bean.archived && (
          <p className={`fresh-line fresh-${level}`}>
            <span className="badge-dot" aria-hidden="true" />
            <span className="num-line">{joinParts([t('common.days', { n: days }), t(`fresh.${level}.label`), freshExtra])}</span>
          </p>
        )}
        {cur && !cur.roastDate && !bean.archived && <p className="muted">{t('bean.roastUnknown')}</p>}
        <p className="num-line">{joinParts([stock && t('stock.lineLeft', { left: stock.left }), t('beans.shots', { n: own.length })])}</p>
        {low && <p className="bean-low-line">{low.shots === 0 ? t('stock.emptyLong') : t('stock.lowLong', { n: low.shots })}</p>}
        {shop && (
          <a className={`btn ${low ? 'primary' : ''} block`} href={shop} {...(isNative ? {} : { target: '_blank' })} rel="noopener noreferrer">{t('beans.shopOpen')}</a>
        )}
        {(bean.roaster || bean.origin || bean.process) && (
          <p className="muted small">{joinParts([bean.roaster, bean.origin, bean.process && t(`process.${bean.process}`)])}</p>
        )}
        {bean.roastLevel && <RoastBeans level={bean.roastLevel} />}
        {bean.note && <p className="muted small">{bean.note}</p>}
      </section>

      {bean.archived && (
        <div className="info-box archived-note">
          <p>{t('bean.archived')}</p>
          <button type="button" className="btn" onClick={() => { actions.setBeanArchived(bean.id, false); toast(t('toast.beanActive')); }}>{t('beans.reactivate')}</button>
        </div>
      )}

      <section className="card">
        <h3 className="card-title">{t('recipe.title')}</h3>
        {rec ? (
          <p className="num-line">{t('bean.recipeLine', { grind: rec.grind, temp: fmt(rec.temperature ?? 0), time: rec.time, dose: rec.dose, yield: rec.yield })}</p>
        ) : (
          <p className="muted small">{t(best ? 'bean.noRecipe' : 'bean.noRecipeYet')}</p>
        )}
        {!bean.archived && (
          <button type="button" className="btn primary block" onClick={startShot}>{t(rec ? 'bean.useStart' : 'bean.logShot')}</button>
        )}
        {(best && !sameAsBest) || rec ? (
          <div className="row-actions">
            {best && !sameAsBest && (
              <button type="button" className="btn" onClick={() => { actions.setBeanRecipe(bean.id, best); toast(t('recipe.saved')); }}>{t(rec ? 'recipe.replace' : 'recipe.save')}</button>
            )}
            {rec && <button type="button" className="btn ghost" onClick={() => actions.setBeanRecipe(bean.id, null)}>{t('recipe.remove')}</button>}
          </div>
        ) : null}
      </section>

      {!own.length ? (
        <div className="empty small-empty">
          <p>{t('bean.noShots')}</p>
        </div>
      ) : (
        <>
          <FilterBar people={data.people} me={me} person={person} onPerson={setPerson} />

          <section className="card">
            <h3 className="card-title">{t('bean.best')}</h3>
            {top[0] ? (
              <p className="best-line num-line">{t('bean.bestLine', { grind: top[0].grind, dose: top[0].dose, yield: top[0].yield, time: top[0].time, rating: top[0].rating })}</p>
            ) : (
              <p className="muted">{t(person === 'all' ? 'bean.noneRated' : 'bean.noneForFilter')}</p>
            )}
            {top.length > 0 && (
              <ol className="best-list">
                {top.map((s, i) => (
                  <li key={s.id} className={i === 0 ? 'first' : ''}>
                    <span className={`score score-${Math.ceil((s.rating || 0) / 2.5)}`}>{s.rating}</span>
                    <span className="shot-main">
                      <span className="shot-title num-line">{joinParts([t('history.grindN', { n: s.grind }), `${s.dose}→${s.yield} g`, `${s.time} s`])}</span>
                      <span className="shot-meta num-line">
                        {joinParts([formatRatio(s.yield / s.dose), t('history.dayN', { n: s.daysSinceRoast ?? '–' }), tempLabel(s.temperature, t), t(`drink.${s.drink}`)])}
                        {s.balance != null ? ` · ${t(`balance.${balanceKey(s.balance)}`)}` : ''}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="card">
            <h3 className="card-title">{t('bean.grindTitle')}</h3>
            {charted.length >= 2 ? <GrindChart shots={charted} /> : <p className="muted">{t(rated.length >= 2 ? 'bean.chartNoDate' : 'bean.needTwo')}</p>}
            <p className="rule-note"><span className="tag-rule">{t('common.ruleOfThumb')}</span> {t('bean.rule')}</p>
          </section>

          <Repeatability shots={shots} />

          <BeanProfile bean={bean} data={data} shots={shots} showBest={false} title={t('bean.tendency')} className="card" />
        </>
      )}

      <section className="card">
        <h3 className="card-title">{t('rebuy.title')}</h3>
        <Chips label={t('rebuy.title')} value={bean.rebuy || null} onChange={(v) => actions.setBeanField(bean.id, { rebuy: bean.rebuy === v ? null : v })}
          options={REBUY.map((r) => ({ id: r, label: t(`rebuy.${r}`) }))} />
        <p className="muted small">{t('rebuy.hint')}</p>
      </section>

      <section className="card">
        <h3 className="card-title">{t('beans.roasts')}</h3>
        <ul className="roast-list">
          {roasts.map((r) => (
            <li key={r.id} className="num-line">
              {joinParts([r.roastDate ? parseDate(r.roastDate).toLocaleDateString(locale) : t('bean.roastUnknown'), t('beans.shots', { n: r.shots }), r.id === cur?.id && t('bean.current')])}
            </li>
          ))}
        </ul>
        <button type="button" className="btn block" onClick={() => setBatchOpen(true)}>{t('shot.newBatch')}</button>
      </section>

      <BatchSheet open={batchOpen} beanName={bean.name} currency={data.currency} onClose={() => setBatchOpen(false)}
        onAdd={(date, extra) => { actions.addBatch(bean.id, date, undefined, extra); setBatchOpen(false); toast(t('toast.batchAdded')); }} />
    </div>
  );
}
