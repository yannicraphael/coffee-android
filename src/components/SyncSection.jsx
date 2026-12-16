// Konto und Abgleich (erste Karte in «Mehr»): wer angemeldet ist, Status, Abmelden.
// Angemeldet wird beim Start (LoginScreen). Wer «Ohne Konto weiter» gewählt hat, kann sich hier anmelden.
import { useI18n } from '../i18n/i18n.jsx';

export default function SyncSection({ sync, prefs, updatePrefs, person }) {
  const { t, lang } = useI18n();
  if (!sync.available) {
    return (
      <section className="card">
        <h2 className="card-title">{t('sync.title')}</h2>
        <p className="muted small">{t('sync.unavailable')}</p>
      </section>
    );
  }
  if (!prefs?.syncOn) {
    return (
      <section className="card" id="sync-card">
        <h2 className="card-title">{t('sync.title')}</h2>
        <p className="muted small">{t('sync.localOnly')}</p>
        <div className="row-actions wrap">
          <button type="button" className="btn primary" onClick={() => updatePrefs({ localOnly: false })}>{t('sync.login')}</button>
        </div>
      </section>
    );
  }
  const when = sync.lastSync ? new Date(sync.lastSync).toLocaleString(lang === 'de' ? 'de-CH' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }) : null;
  return (
    <section className="card" id="sync-card">
      <h2 className="card-title">{t('sync.title')}</h2>
      <p className="muted small">{t('sync.hint')}</p>
      {sync.user && <p className="small"><strong>{t('sync.as', { email: sync.user })}</strong></p>}
      {person && <p className="small">{t('sync.person', { name: person.name, initials: person.initials })}</p>}
      {sync.attention && <p className="small field-error" role="alert">{t('sync.attentionHint', { when: when || t('sync.never') })}</p>}
      <p className={`small ${sync.status === 'error' ? 'field-error' : 'muted'}`} role="status">
        {sync.status === 'error' && sync.error ? t(sync.error) : t(`sync.status.${sync.status}`)}
        {sync.status === 'ok' && ` · ${when ? t('sync.last', { when }) : t('sync.never')}`}
      </p>
      <div className="row-actions wrap">
        <button type="button" className="btn" onClick={() => sync.signOut()}>{t('sync.logout')}</button>
      </div>
      <p className="muted small">{t('sync.resetHint')}</p>
    </section>
  );
}
