// Verlauf aller Bezüge, neueste zuerst, nach Tag gruppiert.
import { useMemo, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import Sheet from '../components/Sheet.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { formatRatio, freshness, tempLabel } from '../data/coffee.js';
import { joinParts } from '../data/format.js';

export default function HistoryScreen({ data, actions, onEdit, goTo }) {
  const toast = useToast();
  const { t, locale } = useI18n();
  const [filter, setFilter] = useState('all');
  const [person, setPerson] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const beans = Object.fromEntries(data.beans.map((b) => [b.id, b]));
  const devices = Object.fromEntries(data.devices.map((d) => [d.id, d]));
  const who = (id) => data.people.find((p) => p.id === id);
  const tagList = (tags) => (tags || []).map((x) => t(`tag.${x}`)).join(', ');

  const groups = useMemo(() => {
    const dayKey = (ts) => new Date(ts).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const list = data.shots.filter((s) => (filter === 'all' || s.beanId === filter) && (person === 'all' || s.authorId === person)).sort((a, b) => b.createdAt - a.createdAt);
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

  const open = data.shots.find((s) => s.id === openId);
  const close = () => { setOpenId(null); setConfirmDelete(false); };
  const usedBeans = data.beans.filter((b) => data.shots.some((s) => s.beanId === b.id));
  const openLevel = open ? freshness(open.daysSinceRoast) : null;

  return (
    <div className="stack">
      <FilterBar people={data.people} person={person} onPerson={setPerson} bean={filter} onBean={setFilter}
        beanOptions={usedBeans.length > 1 ? [{ id: 'all', label: t('history.all') }, ...usedBeans.map((b) => ({ id: b.id, label: b.name }))] : []} />
      {groups.map((g) => (
        <section key={g.key} className="day-group">
          <h2 className="day-title">{g.key}</h2>
          <ul className="shot-list">
            {g.shots.map((s) => (
              <li key={s.id}>
                <button type="button" className="shot-row" onClick={() => setOpenId(s.id)}>
                  <span className={`score score-${Math.ceil((s.rating || 0) / 2.5)}`}>{s.rating || '–'}</span>
                  <span className="shot-main">
                    {who(s.authorId) && data.people.length > 1 && <span className="who-tag" title={who(s.authorId).name}>{who(s.authorId).initials}</span>}
                    <span className="shot-title">{beans[s.beanId]?.name || t('history.deletedBean')}</span>
                    <span className="shot-meta">
                      {joinParts([t(`drink.${s.drink}`), t('history.grindN', { n: s.grind }), `${s.dose}→${s.yield} g`, formatRatio(s.yield / s.dose), `${s.time} s`, t('history.dayN', { n: s.daysSinceRoast ?? '–' })])}
                    </span>
                    {s.tags?.length > 0 && <span className="shot-tags">{tagList(s.tags)}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Sheet open={Boolean(open)} title={t('history.shot')} onClose={close} hideClose={!confirmDelete}
        closeLabel={t('common.keep')}
        footer={open && (confirmDelete ? (
          <button type="button" className="btn danger" onClick={() => { actions.deleteShot(open.id); close(); toast(t('toast.shotDeleted')); }}>{t('history.deleteForever')}</button>
        ) : (
          <>
            <button type="button" className="btn danger-outline" onClick={() => setConfirmDelete(true)}>{t('common.delete')}</button>
            <button type="button" className="btn primary" onClick={() => { close(); onEdit(open); }}>{t('common.edit')}</button>
          </>
        ))}>
        {open && (
          <dl className="detail">
            <dt>{t('detail.when')}</dt><dd>{new Date(open.createdAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}</dd>
            {who(open.authorId) && (<><dt>{t('detail.by')}</dt><dd>{who(open.authorId).name} ({who(open.authorId).initials})</dd></>)}
            <dt>{t('detail.bean')}</dt><dd>{beans[open.beanId]?.name || '–'}</dd>
            <dt>{t('detail.sinceRoast')}</dt><dd>{open.daysSinceRoast ?? '–'}{openLevel ? ` (${t(`fresh.${openLevel}.label`)})` : ''}</dd>
            <dt>{t('detail.drink')}</dt><dd>{t(`drink.${open.drink}`)}</dd>
            <dt>{t('detail.grinder')}</dt><dd>{devices[open.grinderId]?.name || '–'}, {t('detail.grindN', { n: open.grind })}</dd>
            <dt>{t('detail.machine')}</dt><dd>{devices[open.machineId]?.name || '–'}, {t('detail.tempN', { t: tempLabel(open.temperature, t) })}</dd>
            <dt>{t('detail.doseYield')}</dt><dd>{open.dose} g → {open.yield} g ({formatRatio(open.yield / open.dose)})</dd>
            <dt>{t('detail.time')}</dt><dd>{open.time} s</dd>
            <dt>{t('detail.rating')}</dt><dd>{open.rating} / 10</dd>
            <dt>{t('detail.taste')}</dt><dd>{open.tags?.length ? tagList(open.tags) : '–'}</dd>
            {open.note && (<><dt>{t('detail.note')}</dt><dd>{open.note}</dd></>)}
          </dl>
        )}
      </Sheet>
    </div>
  );
}
