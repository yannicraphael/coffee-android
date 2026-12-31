// Verlauf aller Bezüge, neueste zuerst, eine Karte pro Tag, in Etappen von 30 Tagen (data/historyPages.js).
// Offene Bezüge: von heute steht «wartet» in der Zeile, ältere meldet das Band oben.
import { useToday } from '../components/useToday.js';
import Icon from '../components/Icon.jsx';
import { Cup } from '../components/Drawings.jsx';
import Reveal from '../components/Reveal.jsx';
import ShotRow from '../components/ShotRow.jsx';
import { clockText, dayText, isToday } from '../components/when.js';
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
import { planAfterRating } from '../data/plan.js';
import { joinParts } from '../data/format.js';
import { shotsUpToStage } from '../data/historyPages.js';
import { whoTag } from '../data/who.js';
import { beanLabels, filterShots, openToRate, sortBeansByUse } from '../data/beanStats.js';

// Mehrere «Nur Verbrauch» am selben Tag: eine Zeile, die sich aufklappen lässt.
function QuickGroup({ label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="line-row quick-group" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="line-pic"><Icon name="cup" /></span>
        <span className="line-main"><span className="line-title">{label}</span></span>
        <Icon name="down" size={20} className={`line-go turn ${open ? 'up' : ''}`} />
      </button>
      <Reveal open={open}><ul className="quick-list">{children}</ul></Reveal>
    </>
  );
}

export default function HistoryScreen({ data, actions, onEdit, goTo, me, prefs, updatePrefs, sync, intent, clearIntent, keep = null }) {
  const toast = useToast();
  const { t, locale } = useI18n();
  // Auftrag beim Öffnen (App.jsx, goTo/goBack): Filter von der Bohnen-Seite oder der gemerkte Stand beim Zurückgehen.
  // Ohne Auftrag (Tab angetippt): Stand vom letzten Besuch, solange die App offen ist (keep in App.jsx, UM-27Q1-063).
  const last = intent ? null : keep?.history;
  const [filter, setFilter] = useState(intent?.bean || last?.filter || 'all');
  const [person, setPerson] = useState(intent?.person || last?.person || 'all');
  const [stages, setStages] = useState(intent?.stages || last?.stages || 1);
  useEffect(() => { if (keep) keep.history = { filter, person, stages }; }, [keep, filter, person, stages]);
  const [openId, setOpenId] = useState(intent?.openShot || null);
  const [rateId, setRateId] = useState(null);
  useLayoutEffect(() => { if (intent?.scroll) window.scrollTo(0, intent.scroll); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (intent) clearIntent(); }, [intent, clearIntent]);
  // Dieser Stand des Verlaufs, damit «Zurück» genau hier landet.
  const here = (extra) => ({ tab: 'history', intent: { bean: filter, person, stages, scroll: window.scrollY, ...extra } });
  const beans = Object.fromEntries(data.beans.map((b) => [b.id, b]));
  const synced = Boolean(sync?.available && prefs?.syncOn && sync?.user);

  const pickPerson = (p) => { setPerson(p); setStages(1); };
  const pickBean = (b) => { setFilter(b); setStages(1); };

  const today = useToday(); // neuer Tag: «Heute» und «Gestern» neu rechnen
  const { groups, more } = useMemo(() => {
    const bean = filter === 'all' || data.shots.some((s) => s.beanId === filter) ? filter : 'all';
    const list = filterShots(data.shots, { person, bean, role: 'any' }).sort((a, b) => b.createdAt - a.createdAt);
    const page = shotsUpToStage(list, stages);
    const out = [];
    for (const s of page.shown) {
      const k = dayText(t, locale, s.createdAt);
      if (!out.length || out[out.length - 1].key !== k) out.push({ key: k, shots: [] });
      out[out.length - 1].shots.push(s);
    }
    return { groups: out.map((g) => ({ ...g, ...splitDay(g.shots) })), more: page.more };
  }, [data.shots, filter, person, stages, locale, t, today]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data.shots.length) {
    return (
      <EmptyState title={t('history.empty.title')} text={t('history.empty.text')}>
        <button type="button" className="btn primary" onClick={() => goTo('shot')}>{t('history.firstShot')}</button>
      </EmptyState>
    );
  }

  const open = data.shots.find((s) => s.id === openId);
  const close = () => setOpenId(null);
  const usedBeans = sortBeansByUse(data.beans.filter((b) => data.shots.some((s) => s.beanId === b.id)), data.shots);
  // Zahl hinter der Bohne nach dem Filter Person (FM-27Q1-071), gleichnamige Bohnen unterscheidbar (FM-27Q1-072).
  const labels = beanLabels(usedBeans, locale);
  const byPerson = filterShots(data.shots, { person, role: 'any' });
  const beanOptions = usedBeans.map((b) => ({ id: b.id, label: labels.get(b.id), meta: t('beans.shots', { n: byPerson.filter((s) => s.beanId === b.id).length }) }));
  // Bohnen-Filter auf eine gelöschte Bohne zeigt sonst ins Leere.
  const beanFilter = filter === 'all' || data.shots.some((s) => s.beanId === filter) ? filter : 'all';
  const toRate = openToRate(filterShots(data.shots, { bean: beanFilter }), me, { synced }).filter((s) => !isToday(s.createdAt));
  const other = (s) => whoTag(s, me, data.people);
  const quickRow = (s, grouped) => (
    <button type="button" className="line-row quick-row" onClick={() => setOpenId(s.id)}>
      <span className="line-pic">{!grouped && <Cup drink={s.drink} size={40} />}</span>
      <span className="line-main">
        <span className="line-title">{grouped ? `${s.dose} g` : t('quick.title')}{other(s) && <span className="who-tag" title={other(s).name}>{other(s).initials}</span>}</span>
        <span className="line-sub">{joinParts([!grouped && `${s.dose} g`, beans[s.beanId]?.name || t('history.deletedBean')])}</span>
      </span>
      <span className="shot-side"><span className="line-sub">{clockText(locale, s.createdAt)}</span></span>
    </button>
  );

  return (
    <div className="stack">
      <div className="history-top">
        <FilterBar people={data.people} me={me} shots={data.shots} person={person} onPerson={pickPerson} bean={beanFilter} onBean={pickBean} beanOptions={beanOptions} />
      </div>

      {toRate.length > 0 && (
        <button type="button" className="to-rate-band" onClick={() => setRateId(toRate[0].id)}>
          <span className="open-chip-dot" aria-hidden="true" />
          <span>{t('history.toRateBand', { n: toRate.length })}</span>
          <Icon name="right" size={18} className="row-go" />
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
          <div className="day-head">
            <h2 className="day-title">{g.key}</h2>
            <span>{t('month.count', { n: g.full.length + g.quick.length })}</span>
          </div>
          <ul className="card line-card day-card">
            {g.full.map((s) => (
              <li key={s.id}>
                <ShotRow shot={s} beanName={beans[s.beanId]?.name || t('history.deletedBean')} who={other(s)} when={clockText(locale, s.createdAt)}
                  waiting={!isRated(s) && isToday(s.createdAt)} onOpen={() => setOpenId(s.id)} />
              </li>
            ))}
            {g.quick.length === 1 && <li>{quickRow(g.quick[0])}</li>}
            {g.quick.length > 1 && <li><QuickGroup label={t('quick.dayLine', { n: g.quick.length, g: g.grams })}>{g.quick.map((s) => <li key={s.id}>{quickRow(s, true)}</li>)}</QuickGroup></li>}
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

      <RateSheet shot={data.shots.find((s) => s.id === rateId) || null} data={data} previous={null} goTo={goTo} onClose={() => setRateId(null)} onReopen={(s) => setRateId(s.id)}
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
