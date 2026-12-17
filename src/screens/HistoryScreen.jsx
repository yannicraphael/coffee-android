// Verlauf aller Bezüge, neueste zuerst, nach Tag gruppiert. Oben «Noch bewerten» mit deinen offenen Bezügen.
import { useMemo, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import Sheet from '../components/Sheet.jsx';
import RateSheet from '../components/RateSheet.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { formatRatio, costPerShot, currentBatch, freshness, isRated, roastGroup, tempLabel } from '../data/coffee.js';
import { balanceKey } from '../components/BalanceSlider.jsx';
import ChangeLine from '../components/ChangeLine.jsx';
import { buildPlan } from '../data/plan.js';
import { joinParts, formatMoney } from '../data/format.js';
import TrashIcon from '../components/TrashIcon.jsx';
import { milkLevels } from '../components/PrepSummary.jsx';
import { filterShots, openToRate, sortBeansByUse } from '../data/beanStats.js';
import { monthlySummary } from '../data/extras.js';
import InsightsScreen from './InsightsScreen.jsx';

export default function HistoryScreen({ data, actions, onEdit, goTo, me, updatePrefs }) {
  const toast = useToast();
  const { t, locale } = useI18n();
  const [filter, setFilter] = useState('all');
  const [person, setPerson] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [rateId, setRateId] = useState(null);
  const [monthsOpen, setMonthsOpen] = useState(false);
  const [insightsOpen, setInsightsOpen] = useState(false);
  const beans = Object.fromEntries(data.beans.map((b) => [b.id, b]));
  const devices = Object.fromEntries(data.devices.map((d) => [d.id, d]));
  const who = (id) => data.people.find((p) => p.id === id);
  const balanceText = (b) => (b == null ? null : t(`balance.${balanceKey(b)}`));

  const groups = useMemo(() => {
    const dayKey = (ts) => new Date(ts).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const bean = filter === 'all' || data.shots.some((s) => s.beanId === filter) ? filter : 'all';
    const list = filterShots(data.shots, { person, bean }).sort((a, b) => b.createdAt - a.createdAt);
    const out = [];
    for (const s of list) {
      const k = dayKey(s.createdAt);
      if (!out.length || out[out.length - 1].key !== k) out.push({ key: k, shots: [] });
      out[out.length - 1].shots.push(s);
    }
    return out;
  }, [data.shots, filter, person, locale]);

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
  const shotLine = (s) => joinParts([`${s.dose}→${s.yield} g`, `${s.time} s`, t('history.grindN', { n: s.grind })]);
  const openLevel = open ? freshness(open.daysSinceRoast, roastGroup(beans[open.beanId]?.roastLevel)) : null;
  const openPrev = open ? data.shots.filter((s) => s.beanId === open.beanId && s.createdAt < open.createdAt).sort((a, b) => b.createdAt - a.createdAt)[0] || null : null;

  return (
    <div className="stack">
      <div className="history-top">
        <FilterBar people={data.people} me={me} person={person} onPerson={setPerson} bean={beanFilter} onBean={setFilter} beanOptions={beanOptions} />
        <button type="button" className="icon-btn months-btn" aria-label={t('ins.open')} title={t('ins.open')} onClick={() => setInsightsOpen(true)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 20V11M12 20V4M19 20v-6" /></svg>
        </button>
        <button type="button" className="icon-btn months-btn" aria-label={t('month.open')} title={t('month.open')} onClick={() => setMonthsOpen(true)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>
        </button>
      </div>

      <Sheet open={monthsOpen} title={t('month.title')} onClose={() => setMonthsOpen(false)} hideClose>
        {person !== 'all' && <p className="muted small">{t('month.onlyMe')}</p>}
        <ul className="month-list">
          {monthlySummary(data.shots, data.beans, { person }).map((m) => {
            const [y, mo] = m.key.split('-').map(Number);
            return (
              <li key={m.key} className="card month-card">
                <h3 className="card-title">{new Date(y, mo - 1, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</h3>
                <p className="num-line">{joinParts([
                  t('month.count', { n: m.count }),
                  m.cost != null && `${formatMoney(m.cost, data.currency)}${m.costPartial ? '*' : ''}`,
                  m.avgRating != null && t('month.avg', { n: m.avgRating.toLocaleString(locale) }),
                ])}</p>
                {m.topBean && <p className="muted small">{t('month.top', { name: m.topBean.name, n: m.topBeanCount })}</p>}
                {m.best && <p className="muted small num-line">{t('month.best', { rating: m.best.rating, name: beans[m.best.beanId]?.name || t('history.deletedBean'), grind: m.best.grind, time: m.best.time })}</p>}
                {m.costPartial && <p className="muted small">{t('month.costPartial')}</p>}
              </li>
            );
          })}
        </ul>
      </Sheet>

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
          <button type="button" className="btn" onClick={() => { setFilter('all'); setPerson('all'); }}>{t('history.clearFilter')}</button>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.key} className="day-group">
          <h2 className="day-title">{g.key}</h2>
          <ul className="shot-list">
            {g.shots.map((s) => (
              <li key={s.id}>
                <button type="button" className="shot-row" onClick={() => setOpenId(s.id)}>
                  <span className={`score score-${Math.ceil((s.rating || 0) / 2.5)} ${isRated(s) ? '' : 'open'}`}>{s.rating || (isRated(s) ? '–' : '?')}</span>
                  <span className="shot-main">
                    {who(s.authorId) && data.people.length > 1 && <span className="who-tag" title={who(s.authorId).name}>{who(s.authorId).initials}</span>}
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
          </ul>
        </section>
      ))}

      {/* Löschen ohne Rückfrage: die Meldung bietet 5 s «Rückgängig» (App.jsx, requestDelete). */}
      <Sheet open={Boolean(open)} title={t('history.shot')} onClose={close} hideClose
        footer={open && (
          <>
            <button type="button" className="btn danger-outline" onClick={() => { actions.deleteShot(open.id); close(); }}><TrashIcon />{t('common.delete')}</button>
            {!isRated(open) && <button type="button" className="btn primary" onClick={() => { setRateId(open.id); close(); }}>{t('open.rate')}</button>}
            <button type="button" className={`btn ${isRated(open) ? 'primary' : ''}`} onClick={() => { close(); onEdit(open); }}>{t('common.edit')}</button>
          </>
        )}>
        {open && (
          <dl className="detail">
            <dt>{t('detail.when')}</dt><dd className="num-line">{new Date(open.createdAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}</dd>
            {who(open.authorId) && (<><dt>{t('detail.by')}</dt><dd>{who(open.authorId).name} ({who(open.authorId).initials})</dd></>)}
            <dt>{t('detail.bean')}</dt><dd>{beans[open.beanId]?.name || '–'}</dd>
            <dt>{t('detail.sinceRoast')}</dt><dd className="num-line">{open.daysSinceRoast ?? '–'}{openLevel ? ` (${t(`fresh.${openLevel}.label`)})` : ''}</dd>
            <dt>{t('detail.drink')}</dt><dd>{t(`drink.${open.drink}`)}</dd>
            <dt>{t('detail.grinder')}</dt><dd>{devices[open.grinderId]?.name || '–'}, {t('detail.grindN', { n: open.grind })}</dd>
            <dt>{t('detail.machine')}</dt><dd>{devices[open.machineId]?.name || '–'}, {t('detail.tempN', { t: tempLabel(open.temperature, t) })}</dd>
            <dt>{t('detail.doseYield')}</dt><dd className="num">{open.dose} g → {open.yield} g ({formatRatio(open.yield / open.dose)})</dd>
            <dt>{t('detail.time')}</dt><dd className="num">{open.time} s</dd>
            {open.dosing === 'timed' && open.grindTime != null && (<><dt>{t('detail.grindTime')}</dt><dd className="num">{Number(open.grindTime).toFixed(1)} s</dd></>)}
            {(open.wdt != null || open.leveler != null) && (<><dt>{t('detail.prep')}</dt><dd>{[open.wdt && t('prep.wdt'), open.leveler && t('prep.leveler')].filter(Boolean).join(', ') || t('detail.none')}</dd></>)}
            {open.milkType && (<><dt>{t('detail.milk')}</dt><dd>{t(`milk.${open.milkType}`)}{open.milkMl ? `, ${open.milkMl} ml` : ''}{open.milkTemp != null || open.milkFroth != null ? `, ${milkLevels(open, t)}` : ''}</dd></>)}
            {(() => { const c = costPerShot((beans[open.beanId]?.batches || []).find((b) => b.id === open.batchId) || currentBatch(beans[open.beanId]), open.dose); return c != null ? (<><dt>{t('detail.cost')}</dt><dd className="num">{formatMoney(c, data.currency)}</dd></>) : null; })()}
            <dt>{t('detail.rating')}</dt><dd className={open.rating ? 'num' : undefined}>{open.rating ? `${open.rating} / 10` : isRated(open) ? t('detail.noScore') : t('open.chip')}</dd>
            {open.balance != null && (<><dt>{t('balance.title')}</dt><dd>{t(`balance.${balanceKey(open.balance)}`)}</dd></>)}
            {open.note && (<><dt>{t('detail.note')}</dt><dd>{open.note}</dd></>)}
          </dl>
        )}
        {open && open.rating >= 7 && beans[open.beanId] && (
          <button type="button" className="btn" onClick={() => { actions.setBeanRecipe(open.beanId, open); toast(t('recipe.saved')); }}>{t('recipe.saveFromShot')}</button>
        )}
        {open && openPrev && <ChangeLine mode="detail" prev={openPrev} cur={open} title={t('change.detail')} />}
      </Sheet>

      <RateSheet shot={data.shots.find((s) => s.id === rateId) || null} data={data} previous={null} goTo={goTo} onClose={() => setRateId(null)}
        onSave={(patch, tip) => {
          const shot = data.shots.find((s) => s.id === rateId);
          actions.rateShot(rateId, patch);
          if (tip && shot) updatePrefs({ next: buildPlan(shot, tip, data) });
          toast(t('toast.rated'), { detail: tip ? t('toast.planSaved') : undefined });
          setRateId(null);
        }} />
    </div>
  );
}
