// Die gespeicherten Daten liessen sich nicht laden (storage.load, error). Bis du hier entscheidest, wird nichts
// überschrieben. Beschädigt: sichern, dann mit einer Sicherung im Handy oder leer weitermachen.
// Neuere App-Version oder Speicher nicht lesbar: nur sichern und neu starten, die Daten sind ja in Ordnung.
import { useState } from 'react';
import { storage } from '../storage/storage.js';
import { backupFileName, rawBackup } from '../data/exportImport.js';
import { usableSnapshot } from '../data/extras.js';
import { saveFile } from '../platform/files.js';
import { LANGUAGES, makeT } from '../i18n/i18n.jsx';

export default function LoadErrorScreen({ kind, lang, snapshots, onRecover }) {
  const t = makeT(lang);
  const locale = LANGUAGES.find((l) => l.id === lang)?.locale;
  const [message, setMessage] = useState(null);
  const [confirmFresh, setConfirmFresh] = useState(false);
  const snap = kind === 'broken' ? usableSnapshot(snapshots) : null;

  const save = async () => {
    try {
      const res = await saveFile(backupFileName('json'), rawBackup(await storage.loadRaw()), 'application/json');
      setMessage(res === 'saved' ? 'load.saved' : res === 'cancelled' ? 'toast.saveCancelled' : 'crash.exportFailed');
    } catch {
      setMessage('crash.exportFailed');
    }
  };
  const recover = async (from) => {
    if (!(await onRecover(from))) setMessage('load.recoverFailed');
  };

  return (
    <main className="crash">
      <h1>{t('load.title')}</h1>
      <p>{t(`load.text.${kind}`)}</p>
      {kind !== 'read' && <button type="button" className="btn primary big" onClick={save}>{t('crash.export')}</button>}
      <button type="button" className={`btn ${kind === 'read' ? 'primary big' : ''}`} onClick={() => window.location.reload()}>{t('crash.reload')}</button>
      {message && <p role="status">{t(message)}</p>}
      {kind === 'broken' && (
        <>
          <p className="muted small">{t('load.goOn')}</p>
          {snap && (
            <button type="button" className="btn" onClick={() => recover(snap)}>
              {t('load.fromCopy', { date: new Date(snap.at).toLocaleDateString(locale) })}
            </button>
          )}
          {confirmFresh ? (
            <div className="row-actions">
              <button type="button" className="btn" onClick={() => setConfirmFresh(false)}>{t('common.cancel')}</button>
              <button type="button" className="btn danger" onClick={() => recover(null)}>{t('load.freshReally')}</button>
            </div>
          ) : (
            <button type="button" className="btn ghost danger-text" onClick={() => setConfirmFresh(true)}>{t('load.fresh')}</button>
          )}
        </>
      )}
    </main>
  );
}
