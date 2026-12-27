// Bohnen verwalten. Eine Bohne (Produkt, z. B. "Milano" von Rast) hat mehrere Röstungen mit je eigenem
// Röstdatum. Das Röstdatum ist Pflicht, weil es Frische-Hinweis und Auswertung steuert, ausser man wählt
// ausdrücklich «Datum unbekannt» (roastUnknown im Formular, roastDate null in den Daten).
// Liste nach letzter Nutzung. Antippen öffnet die Bohnen-Seite (Lesen), dort «Bearbeiten» öffnet das Formular.
import { enterPage } from '../components/motion.js';
import Icon from '../components/Icon.jsx';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Sheet from '../components/Sheet.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FreshnessBadge from '../components/FreshnessBadge.jsx';
import DateField from '../components/DateField.jsx';
import BatchExtras from '../components/BatchExtras.jsx';
import Chips from '../components/Chips.jsx';
import NameSuggest from '../components/NameSuggest.jsx';
import Segmented from '../components/Segmented.jsx';
import InfoLink from '../components/InfoLink.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { batchesOf, costPerShot, currentBatch, daysSince, findSameBean, freshness, roastGroup, todayIso } from '../data/coffee.js';
import { PROCESSES, uid } from '../data/model.js';
import RoastScale from '../components/RoastScale.jsx';
import { sortBeansByUse } from '../data/beanStats.js';
import BeanDetailScreen from './BeanDetailScreen.jsx';
import TrashIcon from '../components/TrashIcon.jsx';
import { formatMoney } from '../data/format.js';
import FilterBar from '../components/FilterBar.jsx';
import { beanRanking, stockLow } from '../data/extras.js';

const blank = () => ({ name: '', roaster: '', note: '', origin: '', variety: '', process: null, roastLevel: null, batches: [{ id: uid('batch'), roastDate: '' }] });

export default function BeansScreen({ data, actions, intent, clearIntent, goTo, goBack, onEditShot, me }) {
  const toast = useToast();
  const { t } = useI18n();
  const [editing, setEditing] = useState(null); // null = zu, ohne id = neu, mit id = bearbeiten
  const [ignoreDupe, setIgnoreDupe] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [pageId, setPageId] = useState(intent?.page || null); // offene Bohnen-Seite
  // Von einem Bezug im Verlauf hierher gesprungen: «Zurück» führt dorthin statt in die Bohnenliste.
  const [jumped, setJumped] = useState(Boolean(intent?.page && goBack));
  const [pageStart] = useState(intent?.page ? intent : null); // Stand der Seite beim Zurückkommen
  const [order, setOrder] = useState('recent'); // Liste: 'recent' (zuletzt benutzt) oder 'best' (Rangliste)
  const [person, setPerson] = useState('all');
  const pageBean = pageId ? data.beans.find((b) => b.id === pageId) || null : null;

  useEffect(() => {
    if (intent?.newBean) {
      setEditing(blank());
      setIgnoreDupe(false);
      clearIntent();
    } else if (intent?.page) clearIntent();
  }, [intent, clearIntent]);

  // Gelöschte Bohne (auch vorgemerkt mit Rückgängig): Seite schliessen.
  useEffect(() => {
    if (pageId && !pageBean) { setPageId(null); setJumped(false); }
  }, [pageId, pageBean]);

  // Bohnen-Seite kommt von rechts, die Liste beim Zurückgehen von links.
  const rootRef = useRef(null);
  const lastPage = useRef(pageId);
  useLayoutEffect(() => {
    if (lastPage.current === pageId) return;
    lastPage.current = pageId;
    enterPage(rootRef.current, pageId ? 56 : -36);
  }, [pageId]);

  const sorted = sortBeansByUse(data.beans, data.shots);
  const active = sorted.filter((b) => !b.archived);
  const archived = sorted.filter((b) => b.archived);
  const count = (id) => data.shots.filter((s) => s.beanId === id).length;
  const countBatch = (id) => data.shots.filter((s) => s.batchId === id).length;

  const close = () => { setEditing(null); setIgnoreDupe(false); setDetailsOpen(false); };
  const openEdit = (b) => { setEditing({ ...b, batches: batchesOf(b).map((x) => ({ ...x, roastUnknown: !x.roastDate })) }); setIgnoreDupe(false); };
  // Formular → Daten: «unbekannt» wird zu roastDate null, das Hilfsfeld roastUnknown fällt weg.
  const cleanBatch = ({ roastUnknown, ...x }) => ({ ...x, roastDate: roastUnknown ? null : x.roastDate });
  const batchesValid = editing && editing.batches.length > 0 && editing.batches.every((b) => b.roastDate || b.roastUnknown);
  const valid = editing && editing.name.trim() && batchesValid;

  // Beim Anlegen: gibt es die Bohne schon, wird statt einer Doppelten eine neue Röstung angeboten.
  const dupe = editing && !editing.id && !ignoreDupe ? findSameBean(data.beans, editing.name, editing.roaster) : null;

  const addToDupe = () => {
    const { roastDate, price, grams } = cleanBatch(editing.batches[0]);
    const known = roastDate && batchesOf(dupe).some((b) => b.roastDate === roastDate);
    if (!known) actions.addBatch(dupe.id, roastDate, undefined, { price, grams });
    toast(t(known ? 'toast.batchKnown' : 'toast.batchAdded'));
    close();
    goTo('shot', { useBean: dupe.id });
  };

  const save = () => {
    if (!valid) return;
    if (dupe) return;
    const isNew = !editing.id;
    const id = actions.saveBean({ ...editing, name: editing.name.trim(), roaster: editing.roaster.trim(), shopUrl: (editing.shopUrl || '').trim() || undefined, batches: editing.batches.map(cleanBatch) });
    toast(t(isNew ? 'toast.beanAdded' : 'toast.beanSaved'));
    close();
    // Das Bezug-Formular bleibt beim Tab-Wechsel offen: die neue Bohne ausdrücklich laden.
    if (isNew) goTo('shot', { useBean: id });
  };

  const setBatchExtra = (id) => (extra) =>
    setEditing((cur) => ({ ...cur, batches: cur.batches.map((b) => (b.id === id ? { ...b, price: extra.price || undefined, grams: extra.grams || undefined } : b)) }));
  const setBatchDate = (id) => (iso) =>
    setEditing((cur) => ({ ...cur, batches: cur.batches.map((b) => (b.id === id ? { ...b, roastDate: iso } : b)) }));
  const setBatchUnknown = (id) => (on) =>
    setEditing((cur) => ({ ...cur, batches: cur.batches.map((b) => (b.id === id ? { ...b, roastUnknown: on, roastDate: on ? null : '' } : b)) }));
  const removeBatchRow = (id) => setEditing((cur) => ({ ...cur, batches: cur.batches.filter((b) => b.id !== id) }));

  const card = (b, rank = null) => {
    const cur = currentBatch(b);
    const cost = costPerShot(cur, data.recipe.dose);
    const low = stockLow(b, data.shots, data.recipe.dose);
    return (
      <li key={b.id}>
        <button type="button" className="bean-card" onClick={() => setPageId(b.id)}>
          <span className="bean-top">
            <span className="bean-name">{b.name}</span>
            {cur && !cur.roastDate
              ? <span className="badge badge-plain">{t('bean.noDate')}</span>
              : <FreshnessBadge roastDate={cur?.roastDate} roastLevel={b.roastLevel} />}
          </span>
          <span className="bean-meta">
            {[
              rank && rank.score != null && t('rank.score', { score: rank.score, n: rank.n }),
              b.roaster,
              !rank && t('beans.shots', { n: count(b.id) }),
              !rank && cost != null && t('beans.cost', { money: formatMoney(cost, data.currency) }),
            ].filter(Boolean).join(' · ')}
          </span>
          {(low || b.rebuy) && (
            <span className="bean-flags">
              {low && <span className="bean-low">{low.shots === 0 ? t('stock.empty') : t('stock.low', { n: low.shots })}</span>}
              {b.rebuy && <span className={`rebuy-tag rebuy-${b.rebuy}`}>{t(`rebuy.short.${b.rebuy}`)}</span>}
            </span>
          )}
        </button>
      </li>
    );
  };

  const firstDate = editing?.batches?.[0]?.roastDate;
  const previewDays = firstDate ? daysSince(firstDate) : null;
  const previewLevel = freshness(previewDays, roastGroup(editing?.roastLevel));

  const sheet = (
      <Sheet open={Boolean(editing)} title={t(editing?.id ? 'beans.editTitle' : 'beans.newTitle')} onClose={close}
        footer={editing && (dupe ? (
          <button type="button" className="btn primary big" disabled={!batchesValid} onClick={addToDupe}>
            {batchesValid ? t('beans.dupe.add', { name: dupe.name }) : t('beans.dateMissing')}
          </button>
        ) : (
          <button type="button" className="btn primary big" disabled={!valid} onClick={save}>
            {valid ? t('common.save') : editing.name.trim() ? t('beans.dateMissing') : t('common.nameMissing')}
          </button>
        ))}>
        {editing && (
          <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <label htmlFor="bean-name">{t('beans.name')}</label>
            <input id="bean-name" autoFocus={!editing.id} value={editing.name} autoComplete="off" placeholder={t('beans.namePh')}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <label htmlFor="bean-roaster">{t('beans.roaster')}</label>
            <input id="bean-roaster" value={editing.roaster} autoComplete="off" placeholder={t('common.optional')}
              onChange={(e) => setEditing({ ...editing, roaster: e.target.value })} />
            <NameSuggest beans={data.beans} field="roaster" value={editing.roaster} selfId={editing.id} onPick={(v) => setEditing({ ...editing, roaster: v })} />

            {dupe && (
              <div className="dupe-box" role="status">
                <strong>{t('beans.dupe.title', { name: dupe.name })}</strong>
                <span>{t('beans.dupe.text')}</span>
                <button type="button" className="link-btn" onClick={() => setIgnoreDupe(true)}>{t('beans.dupe.new')}</button>
              </div>
            )}

            <label htmlFor={`bean-date-${editing.batches[0]?.id}`}>{editing.id ? t('beans.roasts') : t('beans.roastDate')}</label>
            {editing.batches.map((b, i) => (
              <div key={b.id} className="batch-edit">
                <DateField id={`bean-date-${b.id}`} value={b.roastDate || ''} max={todayIso()} onChange={setBatchDate(b.id)} showToday={!b.roastDate || i === 0}
                  unknown={Boolean(b.roastUnknown)} onUnknown={setBatchUnknown(b.id)} />
                {i === 0 && (
                  <BatchExtras id={`bean-extra-${b.id}`} price={b.price} grams={b.grams} currency={data.currency} onChange={setBatchExtra(b.id)} />
                )}
                {(b.roastDate || b.roastUnknown) && editing.id && (
                  <div className="batch-meta">
                    <span>{b.roastDate ? `${t('common.days', { n: daysSince(b.roastDate) })} · ` : ''}{t('beans.batchHasShots', { n: countBatch(b.id) })}</span>
                    {editing.batches.length > 1 && countBatch(b.id) === 0 && (
                      <button type="button" className="link-btn danger-text" onClick={() => removeBatchRow(b.id)}><TrashIcon />{t('beans.removeBatch')}</button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {previewLevel && !editing.id && (
              <div className={`fresh-line fresh-${previewLevel}`}>
                <span className="badge-dot" aria-hidden="true" />
                <span><strong>{t('common.days', { n: previewDays })}</strong> · {t(`fresh.${previewLevel}.label`)}. {t(`fresh.${previewLevel}.text`)}</span>
              </div>
            )}

            <button type="button" className="rate-toggle" aria-expanded={detailsOpen} onClick={() => setDetailsOpen((v) => !v)}>
              <span><strong>{t('beans.details')}</strong><span className="muted small"> · {t('common.optional')}</span></span>
              <Icon name="down" size={20} className={`turn ${detailsOpen ? 'up' : ''}`} />
            </button>
            {detailsOpen && (
              <div className="rate-body">
                <label htmlFor="bean-origin">{t('beans.origin')}</label>
                <input id="bean-origin" value={editing.origin || ''} autoComplete="off" placeholder={t('beans.originPh')} onChange={(e) => setEditing({ ...editing, origin: e.target.value })} />
                <NameSuggest beans={data.beans} field="origin" value={editing.origin} selfId={editing.id} onPick={(v) => setEditing({ ...editing, origin: v })} />
                <label htmlFor="bean-variety">{t('beans.variety')}</label>
                <input id="bean-variety" value={editing.variety || ''} autoComplete="off" placeholder={t('beans.varietyPh')} onChange={(e) => setEditing({ ...editing, variety: e.target.value })} />
                <div className="field-label">{t('beans.process')} <InfoLink goTo={goTo} chapter="beans" label={t('knowledge.why')} /></div>
                <Chips label={t('beans.process')} value={editing.process} onChange={(v) => setEditing({ ...editing, process: editing.process === v ? null : v })}
                  options={PROCESSES.map((p) => ({ id: p, label: t(`process.${p}`) }))} />
                <div className="field-label">{t('beans.roastLevel')}</div>
                <RoastScale value={editing.roastLevel} onChange={(v) => setEditing({ ...editing, roastLevel: v })} />
                <label htmlFor="bean-shop">{t('beans.shop')}</label>
                <input id="bean-shop" type="url" inputMode="url" value={editing.shopUrl || ''} autoComplete="off" placeholder={t('beans.shopPh')}
                  onChange={(e) => setEditing({ ...editing, shopUrl: e.target.value })} />
              </div>
            )}


            <label htmlFor="bean-note">{t('beans.note')}</label>
            <textarea id="bean-note" rows={2} value={editing.note} placeholder={t('beans.notePh')}
              onChange={(e) => setEditing({ ...editing, note: e.target.value })} />
            {editing.id && (
              <div className="row-actions">
                <button type="button" className="btn" onClick={() => { actions.setBeanArchived(editing.id, !editing.archived); close(); toast(t(editing.archived ? 'toast.beanActive' : 'toast.beanArchived')); }}>
                  {t(editing.archived ? 'beans.reactivate' : 'beans.archiveBtn')}
                </button>
                {/* Mit Bezügen löschen geht erst im Archiv: Ein Fehltipp soll keinen ganzen Verlauf kosten. */}
                {(editing.archived || count(editing.id) === 0) && <button type="button" className="btn ghost danger-text" onClick={() => { actions.deleteBean(editing.id); close(); }}>
                  <TrashIcon />{count(editing.id) === 0 ? t('common.delete') : count(editing.id) === 1 ? t('beans.deleteWithOne') : t('beans.deleteWith', { n: count(editing.id) })}
                </button>}
              </div>
            )}
            {editing.id && !editing.archived && count(editing.id) > 0 && <p className="muted small">{t('beans.deleteHint')}</p>}
          </form>
        )}
      </Sheet>
  );

  if (pageBean) {
    return (
      <div ref={rootRef}>
        <BeanDetailScreen bean={pageBean} data={data} actions={actions} me={me} goTo={goTo}
          start={pageStart?.page === pageBean.id ? pageStart : null} backLabel={t(jumped ? 'bean.backHistory' : 'bean.back')} onEditShot={onEditShot}
          onEdit={() => openEdit(pageBean)} onBack={() => { if (jumped && goBack) goBack(); else { setPageId(null); window.scrollTo(0, 0); } }} />
        {sheet}
      </div>
    );
  }

  const ranking = order === 'best' ? beanRanking(data.beans, data.shots, { person }) : null;
  const rankedAny = data.shots.some((s) => s.rating);

  return (
    <div className="stack" ref={rootRef}>
      {(active.length > 0 || archived.length > 0) && rankedAny && (
        <div className="filter-bar">
          <Segmented label={t('rank.order')} value={order} onChange={setOrder}
            options={[{ id: 'recent', label: t('rank.recent') }, { id: 'best', label: t('rank.best') }]} />
          {ranking && <FilterBar people={data.people} me={me} person={person} onPerson={setPerson} />}
        </div>
      )}

      {ranking ? (
        <>
          <p className="muted small">{t('rank.hint', { n: 3 })}</p>
          {ranking.ranked.length
            ? <ol className="bean-list ranked">{ranking.ranked.map((r) => card(r.bean, r))}</ol>
            : <p className="muted">{t('rank.none')}</p>}
          {ranking.few.length > 0 && (
            <section className="stack">
              <h2 className="day-title">{t('rank.few')}</h2>
              <ul className="bean-list archived">{ranking.few.map((r) => card(r.bean, r))}</ul>
            </section>
          )}
        </>
      ) : !active.length ? (
        <EmptyState title={t('beans.empty.title')} text={t('beans.empty.text')} />
      ) : (
        <ul className="bean-list">{active.map((b) => card(b))}</ul>
      )}

      {!ranking && archived.length > 0 && (
        <section className="stack">
          <button type="button" className="btn ghost" aria-expanded={showArchived} onClick={() => setShowArchived((v) => !v)}>
            {t('beans.archive', { n: archived.length })} <Icon name="down" size={18} className={`turn ${showArchived ? 'up' : ''}`} />
          </button>
          {showArchived && <ul className="bean-list archived">{archived.map((b) => card(b))}</ul>}
        </section>
      )}

      {sheet}

      {/* Hauptaktion unten in der Daumenzone, wie «Speichern» beim Bezug. */}
      <div className="save-bar">
        <button type="button" className="btn primary big block" onClick={() => { setEditing(blank()); setIgnoreDupe(false); }}><Icon name="plus" size={18} />{t('beans.new')}</button>
      </div>
    </div>
  );
}
