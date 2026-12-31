// Mehr: Konto, Geräte, Standardrezept, Einstellungen und Daten. Eine Liste mit Gruppen, das Weitere auf Unterseiten.
import FoldRow from '../components/FoldRow.jsx';
import { exportFile as exportBackup } from '../components/exportFile.js';
import Icon from '../components/Icon.jsx';
import { useLayoutEffect, useRef, useState } from 'react';
import { THEMES, cleanTheme } from '../platform/theme.js';
import GoRow from '../components/GoRow.jsx';
import { enterPage } from '../components/motion.js';
import Segmented from '../components/Segmented.jsx';
import Sheet from '../components/Sheet.jsx';
import SubPage from '../components/SubPage.jsx';
import SwitchRow from '../components/SwitchRow.jsx';
import Stepper from '../components/Stepper.jsx';
import { useToast } from '../components/Toast.jsx';
import { useI18n, LANGUAGES, makeT } from '../i18n/i18n.jsx';
import { CURRENCIES, NOTE_MAX, TEXT_MAX } from '../data/model.js';
import { isDirty, useDiscard } from '../components/useDiscard.js';
import SyncSection from '../components/SyncSection.jsx';
import { parseBackupJson } from '../data/exportImport.js';
import { readFileAsText } from '../platform/files.js';
import NameMerge from '../components/NameMerge.jsx';
import { allDuplicateGroups } from '../data/names.js';
import { missingFrom } from '../data/extras.js';

const KINDS = ['grinder', 'machine']; // Sieb: ihr nutzt immer dasselbe, es bleibt nur in den Daten

function newDevice(kind) {
  if (kind === 'grinder') return { kind, name: '', grind: { type: 'stepped', min: 1, max: 60, step: 1 }, note: '' };
  return { kind, name: '', params: { temperature: { min: -4, max: 4 }, preinfusion: false, profile: false }, note: '' };
}

export default function MoreScreen({ data, actions, persistent, me, setMe, account, goTo, prefs, updatePrefs, onIntro, sync, snapshots = [] }) {
  const toast = useToast();
  const { t, lang, setLang, locale } = useI18n();
  const kindLabel = (k) => t(`kind.${k}`);
  const [device, setDevice] = useState(null);
  const [importText, setImportText] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [page, setPage] = useState(null); // offene Unterseite
  // Zurück aus einer Unterseite: Die Liste kommt von links.
  const mainRef = useRef(null);
  const wasPage = useRef(null);
  useLayoutEffect(() => {
    if (!page && wasPage.current) { window.scrollTo(0, 0); enterPage(mainRef.current, -28); }
    wasPage.current = page;
  }, [page]);
  const [snapsOpen, setSnapsOpen] = useState(false);
  const [confirmSnap, setConfirmSnap] = useState(null); // Zeitpunkt der Sicherung, die zurückgeholt werden soll
  // Mit Sync würde «Alles löschen» nur dieses Handy leeren und alles käme zurück: Knopf ausblenden.
  const syncActive = Boolean(sync?.available && prefs?.syncOn);
  const hasDemo = data.beans.some((b) => b.demo);
  // «1 Bohne und 1 Bezug» statt «1 Bohnen und 1 Bezüge» (FM-27Q1-039): Teile mit Einzahl aus snap.beans / snap.shots.
  const count = (d) => ({ beans: t('snap.beans', { n: d.beans.length }), shots: t('snap.shots', { n: d.shots.length }) });

  // Direkt ins Teilen-Menü (Dateien, Drive, Mail). Nur eine wirklich gespeicherte Datei zählt als Sicherung.
  const exportFile = (type) => exportBackup(type, { data, prefs, t, locale, updatePrefs, toast });

  const checkImport = (text) => {
    const res = parseBackupJson(text);
    if (res.error) toast(t(res.error), { tone: 'warn', duration: 5000 });
    else setPendingImport(res);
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

  // Geräte-Formular: Wischen, ✕ oder Zurücktaste mit Getipptem zeigt «Verworfen» mit «Rückgängig» (FM-27Q1-023).
  const discard = useDiscard();
  const deviceBase = useRef(null);
  const openDevice = (d) => { deviceBase.current = d; setDevice(d); };
  const dismissDevice = () => {
    const was = device;
    const base = deviceBase.current;
    setDevice(null);
    if (was && isDirty(was, base)) discard(() => { deviceBase.current = base; setDevice(was); });
  };

  const devicesOf = (kind) => data.devices.filter((d) => d.kind === kind && (!d.retired || d.id === data.active[kind]));
  const saveDevice = () => {
    if (!device.name.trim()) return;
    const id = actions.saveDevice({ ...device, name: device.name.trim(), note: (device.note || '').trim() || undefined });
    if (!device.id) actions.setActiveDevice(device.kind, id);
    toast(t(device.id ? 'toast.deviceSaved' : 'toast.deviceAdded'));
    setDevice(null);
  };

  const person = data.people.find((p) => p.id === (account || me));
  const active = KINDS.map((k) => data.devices.find((d) => d.id === data.active[k])?.name).filter(Boolean);
  const doubles = allDuplicateGroups(data.beans).length;
  const syncText = !syncActive ? t('more.onlyHere') : sync.attention ? t('sync.attention') : t(`sync.status.${sync.status}`);
  const r = data.recipe;
  const titles = { account: t('sync.title'), devices: t('more.devices'), recipe: t('more.recipe'), names: t('more.names'), backup: t('more.backup') };
  // Sind keine doppelten Namen mehr da, schliesst sich deren Seite von selbst.
  const shown = page === 'names' && !doubles ? null : page;

  const pages = {
    account: () => (
      <>
        <SyncSection sync={sync} prefs={prefs} updatePrefs={updatePrefs} person={account ? person : null} />
        {/* Profil nur ohne Konto-Zuordnung: Mit Anmeldung ergibt sich die Person aus dem Konto (Brief Schritt 7). */}
        {!account && (
          <section className="card">
            <h2 className="card-title">{t('whoami.title')}</h2>
            <Segmented label={t('more.profile')} value={me} onChange={(id) => { setMe(id); toast(t('toast.profile', { name: data.people.find((p) => p.id === id)?.name })); }}
              options={data.people.map((p) => ({ id: p.id, label: p.name }))} />
          </section>
        )}
      </>
    ),
    devices: () => KINDS.map((k) => {
      const list = devicesOf(k);
      const retired = data.devices.filter((d) => d.kind === k && d.retired && d.id !== data.active[k]);
      // Jedes Gerät hat seinen Stift: So ist auch «Ausmustern» erreichbar, das es nur bei nicht aktiven Geräten gibt (FM-27Q1-033).
      const editBtn = (d) => (
        <button type="button" className="icon-btn" aria-label={t('more.editDeviceName', { name: d.name })} onClick={() => openDevice(structuredClone(d))}>
          <Icon name="pen" size={20} />
        </button>
      );
      const range = (d) => (d.grind ? t('more.grindRange', { type: t(d.grind.type === 'stepped' ? 'more.stepped' : 'more.stepless'), min: d.grind.min, max: d.grind.max, step: d.grind.step })
        : d.params?.temperature ? t('more.tempRange', { min: d.params.temperature.min, max: d.params.temperature.max }) : null);
      return (
        <section key={k} className="day-group">
          <h2 className="day-title">{kindLabel(k)}</h2>
          <div className="card line-card">
            <div role="radiogroup" aria-label={kindLabel(k)}>
              {list.map((d) => (
                <div key={d.id} className={`device-line ${list.length > 1 && d.id === data.active[k] ? 'on' : ''}`}>
                  <button type="button" role="radio" aria-checked={d.id === data.active[k]} className="line-row"
                    onClick={() => { if (d.id !== data.active[k]) { actions.setActiveDevice(k, d.id); toast(t('toast.switched', { kind: kindLabel(k) })); } }}>
                    <span className="line-main"><span className="line-title">{d.name}</span>{range(d) && <span className="line-sub">{range(d)}</span>}</span>
                    {d.id === data.active[k] && <Icon name="check" className="pick-check" />}
                  </button>
                  {editBtn(d)}
                </div>
              ))}
            </div>
            {retired.length > 0 && (
              <FoldRow title={t('more.retiredList')} value={retired.length}>
                {retired.map((d) => (
                  <div key={d.id} className="device-line">
                    <span className="line-row"><span className="line-main"><span className="line-title">{d.name}</span></span></span>
                    {editBtn(d)}
                  </div>
                ))}
              </FoldRow>
            )}
            <GoRow icon="plus" title={t('more.addDevice')} onClick={() => openDevice(newDevice(k))} />
          </div>
        </section>
      );
    }),
    recipe: () => (
      <>
        <section className="card set-card">
          <div className="set-pair">
            <Stepper id="r-dose" label={t('shot.dose')} value={r.dose} onChange={(v) => actions.setRecipe({ dose: v })} step={0.5} min={5} max={30} unit="g" />
            <Stepper id="r-time" label={t('more.targetTime')} value={r.time} onChange={(v) => actions.setRecipe({ time: v })} step={1} min={10} max={60} unit="s" />
          </div>
          <div className="set-pair">
            <Stepper id="r-ymin" label={t('more.yieldFrom')} value={r.yieldMin} onChange={(v) => actions.setRecipe({ yieldMin: Math.min(v, r.yieldMax) })} step={1} min={10} max={100} unit="g" />
            <Stepper id="r-ymax" label={t('more.yieldTo')} value={r.yieldMax} onChange={(v) => actions.setRecipe({ yieldMax: Math.max(v, r.yieldMin) })} step={1} min={10} max={120} unit="g" />
          </div>
        </section>
        <section className="card">
          <h2 className="card-title">{t('more.currency')}</h2>
          <Segmented label={t('more.currency')} value={data.currency || 'CHF'} onChange={actions.setCurrency} options={CURRENCIES.map((c) => ({ id: c, label: c }))} />
        </section>
      </>
    ),
    names: () => <NameMerge beans={data.beans} actions={actions} />,
    backup: () => (
      <>
        <button type="button" className="btn primary big" onClick={() => exportFile('json')}><Icon name="upload" size={20} />{t('more.makeBackup')}</button>
        <p className="muted small center-note">{prefs.lastBackupAt ? t('backup.last', { date: new Date(prefs.lastBackupAt).toLocaleDateString(locale) }) : t('backup.neverShort')}</p>
        <section className="card line-card">
          <GoRow icon="download" title={t('more.import')} onClick={() => setImportOpen(true)} />
          <GoRow icon="clock" title={t('snap.open')} sub={snapshots.length ? t('snap.status', { n: snapshots.length, date: new Date(snapshots[0].at).toLocaleDateString(locale) }) : t('snap.none')}
            go={snapshots.length ? 'right' : null} onClick={() => snapshots.length && setSnapsOpen(true)} />
          <GoRow icon="list" title={t('more.csv')} sub={t('more.csvSub')} onClick={() => exportFile('csv')} />
        </section>
        {prefs.fileBackup?.at && <p className="muted small">{t('file.status', { date: new Date(prefs.fileBackup.at).toLocaleDateString(locale) })}</p>}
        {prefs.fileBackup?.failed && <p className="small">{t('file.failed')}</p>}
      </>
    ),
  };

  const main = (
    <div className="stack" ref={mainRef}>
      {!persistent && <div className="status warn" role="status">{t('more.persistWarn')}</div>}

      <section className="card line-card">
        <button type="button" className="line-row go-row" onClick={() => setPage('account')}>
          <span className="line-pic"><span className="who-initials small">{person?.initials}</span></span>
          <span className="line-main">
            <span className="line-title">{person?.name}</span>
            <span className={`line-sub ${syncActive && (sync.attention || sync.status === 'error') ? 'warn-text' : ''}`}>{syncText}</span>
          </span>
          <Icon name="right" size={20} className="line-go" />
        </button>
      </section>

      <section className="day-group">
        <h2 className="day-title">{t('more.group.coffee')}</h2>
        <div className="card line-card">
          <GoRow icon="grinder" title={t('more.devices')} sub={active.join(', ')} onClick={() => setPage('devices')} />
          <GoRow icon="cup" title={t('more.recipe')} sub={`${r.dose} g → ${r.yieldMin}–${r.yieldMax} g · ${r.time} s`} onClick={() => setPage('recipe')} />
          {doubles > 0 && <GoRow icon="tag" title={t('more.names')} value={doubles} onClick={() => setPage('names')} />}
        </div>
      </section>

      <section className="day-group">
        <h2 className="day-title">{t('more.group.app')}</h2>
        <div className="card line-card">
          <div className="line-field">
            <div className="line-title">{t('more.theme')}</div>
            <Segmented label={t('more.theme')} value={cleanTheme(prefs.theme)} onChange={(v) => updatePrefs({ theme: v })}
              options={THEMES.map((id) => ({ id, label: t(`more.theme.${id}`) }))} />
          </div>
          <div className="line-field">
            <div className="line-title">{t('more.language')}</div>
            <Segmented label={t('more.language')} value={lang} onChange={(l) => { setLang(l); toast(makeT(l)('toast.language')); }}
              options={LANGUAGES.map((l) => ({ id: l.id, label: l.label }))} />
          </div>
          <SwitchRow checked={prefs.haptics !== false} onChange={(on) => updatePrefs({ haptics: on })} label={t('more.haptics')} />
          <GoRow title={t('intro.again')} onClick={onIntro} />
        </div>
      </section>

      <section className="day-group">
        <h2 className="day-title">{t('more.group.data')}</h2>
        <div className="card line-card">
          <GoRow icon="upload" title={t('more.backup')} onClick={() => setPage('backup')}
            sub={prefs.lastBackupAt ? t('backup.last', { date: new Date(prefs.lastBackupAt).toLocaleDateString(locale) }) : t('backup.neverShort')} />
          <GoRow icon="cup" go={null} title={t(hasDemo ? 'more.removeDemo' : 'more.loadDemo')}
            onClick={() => { if (hasDemo) actions.removeDemo(); else actions.loadDemo(t); toast(t(hasDemo ? 'toast.demoRemoved' : 'toast.demoLoaded')); }} />
          {/* Mit Sync gibt es «Alle Daten löschen» nicht: Es würde nur dieses Handy leeren, und alles käme aus der Cloud zurück. */}
          {!syncActive && <GoRow danger icon="trash" title={t('more.deleteAll')} onClick={() => setConfirmReset(true)} />}
        </div>
      </section>

      <p className="muted small center">{t('more.version')} · {__APP_VERSION__} · Build {__BUILD__}</p>
    </div>
  );

  return (
    <>
      {shown ? <SubPage key={shown} title={titles[shown]} backLabel={t('common.back')} onBack={() => setPage(null)}>{pages[shown]()}</SubPage> : main}

      <Sheet open={confirmReset} title={t('more.deleteAll')} onClose={() => setConfirmReset(false)}
        footer={<button type="button" className="btn danger big" onClick={() => { actions.resetAll(t); setConfirmReset(false); toast(t('toast.allDeleted')); }}><Icon name="trash" size={20} />{t('more.reallyDelete')}</button>}>
        <p>{t('more.deleteAllText', count(data))}</p>
      </Sheet>

      {/* Gerät anlegen/bearbeiten */}
      <Sheet open={Boolean(device)} title={device?.id ? t('more.editDevice') : t('more.newDevice', { kind: device ? kindLabel(device.kind) : '' })} onClose={dismissDevice}
        footer={device && (
          <button type="button" className="btn primary big" disabled={!device.name.trim()} onClick={saveDevice}>
            {device.name.trim() ? t('common.save') : t('common.nameMissing')}
          </button>
        )}>
        {device && (
          <form className="form card form-card" onSubmit={(e) => { e.preventDefault(); saveDevice(); }}>
            <label htmlFor="dev-name">{t('beans.name')}</label>
            <input id="dev-name" maxLength={TEXT_MAX} value={device.name} autoComplete="off" onChange={(e) => setDevice({ ...device, name: e.target.value })} />
            {device.kind === 'grinder' && (
              <>
                <div className="field-label">{t('more.scale')}</div>
                <Segmented label={t('more.scale')} value={device.grind.type}
                  onChange={(type) => setDevice({ ...device, grind: { ...device.grind, type, step: type === 'stepped' ? 1 : 0.1 } })}
                  options={[{ id: 'stepped', label: t('more.stepped') }, { id: 'stepless', label: t('more.stepless') }]} />
                <div className="card set-card set-pair">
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
                <div className="card set-card set-pair">
                  <Stepper id="t-min" label={t('more.tempMin')} value={device.params.temperature.min} onChange={(v) => setDevice({ ...device, params: { ...device.params, temperature: { ...device.params.temperature, min: v } } })} step={1} min={-10} max={0} />
                  <Stepper id="t-max" label={t('more.tempMax')} value={device.params.temperature.max} onChange={(v) => setDevice({ ...device, params: { ...device.params, temperature: { ...device.params.temperature, max: v } } })} step={1} min={0} max={10} />
                </div>
              </>
            )}
            <label htmlFor="dev-note">{t('beans.note')}</label>
            <textarea id="dev-note" rows={2} maxLength={NOTE_MAX} value={device.note || ''} placeholder={t('more.devNotePh')}
              onChange={(e) => setDevice({ ...device, note: e.target.value })} />
            {device.id && device.id !== data.active[device.kind] && (
              <button type="button" className="btn" onClick={() => { actions.saveDevice({ ...device, retired: !device.retired }); toast(t(device.retired ? 'toast.deviceReactivated' : 'toast.deviceRetired')); setDevice(null); }}>
                {t(device.retired ? 'more.reactivate' : 'more.retire')}
              </button>
            )}
          </form>
        )}
      </Sheet>

      {/* Automatische Sicherungen: Gelöschtes zurückholen (nur Fehlendes, nichts wird überschrieben) */}
      <Sheet open={snapsOpen} title={t('snap.title')} onClose={() => { setSnapsOpen(false); setConfirmSnap(null); }}>
        <p className="muted small">{t('snap.hint')}</p>
        <ul className="card snap-list">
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
            <button type="button" className="btn danger" onClick={() => { actions.replaceAll(pendingImport.data); if (pendingImport.prefs) updatePrefs(pendingImport.prefs); setPendingImport(null); setImportOpen(false); setImportText(''); toast(t('toast.imported')); }}>
              {t('more.replace')}
            </button>
          </>
        ) : (
          <button type="button" className="btn primary big" disabled={!importText.trim()} onClick={() => checkImport(importText)}>{t('more.check')}</button>
        )}>
        {pendingImport ? (
          <>
            <p>{t('more.importSummary', { ...count(pendingImport.data), curBeans: count(data).beans, curShots: count(data).shots })}</p>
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
    </>
  );
}
