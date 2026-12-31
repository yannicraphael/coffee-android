// Anmeldung beim ersten Start. Danach bleibt das Konto angemeldet, bis man sich unter «Mehr» abmeldet.
// «Ohne Konto weiter» startet die App nur für dieses Handy (Anmelden später unter «Mehr»).
import { useState } from 'react';
import { BigCup } from './Drawings.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function LoginScreen({ sync, onLocal }) {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const onLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    const err = await sync.signIn(email, password);
    setBusy(false);
    setError(err);
  };

  return (
    <main className="who">
      <BigCup />
      <h1>{t('login.title')}</h1>
      <p className="muted">{t('login.hint')}</p>
      <form className="form" onSubmit={onLogin}>
        <div className="field">
          <label htmlFor="login-email">{t('sync.email')}</label>
          <input id="login-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="login-pw">{t('sync.password')}</label>
          <input id="login-pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {/* Ohne technischen Code; vor dem ersten Anmelden passt «wird später abgeglichen» nicht (FM-27Q1-048). */}
        {error && <p className="field-error" role="alert">{t(error.key === 'sync.err.network' ? 'login.err.network' : error.key)}</p>}
        <button type="submit" className="btn primary big" disabled={busy || !email || !password}>{t('sync.login')}</button>
      </form>
      <button type="button" className="btn ghost btn-local" onClick={onLocal}>{t('login.local')}</button>
    </main>
  );
}
