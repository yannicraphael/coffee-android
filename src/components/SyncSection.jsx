// Anmeldung und Status des Syncs (Karte in "Mehr").
import { useState } from 'react';
import { useI18n } from '../i18n/i18n.jsx';
import { useToast } from './Toast.jsx';

export default function SyncSection({ sync }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!sync.available) {
    return (
      <section className="card">
        <h2 className="card-title">{t('sync.title')}</h2>
        <p className="muted small">{t('sync.unavailable')}</p>
      </section>
    );
  }

  const signedIn = Boolean(sync.user);
  const when = sync.lastSync ? new Date(sync.lastSync).toLocaleString(lang === 'de' ? 'de-CH' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }) : null;
  const onLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    const err = await sync.signIn(email, password);
    setBusy(false);
    setError(err);
    if (!err) { setPassword(''); toast(t('toast.syncLogin')); }
  };

  return (
    <section className="card">
      <h2 className="card-title">{t('sync.title')}</h2>
      <p className="muted small">{t('sync.hint')}</p>
      {signedIn ? (
        <>
          <p className="small"><strong>{t('sync.as', { email: sync.user })}</strong></p>
          <p className={`small ${sync.status === 'error' ? 'field-error' : 'muted'}`} role="status">
            {sync.status === 'error' && sync.error ? t(sync.error) : t(`sync.status.${sync.status}`)}
            {sync.status === 'ok' && ' · '}
            {sync.status === 'ok' && (when ? t('sync.last', { when }) : t('sync.never'))}
          </p>
          <div className="row-actions wrap">
            <button type="button" className="btn primary" onClick={() => sync.syncNow()}>{t('sync.now')}</button>
            <button type="button" className="btn" onClick={() => sync.signOut()}>{t('sync.logout')}</button>
          </div>
          <p className="muted small">{t('sync.resetHint')}</p>
        </>
      ) : (
        <form className="form" onSubmit={onLogin}>
          <div className="field">
            <label htmlFor="sync-email">{t('sync.email')}</label>
            <input id="sync-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="sync-pw">{t('sync.password')}</label>
            <input id="sync-pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="field-error" role="alert">{t(error)}</p>}
          <button type="submit" className="btn primary" disabled={busy || !email || !password}>{t('sync.login')}</button>
        </form>
      )}
    </section>
  );
}
