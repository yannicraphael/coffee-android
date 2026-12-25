// Verlauf aller Bezüge, neueste zuerst, nach Tag gruppiert, in Etappen von 30 Tagen (data/historyPages.js). Oben «Noch bewerten» mit deinen offenen Bezügen.
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import ShotDetailSheet from '../components/ShotDetailSheet.jsx';
import QuickShotSheet from '../components/QuickShotSheet.jsx';
import { splitDay } from '../data/quick.js';
import RateSheet from '../components/RateSheet.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { isRated } from '../data/coffee.js';
import { balanceKey } from '../components/BalanceSlider.jsx';
import { planAfterRating } from '../data/plan.js';
import { joinParts } from '../data/format.js';
import { shotsUpToStage } from '../data/historyPages.js';
import { filterShots, openToRate, sortBeansByUse } from '../data/beanStats.js';
import InsightsScreen from './InsightsScreen.jsx';

export default function HistoryScreen({ data, actions, onEdit, goTo, me, prefs, updatePrefs, intent, clearIntent }) {
  const toast = useToast();
  const { t, locale } = useI18n();
  // Auftrag beim Öffnen (App.jsx, goTo/goBack): Filter von der Bohnen-Seite oder der gemerkte Stand beim Zurückgehen.
  const [filter, setFilter] = useState(intent?.bean || 'all');
  const [person, setPerson] = useState(intent?.person || 'all');
  const [stages, setStages] = useState(intent?.stages || 1);
  const [openId, setOpenId] = useState(intent?.openShot || null);
  const [rateId, setRateId] = useState(null);
  const [insightsOpen, setInsightsOpen] = useState(false);
  useLayoutEffect(() => { if (intent?.scroll) window.scrollTo(0, intent.scroll); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (intent) clearIntent(); }, [intent, clearIntent]);
  // Dieser Stand des Verlaufs, damit «Zurück» genau hier landet.
  const here = (extra) => ({ tab: 'history', intent: { bean: filter, person, stages, scroll: window.scrollY, ...extra } });
  const beans = Object.fromEntries(data.beans.map((b) => [b.id, b]));
  const who = (id) => data.people.find((p) => p.id === id);
  const balanceText = (b) => (b == null ? null : t(`balance.${balanceKey(b)}`));

  const pickPerson = (p) => { setPerson(p); setStages(1); };
  const pickBean = (b) => { setFilter(b); setStages(1); };

  const { groups, more } = useMemo(() => {
    const dayKey = (ts) => new Date(ts).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const bean = filter === 'all' || data.shots.some((s) => s.beanId === filter) ? filter : 'all';
    const list = filterShots(data.shots, { person, bean }).sort((a, b) => b.createdAt - a.createdAt);
    const page = shotsUpToStage(list, stages);
    const out = [];
    for (const s of page.shown) {
      const k = dayKey(s.createdAt);
      if (!out.length || out[out.length - 1].key !== k) out.push({ key: k, shots: [] });
      out[out.length - 1].shots.push(s);
    }
    return { groups: out.map((g) => ({ ...g, ...splitDay(g.shots) })), more: page.more };
  }, [data.shots, filter, person, stages, locale]);

  if (!data.shots.length) {
    return (
      <EmptyState title={t('history.empty.title')} text={t('history.empty.text')}>
        <button type="button" className="btn primary" onClick={() => goTo('shot')}>{t('history.firstShot')}</button>
      </EmptyState>
    );
  }

  if (insightsOpen) return <InsightsScreen data={data} me={me} onBack={() => setInsightsOpen(false)} />;

  const open = data.shots.find((s) => s.id === openId);
  const close = () => setOpenId(null);
  const usedBeans = sortBeansByUse(data.beans.filter((b) => data.shots.some((s) => s.beanId === b.id)), data.shots);
  const beanOptions = usedBeans.map((b) => ({ id: b.id, label: b.name, meta: t('beans.shots', { n: data.shots.filter((s) => s.beanId === b.id).length }) }));
  // Bohnen-Filter auf eine gelöschte Bohne zeigt sonst ins Leere.
  const beanFilter = filter === 'all' || data.shots.some((s) => s.beanId === filter) ? filter : 'all';
  const toRate = openToRate(filterShots(data.shots, { bean: beanFilter }), me);
  const clock = (ts) => new Date(ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const whoTag = (s) => who(s.authorId) && s.authorId !== me && <span className="who-tag" title={who(s.authorId).name}>{who(s.authorId).initials}</span>;
  const quickRow = (s, title) => (
    <button type="button" className="quick-row" onClick={() => setOpenId(s.id)}>
      <span className="quick-text num-line">{title && <><strong>{title}</strong>{' · '}</>}{joinParts([`${s.dose} g`, clock(s.createdAt)])}<span className="quick-bean">{beans[s.beanId]?.name || t('history.deletedBean')}</span></span>
      {whoTag(s)}
      <span className="row-go" aria-hidden="true">›</span>
    </button>
  );

  return (
    <div className="stack">
      <div className="history-top">
        <FilterBar people={data.people} me={me} person={person} onPerson={pickPerson} bean={beanFilter} onBean={pickBean} beanOptions={beanOptions} />
        <button type="button" className="icon-btn insights-btn" aria-label={t('ins.open')} title={t('ins.open')} onClick={() => setInsightsOpen(true)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 20V11M12 20V4M19 20v-6" /></svg>
        </button>
      </div>

      {toRate.length > 0 && (
        <button type="button" className="to-rate-band" onClick={() => setRateId(toRate[0].id)}>
          <span className="open-chip-dot" aria-hidden="true" />
          <span>{t('history.toRateBand', { n: toRate.length })}</span>
          <span className="row-go" aria-hidden="true">›</span>
        </button>
      )}

      {!groups.length && (
        <div className="empty small-empty">
          <p>{t('history.noneForFilter')}</p>
          <button type="button" className="btn" onClick={() => { pickBean('all'); pickPerson('all'); }}>{t('history.clearFilter')}</button>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.key} className="day-group">
          <h2 className="day-title">{g.key}</h2>
          <ul className="shot-list">
            {g.full.map((s) => (
              <li key={s.id}>
                <button type="button" className="shot-row" onClick={() => setOpenId(s.id)}>
                  <span className={`score score-${Math.ceil((s.rating || 0) / 2.5)} ${isRated(s) ? '' : 'open'}`}>{s.rating || '–'}</span>
                  <span className="shot-main">
                    {whoTag(s)}
                    <span className="shot-title">{beans[s.beanId]?.name || t('history.deletedBean')}{s.daysSinceRoast != null && <span className="shot-day"> · {t('history.dayN', { n: s.daysSinceRoast })}</span>}</span>
                    <span className="shot-meta num-line">
                      {joinParts([t(`drink.${s.drink}`), t('history.grindN', { n: s.grind }), `${s.dose}→${s.yield} g`, `${s.time} s`])}
                    </span>
                    {s.balance != null && <span className="shot-tags">{balanceText(s.balance)}</span>}
                    {!isRated(s) && <span className="open-chip">{t('open.chip')}</span>}
                  </span>
                </button>
              </li>
            ))}
            {g.quick.length === 1 && <li>{quickRow(g.quick[0], t('quick.title'))}</li>}
            {g.quick.length > 1 && (
              <li>
                <details className="quick-group">
                  <summary className="num-line">{t('quick.dayLine', { n: g.quick.length, g: g.grams })}</summary>
                  <ul>{g.quick.map((s) => <li key={s.id}>{quickRow(s)}</li>)}</ul>
                </details>
              </li>
            )}
          </ul>
        </section>
      ))}

      {more > 0 && (
        <div className="history-more">
          <p className="num-line">{t('history.shownUntil', { date: groups[groups.length - 1].key })}</p>
          <button type="button" className="btn" onClick={() => setStages((n) => n + 1)}>{t('history.older')}</button>
        </div>
      )}

      <QuickShotSheet shot={open?.quick ? open : null} data={data} onClose={close}
        onDelete={(s) => { actions.deleteShot(s.id); close(); }}
        onComplete={(s) => onEdit(s, here())} />
      <ShotDetailSheet shot={open?.quick ? null : open} data={data} onClose={close}
        onDelete={(s) => { actions.deleteShot(s.id); close(); }}
        onRate={(s) => { setRateId(s.id); close(); }}
        onEdit={(s) => onEdit(s, here())}
        onBean={(s) => goTo('beans', { page: s.beanId, from: here({ openShot: s.id }) })} />

      <RateSheet shot={data.shots.find((s) => s.id === rateId) || null} data={data} previous={null} goTo={goTo} onClose={() => setRateId(null)}
        onSave={(patch, tip) => {
          const shot = data.shots.find((s) => s.id === rateId);
          actions.rateShot(rateId, patch);
          const next = shot ? planAfterRating({ shots: data.shots, shot: { ...shot, ...patch }, tip, data, me, current: prefs?.next }) : undefined;
          if (next !== undefined) updatePrefs({ next });
          toast(t('toast.rated'), { detail: next ? t('toast.planSaved') : undefined });
          setRateId(null);
        }} />
    </div>
  );
}
