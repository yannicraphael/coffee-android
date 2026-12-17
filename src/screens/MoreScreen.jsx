// Geräte, Standardrezept, Backup (JSON/CSV) und Datenverwaltung.
import { useRef, useState } from 'react';
import Chips from '../components/Chips.jsx';
import Sheet from '../components/Sheet.jsx';
import Stepper from '../components/Stepper.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n, LANGUAGES, makeT } from '../i18n/i18n.jsx';
import { CURRENCIES } from '../data/model.js';
import { daysSince, toIso } from '../data/coffee.js';
import SyncSection from '../components/SyncSection.jsx';
import { backupFileName, parseBackupJson, toBackupJson, toShotsCsv } from '../data/exportImport.js';
import { copyText, readFileAsText, saveFile } from '../platform/files.js';
import TrashIcon from '../components/TrashIcon.jsx';
import { missingFrom } from '../data/extras.js';

const KINDS = ['grinder', 'machine', 'basket'];

function newDevice(kind) {
  if (kind === 'grinder') return { kind, name: '', grind: { type: 'stepped', min: 1, max: 60, step: 1 }, note: '' };
  if (kind === 'machine') return { kind, name: '', params: { temperature: { min: -4, max: 4 }, preinfusion: false, profile: false }, note: '' };
  return { kind, name: '', note: '' };
}

export default function MoreScreen({ data, actions, persistent, me, setMe, account, goTo, prefs, updatePrefs, onIntro, sync, snapshots = [] }) {
  const toast = useToast();
  const { t, lang, setLang, locale } = useI18n();
  const kindLabel = (k) => t(`kind.${k}`);
  const [device, setDevice] = useState(null);
  const [exportView, setExportView] = useState(null); // { title, fileName, mime, content }
  const [importText, setImportText] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [snapsOpen, setSnapsOpen] = useState(false);
  const [confirmSnap, setConfirmSnap] = useState(null); // Zeitpunkt der Sicherung, die zurückgeholt werden soll
  // Mit Sync würde «Alles löschen» nur dieses Handy leeren und alles käme zurück: Knopf ausblenden.
  const syncActive = Boolean(sync?.available && prefs?.syncOn);
  const textRef = useRef(null);
  const hasDemo = data.beans.some((b) => b.demo);

  const openExport = (type) => {
    const content = type === 'json' ? toBackupJson(data) : toShotsCsv(data, t, locale);
    setExportView({
      type,
      title: t(type === 'json' ? 'more.exportJson' : 'more.exportCsv'),
      fileName: backupFileName(type),
      mime: type === 'json' ? 'application/json' : 'text/csv;charset=utf-8',
      content,
    });
  };

  const copyExport = async () => {
    if (await copyText(exportView.content)) {
      toast(t('toast.copied'));
      if (exportView.type === 'json') updatePrefs({ lastBackupAt: Date.now() });
    } else {
      textRef.current?.select();
      toast(t('toast.copyManual'), { tone: 'warn' });
    }
  };

  const checkImport = (text) => {
    const res = parseBackupJson(text);
    if (res.error) toast(t(res.error), { tone: 'warn', duration: 5000 });
    else setPendingImport(res.data);
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      checkImport(await readFileAsText(file));
    } catch {
      toast(t('toast.fileReadError'), { tone: 'warn' });
    }
  };

  const devicesOf = (kind) => data.devices.filter((d) => d.kind === kind && (!d.retired || d.id === data.active[kind]));
  const saveDevice = () => {
    if (!device.name.trim()) return;
    const id = actions.saveDevice({ ...device, name: device.name.trim() });
    if (!device.id) actions.setActiveDevice(device.kind, id);
    toast(t(device.id ? 'toast.deviceSaved' : 'toast.deviceAdded'));
    setDevice(null);
  };

  return (
    <div className="stack">
      <div className={`status ${persistent ? 'ok' : 'warn'}`} role="status">
        {persistent ? t('more.persistOk', { beans: data.beans.length, shots: data.shots.length }) : t('more.persistWarn')}
      </div>

      <SyncSection sync={sync} prefs={prefs} updatePrefs={updatePrefs} person={account ? data.people.find((p) => p.id === account) : null} />

      {/* Profil nur ohne Konto-Zuordnung: Mit Anmeldung ergibt sich die Person aus dem Konto (Brief Schritt 7). */}
      {!account && (
        <section className="card">
          <h2 className="card-title">{t('more.profile')}</h2>
          <p className="muted small">{t('more.profileHint')}</p>
          <Chips label={t('more.profile')} value={me} onChange={(id) => { setMe(id); toast(t('toast.profile', { name: data.people.find((p) => p.id === id)?.name })); }}
            options={data.people.map((p) => ({ id: p.id, label: `${p.name} (${p.initials})` }))} />
        </section>
      )}

      <section className="card">
        <h2 className="card-title">{t('more.knowledge')}</h2>
        <p className="muted small">{t('more.knowledgeHint')}</p>
        <button type="button" className="btn" onClick={() => goTo('knowledge')}>{t('more.knowledgeOpen')}</button>
      </section>

      <section className="card">
        <h2 className="card-title">{t('more.language')}</h2>
        <Chips label={t('more.language')} value={lang} onChange={(l) => { setLang(l); toast(makeT(l)('toast.language')); }}
          options={LANGUAGES.map((l) => ({ id: l.id, label: l.label }))} />
      </section>

      <section className="card">
        <h2 className="card-title">{t('more.haptics')}</h2>
        <p className="muted small">{t('more.hapticsHint')}</p>
        <Chips label={t('more.haptics')} value={prefs.haptics === false ? 'off' : 'on'} onChange={(v) => updatePrefs({ haptics: v === 'on' })}
          options={[{ id: 'on', label: t('more.hapticsOn') }, { id: 'off', label: t('more.hapticsOff') }]} />
      </section>

      <section className="card">
        <h2 className="card-title">{t('more.devices')}</h2>
        <p className="muted small">{t('more.devicesHint')}</p>
        {KINDS.map((k) => (
          <div key={k} className="device-group">
            <div className="field-label">{kindLabel(k)}</div>
            <Chips label={kindLabel(k)} value={data.active[k]} onChange={(id) => { actions.setActiveDevice(k, id); toast(t('toast.switched', { kind: kindLabel(k) })); }}
              options={devicesOf(k).map((d) => ({ id: d.id, label: d.name }))} />
            {(() => {
              const cur = data.devices.find((d) => d.id === data.active[k]);
              return cur ? (
                <div className="device-meta">
                  {cur.grind && <span>{t('more.grindRange', { type: t(cur.grind.type === 'stepped' ? 'more.stepped' : 'more.stepless'), min: cur.grind.min, max: cur.grind.max, step: cur.grind.step })}</span>}
                  {cur.params?.temperature && <span>{t('more.tempRange', { min: cur.params.temperature.min, max: cur.params.temperature.max })}</span>}
                  {cur.note && <span>{cur.note}</span>}
                  <button type="button" className="link-btn" onClick={() => setDevice(structuredClone(cur))}>{t('common.edit')}</button>
                </div>
              ) : null;
            })()}
          </div>
        ))}
        <div className="row-actions wrap">
          {KINDS.map((k) => (
            <button key={k} type="button" className="btn" onClick={() => setDevice(newDevice(k))}>{t('more.addKind', { kind: kindLabel(k) })}</button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">{t('more.recipe')}</h2>
        <p className="muted small">{t('more.recipeHint')}</p>
        <div className="pair">
          <Stepper id="r-dose" label={t('shot.dose')} value={data.recipe.dose} onChange={(v) => actions.setRecipe({ dose: v })} step={0.5} min={5} max={30} unit="g" />
          <Stepper id="r-time" label={t('more.targetTime')} value={data.recipe.time} onChange={(v) => actions.setRecipe({ time: v })} step={1} min={10} max={60} unit="s" />
          <Stepper id="r-ymin" label={t('more.yieldFrom')} value={data.recipe.yieldMin} onChange={(v) => actions.setRecipe({ yieldMin: Math.min(v, data.recipe.yieldMax) })} step={1} min={10} max={100} unit="g" />
          <Stepper id="r-ymax" label={t('more.yieldTo')} value={data.recipe.yieldMax} onChange={(v) => actions.setRecipe({ yieldMax: Math.max(v, data.recipe.yieldMin) })} step={1} min={10} max={120} unit="g" />
        </div>
        <div className="field-label">{t('more.currency')}</div>
        <Chips label={t('more.currency')} value={data.currency || 'CHF'} onChange={actions.setCurrency} options={CURRENCIES.map((c) => ({ id: c, label: c }))} />
        <p className="muted small">{t('more.timeWindow', { a: data.recipe.time - data.recipe.timeTolerance, b: data.recipe.time + data.recipe.timeTolerance })}</p>
      </section>


      <section className="card">
        <h2 className="card-title">{t('more.backup')}</h2>
        <p className="muted small">{t('more.backupHint')}</p>
        <p className="muted small">{prefs.lastBackupAt ? t('backup.last', { n: daysSince(toIso(new Date(prefs.lastBackupAt))) }) : t('backup.neverShort')}</p>
        <div className="row-actions wrap">
          <button type="button" className="btn primary" onClick={() => openExport('json')}>{t('more.makeBackup')}</button>
          <button type="button" className="btn" onClick={() => openExport('csv')}>{t('more.csv')}</button>
          <button type="button" className="btn" onClick={() => setImportOpen(true)}>{t('more.import')}</button>
        </div>
        <p className="muted small">{snapshots.length ? t('snap.status', { n: snapshots.length, date: new Date(snapshots[0].at).toLocaleDateString(locale) }) : t('snap.none')}</p>
        {snapshots.length > 0 && <button type="button" className="btn" onClick={() => setSnapsOpen(true)}>{t('snap.open')}</button>}
      </section>

      <section className="card">
        <h2 className="card-title">{t('more.data')}</h2>
        <div className="row-actions wrap">
          {hasDemo
            ? <button type="button" className="btn" onClick={() => { actions.removeDemo(); toast(t('toast.demoRemoved')); }}>{t('more.removeDemo')}</button>
            : <button type="button" className="btn" onClick={() => { actions.loadDemo(t); toast(t('toast.demoLoaded')); }}>{t('more.loadDemo')}</button>}
          {syncActive ? null : confirmReset ? (
            <>
              <button type="button" className="btn" onClick={() => setConfirmReset(false)}>{t('common.cancel')}</button>
              <button type="button" className="btn danger" onClick={() => { actions.resetAll(t); setConfirmReset(false); toast(t('toast.allDeleted')); }}><TrashIcon />{t('more.reallyDelete')}</button>
            </>
          ) : (
            <button type="button" className="btn ghost danger-text" onClick={() => setConfirmReset(true)}><TrashIcon />{t('more.deleteAll')}</button>
          )}
        </div>
        {syncActive && <p className="muted small">{t('more.deleteAllSync')}</p>}
      </section>

      <section className="card">
        <h2 className="card-title">{t('intro.title')}</h2>
        <button type="button" className="btn" onClick={onIntro}>{t('intro.again')}</button>
      </section>

      <p className="muted small center">{t('more.version')} · {__APP_VERSION__} · Build {__BUILD__}</p>

      {/* Gerät anlegen/bearbeiten */}
      <Sheet open={Boolean(device)} title={device?.id ? t('more.editDevice') : t('more.newDevice', { kind: device ? kindLabel(device.kind) : '' })} onClose={() => setDevice(null)}
        footer={device && (
          <button type="button" className="btn primary big" disabled={!device.name.trim()} onClick={saveDevice}>
            {device.name.trim() ? t('common.save') : t('common.nameMissing')}
          </button>
        )}>
        {device && (
          <form className="form" onSubmit={(e) => { e.preventDefault(); saveDevice(); }}>
            <label htmlFor="dev-name">{t('beans.name')}</label>
            <input id="dev-name" value={device.name} autoComplete="off" onChange={(e) => setDevice({ ...device, name: e.target.value })} />
            {device.kind === 'grinder' && (
              <>
                <div className="field-label">{t('more.scale')}</div>
                <Chips label={t('more.scale')} value={device.grind.type}
                  onChange={(type) => setDevice({ ...device, grind: { ...device.grind, type, step: type === 'stepped' ? 1 : 0.1 } })}
                  options={[{ id: 'stepped', label: t('more.stepped') }, { id: 'stepless', label: t('more.stepless') }]} />
                <div className="pair">
                  <Stepper id="g-min" label={t('more.from')} value={device.grind.min} onChange={(v) => setDevice({ ...device, grind: { ...device.grind, min: v } })} step={1} min={0} max={device.grind.max - 1} />
                  <Stepper id="g-max" label={t('more.to')} value={device.grind.max} onChange={(v) => setDevice({ ...device, grind: { ...device.grind, max: v } })} step={1} min={device.grind.min + 1} max={500} />
                </div>
                {device.grind.type === 'stepless' && (
                  <Stepper id="g-step" label={t('more.stepSize')} value={device.grind.step} onChange={(v) => setDevice({ ...device, grind: { ...device.grind, step: v } })} step={0.05} min={0.05} max={1} />
                )}
              </>
            )}
            {device.kind === 'machine' && (
              <>
                <p className="muted small">{t('more.machineHint')}</p>
                <div className="pair">
                  <Stepper id="t-min" label={t('more.tempMin')} value={device.params.temperature.min} onChange={(v) => setDevice({ ...device, params: { ...device.params, temperature: { ...device.params.temperature, min: v } } })} step={1} min={-10} max={0} />
                  <Stepper id="t-max" label={t('more.tempMax')} value={device.params.temperature.max} onChange={(v) => setDevice({ ...device, params: { ...device.params, temperature: { ...device.params.temperature, max: v } } })} step={1} min={0} max={10} />
                </div>
              </>
            )}
            <label htmlFor="dev-note">{t('beans.note')}</label>
            <textarea id="dev-note" rows={2} value={device.note || ''} placeholder={t('more.devNotePh')}
              onChange={(e) => setDevice({ ...device, note: e.target.value })} />
            {device.id && device.id !== data.active[device.kind] && (
              <button type="button" className="btn" onClick={() => { actions.saveDevice({ ...device, retired: !device.retired }); toast(t(device.retired ? 'toast.deviceReactivated' : 'toast.deviceRetired')); setDevice(null); }}>
                {t(device.retired ? 'more.reactivate' : 'more.retire')}
              </button>
            )}
          </form>
        )}
      </Sheet>

      {/* Export-Ansicht */}
      <Sheet open={Boolean(exportView)} title={exportView?.title} onClose={() => setExportView(null)}
        closeLabel={t('common.done')}
        footer={exportView && <button type="button" className="btn primary big" onClick={copyExport}>{t('more.copy')}</button>}>
        {exportView && (
          <>
            <p className="muted small">{t('more.fileHint', { name: exportView.fileName })}</p>
            <textarea ref={textRef} className="code" readOnly rows={10} value={exportView.content} aria-label={t('more.exportAria')} />
            <button type="button" className="btn" onClick={async () => { const ok = await saveFile(exportView.fileName, exportView.content, exportView.mime); if (ok && exportView.type === 'json') updatePrefs({ lastBackupAt: Date.now() }); toast(t(ok ? 'toast.downloadStarted' : 'toast.downloadFailed'), { tone: ok ? 'ok' : 'warn' }); }}>
              {t('more.saveFile')}
            </button>
          </>
        )}
      </Sheet>

      {/* Automatische Sicherungen: Gelöschtes zurückholen (nur Fehlendes, nichts wird überschrieben) */}
      <Sheet open={snapsOpen} title={t('snap.title')} onClose={() => { setSnapsOpen(false); setConfirmSnap(null); }} closeLabel={t('common.done')}>
        <p className="muted small">{t('snap.hint')}</p>
        <ul className="snap-list">
          {snapshots.map((snap) => {
            const miss = missingFrom(data, snap);
            const n = miss.beans.length + miss.shots.length;
            return (
              <li key={snap.at} className="snap-row">
                <span className="shot-main">
                  <span className="shot-title">{new Date(snap.at).toLocaleString(locale, { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                  <span className="shot-meta num-line">{n ? t('snap.missing', { list: [miss.beans.length && t('snap.beans', { n: miss.beans.length }), miss.shots.length && t('snap.shots', { n: miss.shots.length })].filter(Boolean).join(', ') }) : t('snap.nothing')}</span>
                </span>
                {n > 0 && (confirmSnap === snap.at ? (
                  <span className="row-actions">
                    <button type="button" className="btn" onClick={() => setConfirmSnap(null)}>{t('common.cancel')}</button>
                    <button type="button" className="btn primary" onClick={() => { actions.restoreSnapshot(snap); setConfirmSnap(null); setSnapsOpen(false); toast(t('snap.done', { n })); }}>{t('snap.really')}</button>
                  </span>
                ) : (
                  <button type="button" className="btn" onClick={() => setConfirmSnap(snap.at)}>{t('snap.restore')}</button>
                ))}
              </li>
            );
          })}
        </ul>
      </Sheet>

      {/* Import */}
      <Sheet open={importOpen} title={t('more.importTitle')} onClose={() => { setImportOpen(false); setPendingImport(null); }}
        footer={pendingImport ? (
          <>
            <button type="button" className="btn danger" onClick={() => { actions.replaceAll(pendingImport); setPendingImport(null); setImportOpen(false); setImportText(''); toast(t('toast.imported')); }}>
              {t('more.replace')}
            </button>
          </>
        ) : (
          <button type="button" className="btn primary big" disabled={!importText.trim()} onClick={() => checkImport(importText)}>{t('more.check')}</button>
        )}>
        {pendingImport ? (
          <>
            <p>{t('more.importSummary', { beans: pendingImport.beans.length, shots: pendingImport.shots.length, curBeans: data.beans.length, curShots: data.shots.length })}</p>
            {syncActive && <p className="muted small">{t('more.importSyncHint')}</p>}
          </>
        ) : (
          <div className="form">
            <label htmlFor="import-file" className="btn block file-btn">{t('more.pickFile')}</label>
            <input id="import-file" type="file" accept="application/json,.json" className="visually-hidden" onChange={onFile} />
            <label htmlFor="import-text">{t('more.paste')}</label>
            <textarea id="import-text" className="code" rows={6} value={importText} onChange={(e) => setImportText(e.target.value)} placeholder='{"app":"barista", …}' />
          </div>
        )}
      </Sheet>
    </div>
  );
}
