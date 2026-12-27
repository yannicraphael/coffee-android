// Grundgerüst: Kopfzeile, Bildschirme und Tab-Leiste unten (Daumenzone).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { closeTopLayer } from './platform/backStack.js';
import { applyTheme } from './platform/theme.js';
import { createAwake } from './platform/awake.js';
import { initNative, keepScreenAwake } from './platform/native.js';
import { haptic, setHapticsEnabled } from './platform/haptics.js';
import BeanIcon from './components/BeanIcon.jsx';
import { ToastProvider, useToast } from './components/Toast.jsx';
import { createPendingDelete, hidePending, UNDO_MS } from './data/pendingDelete.js';
import { useBarista } from './data/useBarista.js';
import { I18nProvider, useI18n } from './i18n/i18n.jsx';
import ShotScreen from './screens/ShotScreen.jsx';
import HistoryScreen from './screens/HistoryScreen.jsx';
import BeansScreen from './screens/BeansScreen.jsx';
import MoreScreen from './screens/MoreScreen.jsx';
import AnalysisScreen from './screens/AnalysisScreen.jsx';
import KnowledgeScreen from './screens/KnowledgeScreen.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import LoadErrorScreen from './components/LoadErrorScreen.jsx';
import WhoAmI from './components/WhoAmI.jsx';
import OnboardingSheet from './components/OnboardingSheet.jsx';
import { useSync } from './sync/useSync.js';
import { personForUid } from './sync/accounts.js';

const icon = (d) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);

const TABS = [
  { id: 'shot', icon: icon(<><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" /><path d="M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3" /></>) },
  { id: 'history', icon: icon(<><path d="M4 6h16M4 12h16M4 18h10" /></>) },
  { id: 'beans', icon: icon(<><ellipse cx="12" cy="12" rx="6" ry="9" transform="rotate(-30 12 12)" /><path d="M14.5 4.5c-3 3 1 6-2 9s-1 4-2.5 6" /></>) },
  { id: 'analysis', icon: icon(<><path d="M5 20V11M12 20V4M19 20v-6" /></>) },
  { id: 'more', icon: icon(<><circle cx="5" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="19" cy="12" r="1.4" /></>) },
];

export default function App() {
  const { data, loadError, recover, persistent, actions, snapshots, prefs, updatePrefs, lang, setLang, me, setMe } = useBarista();
  const sync = useSync({ data, prefs: loadError ? null : prefs, updatePrefs, applyRemote: actions.applyRemote });
  // Hell oder dunkel, sobald die Einstellungen geladen sind (gilt auch für Anmeldung und Fehler-Bildschirm).
  const theme = prefs ? prefs.theme || 'system' : null;
  useEffect(() => (theme ? applyTheme(theme) : undefined), [theme]);
  // «Alles löschen» und Backup einlesen ersetzen alle Daten: danach den Sync neu aufsetzen,
  // damit alles aus der Cloud zurückkommt (siehe sync/syncState.js).
  const allActions = {
    ...actions,
    resetAll(t) { actions.resetAll(t); sync.restart(); },
    replaceAll(d) { actions.replaceAll(d); sync.restart(); },
  };
  if (loadError) {
    // Danach alles frisch vom Server holen: Der alte Sync-Stand passt nicht mehr zu den neuen Daten.
    const onRecover = async (snap) => {
      const ok = await recover(snap);
      if (ok) sync.restart();
      return ok;
    };
    return <LoadErrorScreen kind={loadError} lang={lang} snapshots={snapshots} onRecover={onRecover} />;
  }
  if (!data || !lang) {
    return (
      <div className="splash">
        <BeanIcon size={64} className="brand-icon" />
      </div>
    );
  }
  // Mit Sync: erst anmelden (bleibt danach bestehen). Solange das gespeicherte Konto geprüft wird, Splash.
  // «Ohne Konto weiter» (prefs.localOnly) überspringt das Anmelden; unter «Mehr» geht es später.
  const waiting = sync.available && prefs.syncOn && (sync.status === 'off' || sync.status === 'connecting');
  const needLogin = sync.available && !prefs.localOnly && (!prefs.syncOn || sync.status === 'signedout');
  // Angemeldet: Die Person ergibt sich aus dem Konto (keine Frage «Wer bist du?»). Sonst wie bisher pro Handy gewählt.
  const account = sync.available && prefs.syncOn ? personForUid(sync.uid) : null;
  const who = account || me;
  if (waiting) {
    return (
      <div className="splash">
        <BeanIcon size={64} className="brand-icon" />
      </div>
    );
  }
  return (
    <I18nProvider lang={lang} setLang={setLang}>
      {needLogin ? <LoginScreen sync={sync} onLocal={() => updatePrefs({ syncOn: false, localOnly: true })} />
        : who ? <ToastProvider><AppBody sync={sync} data={data} persistent={persistent} snapshots={snapshots} actions={allActions} me={who} account={account} setMe={setMe} prefs={prefs} updatePrefs={updatePrefs} /></ToastProvider>
          : <WhoAmI people={data.people} onPick={setMe} />}
    </I18nProvider>
  );
}

function AppBody({ sync, data: realData, persistent, snapshots, actions: realActions, me, account, setMe, prefs, updatePrefs }) {
  const { t } = useI18n();
  const toast = useToast();

  // Löschen mit Rückgängig (siehe data/pendingDelete.js): Die Bildschirme sehen die Daten ohne den
  // vorgemerkten Eintrag, die echten Daten (und damit der Sync) ändern sich erst nach 5 s.
  const [pending, setPending] = useState(null);
  const latest = useRef(realActions);
  latest.current = realActions;
  const pd = useRef(null);
  if (!pd.current) {
    pd.current = createPendingDelete({
      commit: (p) => (p.kind === 'bean' ? latest.current.deleteBean(p.id) : latest.current.deleteShot(p.id)),
      onChange: setPending,
    });
  }
  useEffect(() => {
    const onHidden = () => { if (document.hidden) pd.current.flush(); };
    document.addEventListener('visibilitychange', onHidden);
    return () => { document.removeEventListener('visibilitychange', onHidden); pd.current.flush(); };
  }, []);
  const data = useMemo(() => hidePending(realData, pending), [realData, pending]);
  const requestDelete = (kind, id) => {
    const n = kind === 'bean' ? realData.shots.filter((s) => s.beanId === id).length : 0;
    pd.current.request(kind, id);
    const text = kind === 'shot' ? t('toast.shotDeleted')
      : n === 0 ? t('toast.beanDeletedOnly') : t(n === 1 ? 'toast.beanDeletedOne' : 'toast.beanDeletedN', { n });
    toast(text, { duration: UNDO_MS, action: { label: t('common.undo'), onClick: () => { if (pd.current.undo()) { haptic.light(); toast(t('toast.restored')); } } } });
  };
  const actions = {
    ...realActions,
    deleteShot: (id) => requestDelete('shot', id),
    deleteBean: (id) => requestDelete('bean', id),
    // Alles löschen oder Backup einlesen ersetzt alle Daten: eine offene Vormerkung verfällt still.
    resetAll: (x) => { pd.current.undo(); realActions.resetAll(x); },
    replaceAll: (x) => { pd.current.undo(); realActions.replaceAll(x); },
    restoreSnapshot: (x) => { pd.current.undo(); realActions.restoreSnapshot(x); },
  };
  useEffect(() => setHapticsEnabled(prefs.haptics), [prefs.haptics]);
  const [tab, setTab] = useState('shot');
  const [intent, setIntent] = useState(null);
  const [editShot, setEditShot] = useState(null);
  const [editFrom, setEditFrom] = useState(null); // wohin es nach dem Bearbeiten geht: { tab, intent }
  // Weg zurück nach einem Sprung zwischen Verlauf und Bohnen-Seite: Stapel aus { tab, intent } (opts.from bei goTo).
  const [trail, setTrail] = useState([]);
  const [introOpen, setIntroOpen] = useState(!prefs.onboarded);

  // Tab-Wechsel ändert nichts am angefangenen Bezug (Audit 2.12): Das Formular bleibt immer geladen, nur versteckt.
  // Auch ein angefangenes Bearbeiten bleibt offen, bis du speicherst oder abbrichst. Nur ein Sprung mit Auftrag
  // (z. B. «Als Start verwenden» auf der Bohnen-Seite) beendet das Bearbeiten, weil er das neue Formular füllt.
  const goTo = useCallback((id, options = null) => {
    const { from, ...rest } = options || {};
    const opts = options && rest;
    setTrail((tr) => (from ? [...tr, from] : []));
    if (id === 'knowledge') {
      setIntent({ chapter: opts?.chapter || null, from: tab === 'knowledge' ? intent?.from || 'more' : tab });
      setTab('knowledge');
      window.scrollTo(0, 0);
      return;
    }
    setTab(id);
    setIntent(opts);
    if (id === 'shot' && opts) setEditShot(null);
    window.scrollTo(0, 0);
  }, [tab, intent]);
  const show = (target) => { setTab(target.tab); setIntent(target.intent || null); window.scrollTo(0, 0); };
  const goBack = () => { show(trail[trail.length - 1]); setTrail(trail.slice(0, -1)); };
  const startEdit = (s, from) => { setEditShot(s); setEditFrom(from); setTab('shot'); setIntent(null); window.scrollTo(0, 0); };
  const endEdit = () => { setEditShot(null); show(editFrom || { tab: 'history' }); };
  // Bezug, der gerade bearbeitet wird, wurde gelöscht (hier oder auf dem anderen Handy): Bearbeiten beenden.
  useEffect(() => {
    if (editShot && !data.shots.some((s) => s.id === editShot.id)) setEditShot(null);
  }, [editShot, data.shots]);
  const leaveKnowledge = () => { setTab(intent?.from || 'more'); setIntent(null); window.scrollTo(0, 0); };
  const clearIntent = useCallback(() => setIntent(null), []);

  // Zurücktaste: erst offene Sheets schliessen, dann den Sprung zurück (trail), dann zum Bezug-Tab, dann Bearbeiten beenden, zuletzt App verlassen.
  const backRef = useRef(null);
  backRef.current = () => {
    if (closeTopLayer()) return true;
    if (tab === 'knowledge') { leaveKnowledge(); return true; }
    if (trail.length && (tab === 'history' || tab === 'analysis')) { goBack(); return true; }
    if (tab !== 'shot') { goTo('shot'); return true; }
    if (editShot) { setEditShot(null); return true; }
    return false;
  };
  useEffect(() => {
    let off = () => {};
    let gone = false;
    initNative({ onBack: () => backRef.current(), onPause: () => pd.current.flush() }).then((fn) => { if (gone) fn(); else off = fn; });
    return () => { gone = true; off(); };
  }, []);
  useEffect(() => {
    // Bildschirm auf «Bezug» anlassen, aber nur bis 3 Minuten nach der letzten Berührung (Akku).
    if (tab !== 'shot') return undefined;
    const awake = createAwake(keepScreenAwake);
    const touch = () => awake.touch();
    const onVisible = () => { if (document.visibilityState === 'visible') awake.touch(); };
    // input: Tippen auf der Bildschirmtastatur löst kein pointerdown aus.
    const events = ['pointerdown', 'input'];
    awake.touch();
    events.forEach((name) => document.addEventListener(name, touch, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      events.forEach((name) => document.removeEventListener(name, touch, { capture: true }));
      document.removeEventListener('visibilitychange', onVisible);
      awake.release();
    };
  }, [tab]);

  const screenProps = { data, actions, goTo, me, prefs, updatePrefs, sync };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <BeanIcon size={26} className="brand-icon" />
          <h1 className="screen-title">{editShot && tab === 'shot' ? t('title.editShot') : t(`title.${tab}`)}</h1>
          {!persistent && <button type="button" className="badge warn-badge badge-btn" onClick={() => goTo('more')}>{t('badge.notSaved')}</button>}
          {sync.attention && (
            <button type="button" className="icon-btn topbar-btn sync-alert" aria-label={t('sync.attention')} title={t('sync.attention')}
              onClick={() => goTo('more')}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 9.1 4.5 4.5 0 0 0 7 18z" /><path d="M12 9.5v3.5M12 15.6v.01" /></svg>
              <span className="sync-dot" aria-hidden="true" />
            </button>
          )}
          <button type="button" className={`icon-btn topbar-btn ${tab === 'knowledge' ? 'on' : ''}`} aria-label={t('knowledge.open')}
            aria-pressed={tab === 'knowledge'} onClick={() => (tab === 'knowledge' ? leaveKnowledge() : goTo('knowledge'))}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /><path d="M9 8h6" /></svg>
          </button>
        </div>
      </header>

      <main className={`screen screen-${tab}`}>
        {/* Neues Formular bleibt immer geladen (auch während des Bearbeitens), damit nichts verloren geht. */}
        <div hidden={tab !== 'shot' || Boolean(editShot)}>
          <ShotScreen key="new" {...screenProps} editShot={null} intent={tab === 'shot' && !editShot ? intent : null} clearIntent={clearIntent} />
        </div>
        {editShot && (
          <div hidden={tab !== 'shot'}>
            <ShotScreen key={editShot.id} {...screenProps} editShot={editShot} intent={null} clearIntent={clearIntent}
              onDone={endEdit} />
          </div>
        )}
        {tab === 'history' && <HistoryScreen {...screenProps} intent={intent} clearIntent={clearIntent} onEdit={startEdit} />}
        {tab === 'beans' && <BeansScreen {...screenProps} intent={intent} clearIntent={clearIntent} onEditShot={startEdit} goBack={trail.length ? goBack : null} />}
        {tab === 'analysis' && <AnalysisScreen {...screenProps} intent={intent} clearIntent={clearIntent} />}
        {tab === 'knowledge' && <KnowledgeScreen key={intent?.chapter || 'list'} initialId={intent?.chapter || null} fromLink={Boolean(intent?.chapter)} onBack={leaveKnowledge} />}
        {tab === 'more' && <MoreScreen {...screenProps} persistent={persistent} snapshots={snapshots} setMe={setMe} account={account} onIntro={() => setIntroOpen(true)} />}
      </main>

      <OnboardingSheet open={introOpen} onClose={() => { setIntroOpen(false); if (!prefs.onboarded) updatePrefs({ onboarded: true }); }} />

      <nav className="tabbar" aria-label={t('nav.label')}>
        {TABS.map((tb) => (
          <button key={tb.id} type="button" className={`tab ${(tab === tb.id || (tab === 'knowledge' && tb.id === (intent?.from || 'more'))) ? 'on' : ''}`} aria-current={tab === tb.id ? 'page' : undefined}
            onClick={() => goTo(tb.id)}>
            {tb.icon}
            <span>{t(`tab.${tb.id}`)}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
