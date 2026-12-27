// Bohnen-Seite (Lesen): alles zu einer Bohne an einem Ort. Frische, Vorrat, Start, beste Bezüge,
// Mahlgrad über Ruhezeit, Wiederholbarkeit, Tendenzen und Röstungen. Ersetzt den früheren Tab «Auswertung».
// Eigene Ebene: die Android-Zurücktaste schliesst sie (pushLayer). «Bearbeiten» öffnet das Formular-Sheet.
import { ratingWord, scoreClass, tasteText } from '../components/ratingText.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import GrindChart from '../components/GrindChart.jsx';
import Repeatability from '../components/Repeatability.jsx';
import BeanProfile from '../components/BeanProfile.jsx';
import { agingCurve } from '../data/profile.js';
import { startText } from '../components/startText.js';
import BatchSheet from '../components/BatchSheet.jsx';
import ShotDetailSheet from '../components/ShotDetailSheet.jsx';
import PackEmptySheet from '../components/PackEmptySheet.jsx';
import { RoastBeans } from '../components/RoastScale.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { pushLayer } from '../platform/backStack.js';
import { currentBatch, daysSince, drinkGroup, formatRatio, sameGrinder, freshness, parseDate, roastGroup, stockLeft, sweetSpotFrom, sweetSpotUntil, tempLabel } from '../data/coffee.js';
import { repeatability, suggestStart } from '../data/profile.js';
import { filterShots, roastsWithCounts, topShots } from '../data/beanStats.js';
import { joinParts } from '../data/format.js';
import Chips from '../components/Chips.jsx';
import { useQuickEntry } from '../components/useQuickEntry.js';
import { REBUY, shopHref, stockLow } from '../data/extras.js';
// In der APK öffnet Capacitor fremde Adressen beim normalen Antippen im Browser des Handys (target _blank würde dort nichts tun).
import { isNative } from '../platform/native.js';

// Kennzahl. Regel für die ganze App: Kachel mit Rahmen und › führt irgendwohin, flache Kachel ist nur Anzeige.
function Kpi({ value, label, onClick, warn = false }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag {...(onClick ? { type: 'button', onClick } : {})} className={`kpi ${onClick ? 'kpi-btn' : ''} ${warn ? 'kpi-warn' : ''}`}>
      <span className="kpi-num num">{value}</span>
      <span className="kpi-label">{label}{onClick && <span className="kpi-go" aria-hidden="true">{'\u00a0'}›</span>}</span>
    </Tag>
  );
}

export default function BeanDetailScreen({ bean, data, actions, me, goTo, onEdit, onBack, onEditShot, backLabel, start: startAt = null }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [person, setPerson] = useState(startAt?.person || 'all');
  const [openId, setOpenId] = useState(startAt?.openShot || null); // Bezug aus «Beste Bezüge»
  const bestRef = useRef(null);
  const roastsRef = useRef(null);
  const [batchOpen, setBatchOpen] = useState(false);
  const [packOpen, setPackOpen] = useState(false);

  // Zurücktaste: Seite schliessen (offene Sheets darüber zuerst, die melden sich später an).
  const backRef = useRef(onBack);
  backRef.current = onBack;
  useEffect(() => {
    window.scrollTo(0, startAt?.scroll || 0);
    return pushLayer(() => backRef.current());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Dieser Stand der Seite, damit «Zurück» genau hier landet.
  const here = (extra) => ({ tab: 'beans', intent: { page: bean.id, person, scroll: window.scrollY, ...extra } });
  const jumpTo = (ref) => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const own = useMemo(() => data.shots.filter((s) => s.beanId === bean.id), [data.shots, bean.id]);
  const shots = filterShots(own, { person });
  const rated = shots.filter((s) => s.rating);
  // Mahlgrad-Kurve: nur Bezüge mit bekanntem Röstdatum (ohne Datum keine Tage seit Röstung).
  const charted = sameGrinder(rated, data.active.grinder).filter((s) => s.daysSinceRoast != null && drinkGroup(s.drink) === 'espresso');
  const top = topShots(shots);

  const grinder = data.devices.find((d) => d.id === data.active.grinder);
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

  // «Nur Verbrauch» für diese Bohne: Standarddosis, Getränk wie dein letzter Kaffee mit ihr.
  const quick = useQuickEntry({ data, actions, me });
  const quickDose = data.recipe?.dose || 18;
  const lastDrink = own.filter((s) => s.authorId === me).sort((a, b) => b.createdAt - a.createdAt)[0]?.drink || 'espresso';
  const startShot = () => goTo('shot', { useBean: bean.id });
  const ratedAll = own.filter((s) => s.rating);
  const avg = ratedAll.length ? Math.round((ratedAll.reduce((a, s) => a + s.rating, 0) / ratedAll.length) * 10) / 10 : null;
  const rep = repeatability(shots);
  // Start für den nächsten Bezug: bester Bezug (zuerst deiner), Mahlgrad ans heutige Bohnenalter angepasst.
  const grind = grinder?.grind || null;
  const start = suggestStart(bean, { beans: data.beans, shots: data.shots, recipe: data.recipe, me, grind, finerIsLower: grind?.finerIsLower !== false, drink: lastDrink, grinderId: data.active.grinder });
  const ownStart = start?.kind === 'own' && !bean.archived ? { values: start.values, ...startText(t, locale, start, cur, data.people) } : null;
  const hasRep = rep.same.length > 0 || rep.doseSd != null;
  const curve = agingCurve(bean, shots, { finerIsLower: grinder?.grind?.finerIsLower !== false, grinderId: data.active.grinder });

  return (
    <div className="stack bean-page">
      <div className="page-head">
        <button type="button" className="icon-btn" aria-label={backLabel || t('bean.back')} onClick={onBack}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <h2 className="page-title">{bean.name}</h2>
        <button type="button" className="icon-btn page-edit" aria-label={t('common.edit')} onClick={onEdit}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></svg>
        </button>
      </div>

      <section className="card bean-facts">
        {level && !bean.archived && (
          <p className={`fresh-line fresh-${level}`}>
            <span className="badge-dot" aria-hidden="true" />
            <span className="num-line">{joinParts([t(`fresh.${level}.label`), freshExtra])}</span>
          </p>
        )}
        {cur && !cur.roastDate && !bean.archived && <p className="muted">{t('bean.roastUnknown')}</p>}
        <div className="kpis kpis-4">
          <Kpi value={days != null && !bean.archived ? days : '–'} label={t('bean.kpi.days')}
            onClick={roasts.length ? () => { roastsRef.current.open = true; jumpTo(roastsRef); } : null} />
          {stock || !cur || bean.archived ? (
            <Kpi value={stock ? `${stock.left}\u00a0g` : '–'} label={t('bean.kpi.stock')} warn={low} onClick={stock ? onEdit : null} />
          ) : (
            // Ohne Packungsgrösse keine leere Kachel, sondern der Weg dorthin (Audit 2026-12-23, B3).
            <button type="button" className="kpi kpi-action" onClick={onEdit}><span className="kpi-label">{t('bean.kpi.stock')}</span><span className="kpi-link">{t('pack.enter')}</span></button>
          )}
          <Kpi value={avg ?? '–'} label={t('bean.kpi.avg')} onClick={avg != null ? () => jumpTo(bestRef) : null} />
          {/* Die Zahl zählt beide Personen, darum öffnet der Verlauf ohne Personen-Filter. */}
          <Kpi value={own.length} label={t('bean.kpi.shots')}
            onClick={own.length ? () => goTo('history', { bean: bean.id, from: here() }) : null} />
        </div>
        {low && <p className="bean-low-line">{low.shots === 0 ? t('stock.emptyLong') : t('stock.lowLong', { n: low.shots })}</p>}
        {shop && (
          <a className={`btn ${low ? 'primary' : ''} block`} href={shop} {...(isNative ? {} : { target: '_blank' })} rel="noopener noreferrer">{t('beans.shopOpen')}</a>
        )}
        {(bean.roaster || bean.origin || bean.process) && (
          <p className="muted small">{joinParts([bean.roaster, bean.origin, bean.process && t(`process.${bean.process}`)])}</p>
        )}
        {bean.roastLevel && <RoastBeans level={bean.roastLevel} />}
        {bean.note && <p className="muted small">{bean.note}</p>}
        {/* Gewählt wird im Sheet «Packung leer?». Archivierte Bohnen haben das Sheet nicht, darum dort direkt hier. */}
        {bean.archived ? (
          <div className="rebuy-row">
            <span className="rebuy-label" id={`rebuy-${bean.id}`}>{t('rebuy.title')}</span>
            <Chips label={t('rebuy.title')} value={bean.rebuy || null} onChange={(v) => actions.setBeanField(bean.id, { rebuy: bean.rebuy === v ? null : v })}
              options={REBUY.map((r) => ({ id: r, label: t(`rebuy.${r}`) }))} />
          </div>
        ) : bean.rebuy && <p className="muted small">{t('rebuy.title')} <strong>{t(`rebuy.${bean.rebuy}`)}</strong></p>}
        {!bean.archived && (
          // Bezug starten gehört zur Bohne, nicht zum Rezept (Audit 2026-12-23, B1). «Packung leer?» = W1.
          <div className="row-actions bean-actions">
            <button type="button" className="btn outline" onClick={startShot}>{t('bean.logShot')}</button>
            {cur && <button type="button" className="btn" aria-label={t('quick.aria', { g: quickDose })} onClick={() => quick({ bean, dose: quickDose, drink: lastDrink })}>{t('quick.button', { g: quickDose })}</button>}
            {/* Nur wenn der Vorrat knapp oder unbekannt ist. Sonst: «+ Neue Röstung» unter «Röstungen». */}
            {(low || !stock) && <button type="button" className={`btn ${low ? 'outline' : ''}`} onClick={() => setPackOpen(true)}>{t('pack.button')}</button>}
          </div>
        )}
      </section>

      {bean.archived && (
        <div className="info-box archived-note">
          <p>{t('bean.archived')}</p>
          <button type="button" className="btn" onClick={() => { actions.setBeanArchived(bean.id, false); toast(t('toast.beanActive')); }}>{t('beans.reactivate')}</button>
        </div>
      )}

      {ownStart && (
        <section className="card">
          <h3 className="card-title">{t('bean.startTitle')}</h3>
          <p className="num-line"><strong>{ownStart.text}</strong></p>
          <p className="muted small">{ownStart.label}</p>
          <button type="button" className="btn" onClick={() => goTo('shot', { useBean: bean.id, start: ownStart.values })}>{t('bean.useStart')}</button>
        </section>
      )}

      {!own.length ? (
        <div className="empty small-empty">
          <p>{t('bean.noShots')}</p>
        </div>
      ) : (
        <>
          <div className="eval-bar">
            <span className="eval-label">{t('bean.eval')}</span>
            <FilterBar people={data.people} me={me} person={person} onPerson={setPerson} />
          </div>

          <section className="card jump-target" ref={bestRef}>
            <h3 className="card-title">{t('bean.best')}</h3>
            {!top[0] && <p className="muted">{t(person === 'all' ? 'bean.noneRated' : 'bean.noneForFilter')}</p>}
            {top.length > 0 && (
              <ol className="best-list">
                {top.map((s, i) => (
                  <li key={s.id} className={i === 0 ? 'first' : ''}>
                    <button type="button" className="best-row" onClick={() => setOpenId(s.id)}>
                    <span className={`score ${scoreClass(s.rating)}`}>{s.rating}</span>
                    <span className="shot-main">
                      <span className="shot-title num-line">{joinParts([t('history.grindN', { n: s.grind }), `${s.dose}→${s.yield} g`, `${s.time} s`])}</span>
                      <span className="shot-meta num-line">
                        {joinParts([formatRatio(s.yield / s.dose), t('history.dayN', { n: s.daysSinceRoast ?? '–' }), tempLabel(s.temperature, t), t(`drink.${s.drink}`)])}
                        {` · ${[ratingWord(t, s.rating), tasteText(t, s)].filter(Boolean).join(' · ')}`}
                      </span>
                    </span>
                    <span className="row-go" aria-hidden="true">›</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="card">
            <h3 className="card-title">{t('bean.grindTitle')}</h3>
            {charted.length >= 2 ? <GrindChart shots={charted} curve={curve} /> : <p className="muted">{t(rated.length >= 2 ? 'bean.chartNoDate' : 'bean.needTwo')}</p>}
          </section>

          <button type="button" className="go-band" onClick={() => goTo('analysis', { bean: bean.id, from: here() })}>
            <span>{t('bean.toAnalysis')}</span>
            <span className="row-go" aria-hidden="true">›</span>
          </button>

          {hasRep && (
            <details className="card fold">
              <summary>{t('repeat.title')}</summary>
              <Repeatability shots={shots} className="fold-body" hideTitle />
            </details>
          )}

          <details className="card fold">
            <summary>{t('bean.tendency')}</summary>
            <BeanProfile bean={bean} data={data} shots={shots} showAging={false} showGrind={false} hideTitle className="fold-body" />
          </details>
        </>
      )}

      <details className="card fold jump-target" ref={roastsRef}>
        <summary>{t('beans.roasts')} · {roasts.length}</summary>
        <div className="fold-body">
          <ul className="roast-list">
            {roasts.map((r) => (
              <li key={r.id} className="num-line">
                {joinParts([r.roastDate ? parseDate(r.roastDate).toLocaleDateString(locale) : t('bean.roastUnknown'), t('beans.shots', { n: r.shots }), r.id === cur?.id && t('bean.current')])}
              </li>
            ))}
          </ul>
          <button type="button" className="btn block" onClick={() => setBatchOpen(true)}>{t('shot.newBatch')}</button>
        </div>
      </details>

      <ShotDetailSheet shot={own.find((s) => s.id === openId)} data={data} onClose={() => setOpenId(null)}
        onDelete={(s) => { actions.deleteShot(s.id); setOpenId(null); }}
        onEdit={(s) => onEditShot(s, here())} />
      <PackEmptySheet open={packOpen} bean={bean} onClose={() => setPackOpen(false)}
        onRebuy={(v) => actions.setBeanField(bean.id, { rebuy: v })}
        onNewPack={() => { setPackOpen(false); setBatchOpen(true); }}
        onArchive={() => { actions.setBeanArchived(bean.id, true); setPackOpen(false); toast(t('toast.beanArchived')); }} />
      <BatchSheet open={batchOpen} beanName={bean.name} existing={bean.batches} currency={data.currency} grams={cur?.grams} price={cur?.price} onClose={() => setBatchOpen(false)}
        onAdd={(date, extra) => { actions.addBatch(bean.id, date, undefined, extra); setBatchOpen(false); toast(t('toast.batchAdded')); }} />
    </div>
  );
}
