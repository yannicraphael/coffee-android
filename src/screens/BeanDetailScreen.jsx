// Bohnen-Seite (Lesen): alles zu einer Bohne an einem Ort. Frische, Vorrat, Start, beste Bezüge,
// Mahlgrad über Ruhezeit, Wiederholbarkeit, Tendenzen und Röstungen. Ersetzt den früheren Tab «Auswertung».
// Eigene Ebene: die Android-Zurücktaste schliesst sie (pushLayer). «Bearbeiten» öffnet das Formular-Sheet.
import { createPortal } from 'react-dom';
import CoachLine from '../components/CoachLine.jsx';
import { Bag } from '../components/Drawings.jsx';
import FoldRow from '../components/FoldRow.jsx';
import FreshnessBadge from '../components/FreshnessBadge.jsx';
import GoRow from '../components/GoRow.jsx';
import Icon from '../components/Icon.jsx';
import { ratingWord } from '../components/ratingText.js';
import ShotRow from '../components/ShotRow.jsx';
import { dayText } from '../components/when.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import GrindChart from '../components/GrindChart.jsx';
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
import { currentBatch, daysSince, drinkGroup, sameGrinder, freshness, parseDate, roastGroup, stockLeft, sweetSpotFrom, sweetSpotUntil } from '../data/coffee.js';
import { suggestStart } from '../data/profile.js';
import { beanRating, filterShots, roastsWithCounts, topShots } from '../data/beanStats.js';
import { joinParts } from '../data/format.js';
import { drinkerOf } from '../data/who.js';
import Chips from '../components/Chips.jsx';
import { useQuickEntry } from '../components/useQuickEntry.js';
import { REBUY, shopHref, stockLow } from '../data/extras.js';
// In der APK öffnet Capacitor fremde Adressen beim normalen Antippen im Browser des Handys (target _blank würde dort nichts tun).
import { isNative } from '../platform/native.js';

export default function BeanDetailScreen({ bean, data, actions, me, goTo, onEdit, onBack, onEditShot, backLabel, start: startAt = null }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [person, setPerson] = useState(startAt?.person || 'all');
  const [openId, setOpenId] = useState(startAt?.openShot || null); // Bezug aus «Beste Bezüge»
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

  const own = useMemo(() => data.shots.filter((s) => s.beanId === bean.id), [data.shots, bean.id]);
  const shots = filterShots(own, { person, role: 'any' });
  const rated = shots.filter((s) => s.rating);
  // Mahlgrad-Kurve: nur Bezüge mit bekanntem Röstdatum (ohne Datum keine Tage seit Röstung).
  const charted = sameGrinder(rated, data.active.grinder).filter((s) => s.daysSinceRoast != null && drinkGroup(s.drink) === 'espresso');
  // «Beste Bezüge» unter «Ich»: nur Kaffees, die du getrunken hast, wie die Rangliste (FM-27Q1-035).
  const top = topShots(filterShots(own, { person, role: 'drink' }));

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
  const lastDrink = own.filter((s) => drinkerOf(s) === me).sort((a, b) => b.createdAt - a.createdAt)[0]?.drink || 'espresso';
  // Rückweg auf diese Seite: Die Zurücktaste führt vom Bezug hierher, nicht aus der App (UM-27Q1-071).
  const startShot = () => goTo('shot', { useBean: bean.id, from: here() });
  const avg = beanRating(own, bean.id);
  // Start für den nächsten Bezug: bester Bezug (zuerst deiner), Mahlgrad ans heutige Bohnenalter angepasst.
  const grind = grinder?.grind || null;
  const start = suggestStart(bean, { beans: data.beans, shots: data.shots, recipe: data.recipe, me, grind, finerIsLower: grind?.finerIsLower !== false, drink: lastDrink, grinderId: data.active.grinder });
  const ownStart = start?.kind === 'own' && !bean.archived ? { values: start.values, ...startText(t, locale, start, cur, data.people) } : null;
  const curve = agingCurve(bean, shots, { finerIsLower: grinder?.grind?.finerIsLower !== false, grinderId: data.active.grinder });

  const slot = document.getElementById('page-slot');
  const facts = [bean.roaster, bean.origin, bean.process && t(`process.${bean.process}`)].filter(Boolean);
  const values = [
    [t('bean.kpi.days'), days != null && !bean.archived ? days : '–'],
    [t('bean.kpi.stock'), stock ? `${stock.left}\u00a0g` : '–', low],
    [t('bean.kpi.avg'), avg != null ? ratingWord(t, avg) : '–'],
    [t('bean.kpi.shots'), own.length],
  ];

  return (
    <div className="stack bean-page">
      {slot && createPortal(
        <>
          <button type="button" className="icon-btn page-back" aria-label={backLabel || t('bean.back')} onClick={onBack}><Icon name="left" size={24} /></button>
          <button type="button" className="icon-btn" aria-label={t('common.edit')} onClick={onEdit}><Icon name="pen" /></button>
        </>,
        slot,
      )}

      <div className="bean-hero">
        <Bag beanId={bean.id} size={72} />
        <div>
          <h2 className="page-title">{bean.name}</h2>
          {facts.length > 0 && <p className="muted">{facts.join(' · ')}</p>}
          {bean.note && <p className="muted">{bean.note}</p>}
          <div className="badge-row">
            {!bean.archived && level && <FreshnessBadge roastDate={cur?.roastDate} roastLevel={bean.roastLevel} />}
            {freshExtra && <span className="badge">{freshExtra}</span>}
            {cur && !cur.roastDate && !bean.archived && <span className="badge">{t('bean.roastUnknown')}</span>}
            {!bean.archived && bean.rebuy && <span className={`badge rebuy-${bean.rebuy}`}>{t(`rebuy.short.${bean.rebuy}`)}</span>}
            {bean.roastLevel && <RoastBeans level={bean.roastLevel} />}
          </div>
        </div>
      </div>

      <section className="card line-card">
        <dl className="value-four">
          {values.map(([label, value, warn]) => <div key={label} className={warn ? 'warn' : undefined}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        {/* Ohne Packungsgrösse gibt es keinen Vorrat, darum hier der Weg dorthin (Audit 2026-12-23, B3). */}
        {!stock && cur && !bean.archived && <GoRow title={t('pack.enter')} onClick={onEdit} />}
        {low && <p className="line-foot warn">{low.level === 'empty' ? t('stock.emptyLong') : low.level === 'soon' ? t('stock.soonLong') : t('stock.lowLong', { n: low.shots })}</p>}
      </section>

      {bean.archived ? (
        <section className="card">
          <p>{t('bean.archived')}</p>
          <div className="field">
            <span className="field-label">{t('rebuy.title')}</span>
            <Chips label={t('rebuy.title')} value={bean.rebuy || null} onChange={(v) => actions.setBeanField(bean.id, { rebuy: bean.rebuy === v ? null : v })}
              options={REBUY.map((r) => ({ id: r, label: t(`rebuy.${r}`) }))} />
          </div>
          <button type="button" className="btn block" onClick={() => { actions.setBeanArchived(bean.id, false); toast(t('toast.beanActive')); }}>{t('beans.reactivate')}</button>
        </section>
      ) : (
        <div className="bean-actions">
          <button type="button" className="btn primary" onClick={startShot}><Icon name="cup" size={20} />{t('bean.logShot')}</button>
          {cur && <button type="button" className="btn" aria-label={t('quick.aria', { g: quickDose })} onClick={() => quick({ bean, dose: quickDose, drink: lastDrink })}>{t('quick.button', { g: quickDose })}</button>}
        </div>
      )}

      {ownStart && (
        <CoachLine item={{ kind: 'start', text: ownStart.text, label: ownStart.label,
          action: { label: t('start.apply'), aria: t('bean.useStart'), onClick: () => goTo('shot', { useBean: bean.id, start: ownStart.values, from: here() }) } }} />
      )}

      {!own.length ? (
        <p className="muted center-note">{t('bean.noShots')}</p>
      ) : (
        <>
          <FilterBar people={data.people} me={me} shots={own} person={person} onPerson={setPerson} />

          <section className="card line-card">
            <h3 className="card-title line-head">{t('bean.best')}</h3>
            {!top[0] && <p className="muted line-note">{t(person === 'all' ? 'bean.noneRated' : 'bean.noneForFilter')}</p>}
            {top.length > 0 && (
              <ol className="best-list">
                {top.map((s) => (
                  <li key={s.id}><ShotRow shot={s} when={dayText(t, locale, s.createdAt, { short: true })} onOpen={() => setOpenId(s.id)} /></li>
                ))}
              </ol>
            )}
          </section>

          <section className="card">
            <h3 className="card-title">{t('bean.grindTitle')}</h3>
            {charted.length >= 2 ? <GrindChart shots={charted} curve={curve} /> : <p className="muted">{t(rated.length >= 2 ? 'bean.chartNoDate' : 'bean.needTwo')}</p>}
          </section>
        </>
      )}

      <section className="card line-card">
        {own.length > 0 && (
          <>
            {/* Die Liste zählt beide Personen, darum öffnet der Verlauf ohne Personen-Filter. */}
            <GoRow icon="list" title={t('bean.allShots')} value={own.length} onClick={() => goTo('history', { bean: bean.id, from: here() })} />
            <GoRow icon="bars" title={t('bean.toAnalysis')} onClick={() => goTo('analysis', { bean: bean.id, from: here() })} />
            <FoldRow icon="bulb" title={t('bean.tendency')}>
              <BeanProfile bean={bean} data={data} shots={shots} showAging={false} showGrind={false} hideTitle className="" />
            </FoldRow>
          </>
        )}
        <FoldRow icon="calendar" title={t('beans.roasts')} value={roasts.length}>
          <ul className="roast-list">
            {roasts.map((r) => (
              <li key={r.id} className="num-line">
                {joinParts([r.roastDate ? parseDate(r.roastDate).toLocaleDateString(locale) : t('bean.roastUnknown'), t('beans.shots', { n: r.shots }), r.id === cur?.id && t('bean.current')])}
              </li>
            ))}
          </ul>
          <button type="button" className="btn block" onClick={() => setBatchOpen(true)}><Icon name="plus" size={18} />{t('shot.newBatch')}</button>
        </FoldRow>
        {shop && (
          <a className="line-row go-row" href={shop} {...(isNative ? {} : { target: '_blank' })} rel="noopener noreferrer">
            <span className="line-pic"><Icon name="out" /></span><span className="line-title">{t('beans.shopOpen')}</span><Icon name="right" size={20} className="line-go" />
          </a>
        )}
        {/* «Packung leer?» erst, wenn sie knapp oder leer ist (FM-27Q1-019). Archivieren geht sonst im Bearbeiten. */}
        {low && <GoRow icon="box" title={t('pack.title')} onClick={() => setPackOpen(true)} />}
      </section>

      <ShotDetailSheet shot={own.find((s) => s.id === openId)} data={data} onClose={() => setOpenId(null)}
        onDelete={(s) => { actions.deleteShot(s.id); setOpenId(null); }}
        onEdit={(s) => onEditShot(s, here())} />
      <PackEmptySheet open={packOpen} bean={bean} onClose={() => setPackOpen(false)}
        onRebuy={(v) => actions.setBeanField(bean.id, { rebuy: v })}
        onNewPack={() => { setPackOpen(false); setBatchOpen(true); }}
        onArchive={() => { actions.setBeanArchived(bean.id, true); setPackOpen(false); toast(t('toast.beanArchived')); }} />
      <BatchSheet open={batchOpen} beanId={bean.id} beanName={bean.name} existing={bean.batches} currency={data.currency} grams={cur?.grams} price={cur?.price} onClose={() => setBatchOpen(false)} onReopen={() => setBatchOpen(true)}
        onAdd={(date, extra) => { actions.addBatch(bean.id, date, undefined, extra); setBatchOpen(false); toast(t('toast.batchAdded')); }} />
    </div>
  );
}
