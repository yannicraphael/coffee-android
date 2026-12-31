// Bohnen verwalten. Eine Bohne (Produkt, z. B. "Milano" von Rast) hat mehrere Röstungen mit je eigenem
// Röstdatum. Das Röstdatum ist Pflicht, weil es Frische-Hinweis und Auswertung steuert, ausser man wählt
// ausdrücklich «Datum unbekannt» (roastUnknown im Formular, roastDate null in den Daten).
// Liste nach letzter Nutzung. Antippen öffnet die Bohnen-Seite (Lesen), dort «Bearbeiten» öffnet das Formular.
import { enterPage } from '../components/motion.js';
import { Bag } from '../components/Drawings.jsx';
import FoldRow from '../components/FoldRow.jsx';
import GoRow from '../components/GoRow.jsx';
import Icon from '../components/Icon.jsx';
import RatingBadge from '../components/RatingBadge.jsx';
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
import { batchesOf, costPerShot, currentBatch, findSameBean, stockLeft, todayIso } from '../data/coffee.js';
import { NOTE_MAX, PROCESSES, TEXT_MAX, uid } from '../data/model.js';
import RoastScale from '../components/RoastScale.jsx';
import { beanRating, sortBeansByUse } from '../data/beanStats.js';
import BeanDetailScreen from './BeanDetailScreen.jsx';
import TrashIcon from '../components/TrashIcon.jsx';
import { formatMoney, joinParts } from '../data/format.js';
import FilterBar from '../components/FilterBar.jsx';
import { isDirty, useDiscard } from '../components/useDiscard.js';
import { beanRanking, stockLow } from '../data/extras.js';

const blank = () => ({ name: '', roaster: '', note: '', origin: '', variety: '', process: null, roastLevel: null, batches: [{ id: uid('batch'), roastDate: '' }] });

export default function BeansScreen({ data, actions, intent, clearIntent, goTo, goBack, onEditShot, me, stash = null, keep = null }) {
  const toast = useToast();
  const { t } = useI18n();
  // Zurück aus Wissen («Warum?» oder Buch oben): Formular und offene Bohnen-Seite wie vorher (FM-27Q1-021).
  const [kept] = useState(() => (intent?.restore && stash?.current) || null);
  const [editing, setEditing] = useState(kept?.editing ?? null); // null = zu, ohne id = neu, mit id = bearbeiten
  const [base, setBase] = useState(kept?.base ?? null); // Formular beim Öffnen, für «Verworfen» (FM-27Q1-023)
  const [ignoreDupe, setIgnoreDupe] = useState(kept?.ignoreDupe ?? false);
  const [showArchived, setShowArchived] = useState(kept?.showArchived ?? keep?.beans?.showArchived ?? false);
  const [pageId, setPageId] = useState(kept ? kept.pageId : intent?.page || null); // offene Bohnen-Seite
  // Von einem Bezug im Verlauf hierher gesprungen: «Zurück» führt dorthin statt in die Bohnenliste.
  const [jumped, setJumped] = useState(kept ? kept.jumped : Boolean(intent?.page && goBack));
  const [pageStart] = useState(intent?.page ? intent : null); // Stand der Seite beim Zurückkommen
  // Sortierung und Person bleiben beim Tab-Wechsel, solange die App offen ist (keep in App.jsx, UM-27Q1-066).
  const [order, setOrder] = useState(kept?.order ?? keep?.beans?.order ?? 'recent'); // Liste: 'recent' (zuletzt benutzt) oder 'best' (Rangliste)
  const [person, setPerson] = useState(kept?.person ?? keep?.beans?.person ?? 'all');
  useEffect(() => { if (keep) keep.beans = { order, person, showArchived }; }, [keep, order, person, showArchived]);
  // Zurück von der Bohnen-Seite: wieder an derselben Stelle der Liste (UM-27Q1-087).
  const listScroll = useRef(0);
  const openPage = (id) => { listScroll.current = window.scrollY; setPageId(id); };
  const backToList = useRef(false);
  useLayoutEffect(() => {
    if (!pageId && backToList.current) { backToList.current = false; window.scrollTo(0, listScroll.current); }
  }, [pageId]);
  useEffect(() => {
    if (stash) stash.current = { editing, base, ignoreDupe, showArchived, pageId, jumped, order, person };
  }, [stash, editing, base, ignoreDupe, showArchived, pageId, jumped, order, person]);
  const pageBean = pageId ? data.beans.find((b) => b.id === pageId) || null : null;

  // «Neue Bohne» aus dem Bezug-Formular: danach zurück ins Formular, ohne Rückweg in die Bohnen.
  const [viaShot, setViaShot] = useState(false);
  useEffect(() => {
    if (intent?.newBean) {
      startEdit(blank());
      setViaShot(true);
      clearIntent();
    } else if (intent?.page || intent?.restore) clearIntent();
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

  const discard = useDiscard();
  const startEdit = (v) => { setBase(v); setEditing(v); setIgnoreDupe(false); };
  const close = () => { setEditing(null); setIgnoreDupe(false); };
  // Wischen, ✕ oder Zurücktaste mit Getipptem: «Verworfen» mit «Rückgängig» (FM-27Q1-023).
  const dismiss = () => {
    const was = { editing, base, ignoreDupe };
    close();
    if (isDirty(was.editing, was.base)) discard(() => { setBase(was.base); setEditing(was.editing); setIgnoreDupe(was.ignoreDupe); });
  };
  const openEdit = (b) => startEdit({ ...b, batches: batchesOf(b).map((x) => ({ ...x, roastUnknown: !x.roastDate })) });
  // Formular → Daten: «unbekannt» wird zu roastDate null, das Hilfsfeld roastUnknown fällt weg.
  const cleanBatch = ({ roastUnknown, ...x }) => ({ ...x, roastDate: roastUnknown ? null : x.roastDate });
  const batchesValid = editing && editing.batches.length > 0 && editing.batches.every((b) => b.roastUnknown || (b.roastDate && b.roastDate <= todayIso()));
  const valid = editing && editing.name.trim() && batchesValid;

  // Beim Anlegen: gibt es die Bohne schon, wird statt einer Doppelten eine neue Röstung angeboten.
  const dupe = editing && !editing.id && !ignoreDupe ? findSameBean(data.beans, editing.name, editing.roaster) : null;
  // Beim Umbenennen nur ein Hinweis, nicht blockierend (FM-27Q1-072).
  const renameDupe = editing?.id ? findSameBean(data.beans, editing.name, editing.roaster, editing.id) : null;

  const addToDupe = () => {
    const { roastDate, price, grams } = cleanBatch(editing.batches[0]);
    const known = roastDate && batchesOf(dupe).some((b) => b.roastDate === roastDate);
    if (!known) actions.addBatch(dupe.id, roastDate, undefined, { price, grams });
    toast(t(known ? 'toast.batchKnown' : 'toast.batchAdded'));
    close();
    goTo('shot', { useBean: dupe.id, ...(viaShot ? {} : { from: { tab: 'beans' } }) });
  };

  const save = () => {
    if (!valid) return;
    if (dupe) return;
    const isNew = !editing.id;
    const id = actions.saveBean({ ...editing, name: editing.name.trim(), roaster: editing.roaster.trim(), note: (editing.note || '').trim(), origin: (editing.origin || '').trim(), variety: (editing.variety || '').trim(), shopUrl: (editing.shopUrl || '').trim() || undefined, batches: editing.batches.map(cleanBatch) });
    // Erste eigene Bohne neben den Beispielen: einmal anbieten, die Beispiele zu entfernen (UM-27Q1-068).
    const firstOwn = isNew && data.beans.some((b) => b.demo) && !data.beans.some((b) => !b.demo);
    toast(t(isNew ? 'toast.beanAdded' : 'toast.beanSaved'), firstOwn ? {
      duration: 8000,
      action: { label: t('toast.demoOff'), onClick: () => { actions.removeDemo(); toast(t('toast.demoRemoved')); } },
    } : {});
    close();
    // Das Bezug-Formular bleibt beim Tab-Wechsel offen: die neue Bohne ausdrücklich laden.
    // Kam man aus dem Tab Bohnen, führt die Zurücktaste danach dorthin zurück, nicht aus der App (UM-27Q1-071).
    if (isNew) goTo('shot', { useBean: id, ...(viaShot ? {} : { from: { tab: 'beans' } }) });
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
    const stock = b.archived ? null : stockLeft(cur, data.shots, data.recipe.dose);
    // In der Rangliste zählen die besten drei Noten, sonst der Durchschnitt aller (gleich wie auf der Bohnen-Seite).
    const score = rank ? Math.round(rank.score) : beanRating(data.shots, b.id);
    return (
      <li key={b.id}>
        <button type="button" className="card bean-card" onClick={() => openPage(b.id)}>
          <span className="bean-card-top">
            {rank?.place && <span className="rank-place">{rank.place}</span>}
            <Bag beanId={b.id} size={48} />
            <span className="line-main">
              <span className="line-title">{b.name}</span>
              <span className="line-sub">{joinParts([b.roaster, rank ? t('rank.score', { n: rank.n }) : t('beans.shots', { n: count(b.id) })])}</span>
              <span className="badge-row">
                {score != null && <RatingBadge rating={score} />}
                {!b.archived && (cur && !cur.roastDate
                  ? <span className="badge badge-plain">{t('bean.noDate')}</span>
                  : <FreshnessBadge roastDate={cur?.roastDate} roastLevel={b.roastLevel} />)}
                {/* In der Rangliste stehen auch archivierte Bohnen: dort immer mit Kennzeichen (FM-27Q1-069). */}
                {b.archived && rank && <span className="badge badge-plain">{t('beans.archivedBadge')}</span>}
                {b.archived && b.rebuy && <span className={`badge rebuy-${b.rebuy}`}>{t(`rebuy.short.${b.rebuy}`)}</span>}
              </span>
            </span>
            <Icon name="right" size={20} className="line-go" />
          </span>
          {stock && !rank && (
            <span className={`stock ${low ? 'low' : ''}`}>
              <span className="stock-bar"><span style={{ width: `${Math.min(100, Math.round((stock.left / cur.grams) * 100))}%` }} /></span>
              {low ? (low.level === 'empty' ? t('stock.out') : low.level === 'soon' ? t('stock.empty') : t('stock.low', { n: low.shots })) : joinParts([t('stock.short', { left: stock.left }), cost != null && t('beans.cost', { money: formatMoney(cost, data.currency), dose: data.recipe.dose })])}
            </span>
          )}
        </button>
      </li>
    );
  };

  const newButton = <button type="button" className="btn primary big block" onClick={() => { setViaShot(false); startEdit(blank()); }}><Icon name="plus" size={18} />{t('beans.new')}</button>;
  const sheet = (
      <Sheet open={Boolean(editing)} title={t(editing?.id ? 'beans.editTitle' : 'beans.newTitle')} onClose={dismiss}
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
          <form className="form form-cards" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <section className="card form-card">
              <label htmlFor="bean-name">{t('beans.name')}</label>
              <input id="bean-name" maxLength={TEXT_MAX} autoFocus={!editing.id} value={editing.name} autoComplete="off" placeholder={t('beans.namePh')}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              {renameDupe && <div className="field-error" role="status">{t('beans.renameDupe', { name: renameDupe.name })}</div>}
              <label htmlFor="bean-roaster">{t('beans.roaster')}</label>
              <input id="bean-roaster" maxLength={TEXT_MAX} value={editing.roaster} autoComplete="off" placeholder={t('common.optional')}
                onChange={(e) => setEditing({ ...editing, roaster: e.target.value })} />
              <NameSuggest beans={data.beans} field="roaster" value={editing.roaster} selfId={editing.id} onPick={(v) => setEditing({ ...editing, roaster: v })} />
              <label htmlFor="bean-note">{t('beans.note')}</label>
              <textarea id="bean-note" rows={1} maxLength={NOTE_MAX} value={editing.note} placeholder={t('beans.notePh')}
                onChange={(e) => setEditing({ ...editing, note: e.target.value })} />
            </section>

            {dupe && (
              <div className="dupe-box" role="status">
                <strong>{t('beans.dupe.title', { name: dupe.name })}</strong>
                <span>{t('beans.dupe.text')}</span>
                <button type="button" className="link-btn" onClick={() => setIgnoreDupe(true)}>{t('beans.dupe.new')}</button>
              </div>
            )}

            {editing.batches.map((b, i) => (
              <section key={b.id} className="card form-card">
                <div className="form-card-head">
                  <label htmlFor={`bean-date-${b.id}`}>{t('beans.roastDate')}</label>
                  {b.roastDate && !b.roastUnknown && <FreshnessBadge roastDate={b.roastDate} roastLevel={editing.roastLevel} />}
                </div>
                <DateField id={`bean-date-${b.id}`} value={b.roastDate || ''} max={todayIso()} onChange={setBatchDate(b.id)} showToday={!b.roastDate || i === 0}
                  unknown={Boolean(b.roastUnknown)} onUnknown={setBatchUnknown(b.id)} />
                {i === 0 && (
                  <BatchExtras id={`bean-extra-${b.id}`} price={b.price} grams={b.grams} currency={data.currency} onChange={setBatchExtra(b.id)} />
                )}
                {editing.id && editing.batches.length > 1 && (
                  <div className="batch-meta">
                    <span>{t('beans.batchHasShots', { n: countBatch(b.id) })}</span>
                    {countBatch(b.id) === 0 && (
                      <button type="button" className="link-btn danger-text" onClick={() => removeBatchRow(b.id)}><TrashIcon />{t('beans.removeBatch')}</button>
                    )}
                  </div>
                )}
              </section>
            ))}

            <section className="card line-card">
              <FoldRow title={t('beans.details')} value={t('common.optional')}>
                <label htmlFor="bean-origin">{t('beans.origin')}</label>
                <input id="bean-origin" maxLength={TEXT_MAX} value={editing.origin || ''} autoComplete="off" placeholder={t('beans.originPh')} onChange={(e) => setEditing({ ...editing, origin: e.target.value })} />
                <NameSuggest beans={data.beans} field="origin" value={editing.origin} selfId={editing.id} onPick={(v) => setEditing({ ...editing, origin: v })} />
                <label htmlFor="bean-variety">{t('beans.variety')}</label>
                <input id="bean-variety" maxLength={TEXT_MAX} value={editing.variety || ''} autoComplete="off" placeholder={t('beans.varietyPh')} onChange={(e) => setEditing({ ...editing, variety: e.target.value })} />
                <div className="field-label">{t('beans.process')} <InfoLink goTo={goTo} chapter="beans" label={t('knowledge.why')} /></div>
                <Chips label={t('beans.process')} value={editing.process} onChange={(v) => setEditing({ ...editing, process: editing.process === v ? null : v })}
                  options={PROCESSES.map((p) => ({ id: p, label: t(`process.${p}`) }))} />
                <div className="field-label">{t('beans.roastLevel')}</div>
                <RoastScale value={editing.roastLevel} onChange={(v) => setEditing({ ...editing, roastLevel: v })} />
                <label htmlFor="bean-shop">{t('beans.shop')}</label>
                <input id="bean-shop" type="url" inputMode="url" value={editing.shopUrl || ''} autoComplete="off" placeholder={t('beans.shopPh')}
                  onChange={(e) => setEditing({ ...editing, shopUrl: e.target.value })} />
              </FoldRow>
            </section>

            {editing.id && (
              <section className="card line-card">
                <GoRow icon="box" title={t(editing.archived ? 'beans.reactivate' : 'beans.archiveBtn')}
                  sub={!editing.archived && count(editing.id) > 0 ? t('beans.deleteHint') : null}
                  onClick={() => { actions.setBeanArchived(editing.id, !editing.archived); close(); toast(t(editing.archived ? 'toast.beanActive' : 'toast.beanArchived')); }} />
                {/* Mit Bezügen löschen geht erst im Archiv: Ein Fehltipp soll keinen ganzen Verlauf kosten. */}
                {(editing.archived || count(editing.id) === 0) && (
                  <GoRow danger icon="trash" onClick={() => { actions.deleteBean(editing.id); close(); }}
                    title={count(editing.id) === 0 ? t('common.delete') : count(editing.id) === 1 ? t('beans.deleteWithOne') : t('beans.deleteWith', { n: count(editing.id) })} />
                )}
              </section>
            )}
          </form>
        )}
      </Sheet>
  );

  if (pageBean) {
    return (
      <div ref={rootRef}>
        <BeanDetailScreen bean={pageBean} data={data} actions={actions} me={me} goTo={goTo}
          start={pageStart?.page === pageBean.id ? pageStart : null} backLabel={t(jumped ? 'bean.backHistory' : 'bean.back')} onEditShot={onEditShot}
          onEdit={() => openEdit(pageBean)} onBack={() => { if (jumped && goBack) goBack(); else { backToList.current = true; setPageId(null); } }} />
        {sheet}
      </div>
    );
  }

  const ranking = order === 'best' ? beanRanking(data.beans, data.shots, { person }) : null;
  const rankedAny = data.shots.some((s) => s.rating);

  return (
    <div className="stack" ref={rootRef}>
      {(active.length > 0 || archived.length > 0) && rankedAny && (
        <Segmented label={t('rank.order')} value={order} onChange={setOrder}
          options={[{ id: 'recent', label: t('rank.recent') }, { id: 'best', label: t('rank.best') }]} />
      )}

      {ranking ? (
        <>
          <div className="rank-head">
            <p className="muted small">{t('rank.hint')}</p>
            <FilterBar people={data.people} me={me} shots={data.shots} person={person} onPerson={setPerson} />
          </div>
          {ranking.ranked.length
            ? <ol className="bean-list">{ranking.ranked.map((r, i) => card(r.bean, { ...r, place: i + 1 }))}</ol>
            : <p className="muted">{t('rank.none')}</p>}
          {ranking.few.length > 0 && (
            <section className="day-group">
              <h2 className="day-title">{t('rank.few')}</h2>
              <ul className="bean-list">{ranking.few.map((r) => card(r.bean, r))}</ul>
            </section>
          )}
        </>
      ) : !active.length ? (
        <EmptyState drawing="bag" title={t('beans.empty.title')} text={t('beans.empty.text')}>
          {newButton}
        </EmptyState>
      ) : (
        <ul className="bean-list">{active.map((b) => card(b))}</ul>
      )}

      {!ranking && archived.length > 0 && (
        <>
          <section className="card line-card">
            <button type="button" className="line-row" aria-expanded={showArchived} onClick={() => setShowArchived((v) => !v)}>
              <span className="line-pic"><Icon name="box" /></span>
              <span className="line-title">{t('beans.archive')}</span>
              <span className="line-value">{archived.length}</span>
              <Icon name="down" size={20} className={`line-go turn ${showArchived ? 'up' : ''}`} />
            </button>
          </section>
          {showArchived && <ul className="bean-list archived">{archived.map((b) => card(b))}</ul>}
        </>
      )}

      {sheet}

      {/* Hauptaktion unten in der Daumenzone, wie «Speichern» beim Bezug. */}
      {active.length > 0 && <div className="save-bar">{newButton}</div>}
    </div>
  );
}
