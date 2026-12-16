// Anmeldung beim ersten Start. Danach bleibt das Konto angemeldet, bis man sich unter «Mehr» abmeldet.
// «Ohne Konto weiter» startet die App nur für dieses Handy (Anmelden später unter «Mehr»).
import { useState } from 'react';
import BeanIcon from './BeanIcon.jsx';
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
    <main className="screen who">
      <BeanIcon size={64} className="brand-icon" />
      <h1 className="screen-title">{t('login.title')}</h1>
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
        {error && <p className="field-error" role="alert">{t(error.key)} <span className="muted small">({error.code})</span></p>}
        <button type="submit" className="btn primary" disabled={busy || !email || !password}>{t('sync.login')}</button>
      </form>
      <button type="button" className="btn ghost btn-local" onClick={onLocal}>{t('login.local')}</button>
      <p className="muted small">{t('login.localHint')}</p>
    </main>
  );
}
