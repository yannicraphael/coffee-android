// Bohnen verwalten. Eine Bohne (Produkt, z. B. "Milano" von Rast) hat mehrere Röstungen mit je eigenem
// Röstdatum. Das Röstdatum ist Pflicht, weil es Frische-Hinweis und Auswertung steuert.
import { useEffect, useState } from 'react';
import Sheet from '../components/Sheet.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FreshnessBadge from '../components/FreshnessBadge.jsx';
import DateField from '../components/DateField.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { batchesOf, currentBatch, daysSince, findSameBean, freshness, parseDate, todayIso } from '../data/coffee.js';
import { uid } from '../data/model.js';

const blank = () => ({ name: '', roaster: '', note: '', batches: [{ id: uid('batch'), roastDate: '' }] });

export default function BeansScreen({ data, actions, intent, clearIntent, goTo }) {
  const toast = useToast();
  const { t, locale } = useI18n();
  const [editing, setEditing] = useState(null); // null = zu, ohne id = neu, mit id = bearbeiten
  const [ignoreDupe, setIgnoreDupe] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showBasis, setShowBasis] = useState(false);

  useEffect(() => {
    if (intent?.newBean) {
      setEditing(blank());
      setIgnoreDupe(false);
      clearIntent();
    }
  }, [intent, clearIntent]);

  const byRoast = (a, b) => String(currentBatch(b)?.roastDate).localeCompare(String(currentBatch(a)?.roastDate));
  const active = data.beans.filter((b) => !b.archived).sort(byRoast);
  const archived = data.beans.filter((b) => b.archived);
  const count = (id) => data.shots.filter((s) => s.beanId === id).length;
  const countBatch = (id) => data.shots.filter((s) => s.batchId === id).length;

  const close = () => { setEditing(null); setConfirmDelete(false); setIgnoreDupe(false); };
  const openEdit = (b) => { setEditing({ ...b, batches: batchesOf(b).map((x) => ({ ...x })) }); setIgnoreDupe(false); };
  const batchesValid = editing && editing.batches.length > 0 && editing.batches.every((b) => b.roastDate);
  const valid = editing && editing.name.trim() && batchesValid;

  // Beim Anlegen: gibt es die Bohne schon, wird statt einer Doppelten eine neue Röstung angeboten.
  const dupe = editing && !editing.id && !ignoreDupe ? findSameBean(data.beans, editing.name, editing.roaster) : null;

  const addToDupe = () => {
    actions.addBatch(dupe.id, editing.batches[0].roastDate);
    toast(t('toast.batchAdded'));
    close();
    goTo('shot');
  };

  const save = () => {
    if (!valid) return;
    if (dupe) return;
    const isNew = !editing.id;
    actions.saveBean({ ...editing, name: editing.name.trim(), roaster: editing.roaster.trim() });
    toast(t(isNew ? 'toast.beanAdded' : 'toast.beanSaved'));
    close();
    if (isNew) goTo('shot');
  };

  const setBatchDate = (id) => (iso) =>
    setEditing((cur) => ({ ...cur, batches: cur.batches.map((b) => (b.id === id ? { ...b, roastDate: iso } : b)) }));
  const addBatchRow = () => setEditing((cur) => ({ ...cur, batches: [{ id: uid('batch'), roastDate: '' }, ...cur.batches] }));
  const removeBatchRow = (id) => setEditing((cur) => ({ ...cur, batches: cur.batches.filter((b) => b.id !== id) }));

  const card = (b) => {
    const cur = currentBatch(b);
    const level = cur ? freshness(daysSince(cur.roastDate)) : null;
    const n = (b.batches || []).length;
    return (
      <li key={b.id}>
        <button type="button" className="bean-card" onClick={() => openEdit(b)}>
          <span className="bean-top">
            <span className="bean-name">{b.name}</span>
            <FreshnessBadge roastDate={cur?.roastDate} />
          </span>
          <span className="bean-meta">
            {[
              b.roaster,
              cur && t('beans.roasted', { date: parseDate(cur.roastDate).toLocaleDateString(locale) }),
              n > 1 && t('beans.roastsCount', { n }),
              t('beans.shots', { n: count(b.id) }),
            ].filter(Boolean).join(' · ')}
          </span>
          {!b.archived && level && <span className="bean-hint">{t(`fresh.${level}.text`)}</span>}
        </button>
      </li>
    );
  };

  const firstDate = editing?.batches?.[0]?.roastDate;
  const previewDays = firstDate ? daysSince(firstDate) : null;
  const previewLevel = freshness(previewDays);

  return (
    <div className="stack">
      <button type="button" className="btn primary block" onClick={() => { setEditing(blank()); setIgnoreDupe(false); }}>{t('beans.new')}</button>

      {!active.length ? (
        <EmptyState title={t('beans.empty.title')} text={t('beans.empty.text')} />
      ) : (
        <ul className="bean-list">{active.map(card)}</ul>
      )}

      <section className="info-box">
        <button type="button" className="link-btn" aria-expanded={showBasis} onClick={() => setShowBasis((v) => !v)}>
          {t('beans.basis')} {showBasis ? '▴' : '▾'}
        </button>
        {showBasis && (
          <div className="info-text">
            <p>{t('fresh.basisKnown')}</p>
            <p>{t('fresh.basisRule')}</p>
          </div>
        )}
      </section>

      {archived.length > 0 && (
        <section className="stack">
          <button type="button" className="btn ghost" aria-expanded={showArchived} onClick={() => setShowArchived((v) => !v)}>
            {t('beans.archive', { n: archived.length })} {showArchived ? '▴' : '▾'}
          </button>
          {showArchived && <ul className="bean-list archived">{archived.map(card)}</ul>}
        </section>
      )}

      <Sheet open={Boolean(editing)} title={t(editing?.id ? 'beans.editTitle' : 'beans.newTitle')} onClose={close}
        closeLabel={confirmDelete ? t('common.keep') : undefined}
        footer={editing && (confirmDelete ? (
          <button type="button" className="btn danger" onClick={() => { actions.deleteBean(editing.id); close(); toast(t('toast.beanDeleted')); }}>
            {t('beans.deleteWith', { n: count(editing.id) })}
          </button>
        ) : dupe ? (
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
            <input id="bean-name" value={editing.name} autoComplete="off" placeholder={t('beans.namePh')}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <label htmlFor="bean-roaster">{t('beans.roaster')}</label>
            <input id="bean-roaster" value={editing.roaster} autoComplete="off" placeholder={t('common.optional')}
              onChange={(e) => setEditing({ ...editing, roaster: e.target.value })} />

            {dupe && (
              <div className="dupe-box" role="status">
                <strong>{t('beans.dupe.title', { name: dupe.name })}</strong>
                <span>{t('beans.dupe.text')}</span>
                <button type="button" className="link-btn" onClick={() => setIgnoreDupe(true)}>{t('beans.dupe.new')}</button>
              </div>
            )}

            <div className="roasts-head">
              <label htmlFor={`bean-date-${editing.batches[0]?.id}`}>{editing.id ? t('beans.roasts') : t('beans.roastDate')}</label>
              {editing.id && <button type="button" className="link-btn" onClick={addBatchRow}>{t('shot.newBatch')}</button>}
            </div>
            {editing.batches.map((b, i) => (
              <div key={b.id} className="batch-edit">
                <DateField id={`bean-date-${b.id}`} value={b.roastDate} max={todayIso()} onChange={setBatchDate(b.id)} showToday={!b.roastDate || i === 0} />
                {b.roastDate && editing.id && (
                  <div className="batch-meta">
                    <span>{t('common.days', { n: daysSince(b.roastDate) })} · {t('beans.batchHasShots', { n: countBatch(b.id) })}</span>
                    {editing.batches.length > 1 && countBatch(b.id) === 0 && (
                      <button type="button" className="link-btn danger-text" onClick={() => removeBatchRow(b.id)}>{t('beans.removeBatch')}</button>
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

            <label htmlFor="bean-note">{t('beans.note')}</label>
            <textarea id="bean-note" rows={2} value={editing.note} placeholder={t('beans.notePh')}
              onChange={(e) => setEditing({ ...editing, note: e.target.value })} />
            {editing.id && (
              <div className="row-actions">
                <button type="button" className="btn" onClick={() => { actions.setBeanArchived(editing.id, !editing.archived); close(); toast(t(editing.archived ? 'toast.beanActive' : 'toast.beanArchived')); }}>
                  {t(editing.archived ? 'beans.reactivate' : 'beans.archiveBtn')}
                </button>
                <button type="button" className="btn ghost danger-text" onClick={() => setConfirmDelete(true)}>{t('common.delete')}</button>
              </div>
            )}
          </form>
        )}
      </Sheet>
    </div>
  );
}
