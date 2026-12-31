// Grundgerüst: Kopfzeile, Bildschirme und Tab-Leiste unten (Daumenzone).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { closeTopLayer } from './platform/backStack.js';
import { applyTheme } from './platform/theme.js';
import { createAwake } from './platform/awake.js';
import { initNative, keepScreenAwake } from './platform/native.js';
import { haptic, setHapticsEnabled } from './platform/haptics.js';
import BeanIcon from './components/BeanIcon.jsx';
import Icon from './components/Icon.jsx';
import { enterPage } from './components/motion.js';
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

const TABS = [
  { id: 'shot', icon: 'cup' },
  { id: 'history', icon: 'list' },
  { id: 'beans', icon: 'bean' },
  { id: 'analysis', icon: 'bars' },
  { id: 'more', icon: 'more' },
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
  // Meldung mit «Rückgängig» zum vorgemerkten Löschen: Sie geht weg, sobald endgültig gelöscht ist
  // (auch vorzeitig, z. B. wenn die App in den Hintergrund geht), sonst stünde ein totes «Rückgängig» da (FM-27Q1-005).
  const deleteToast = useRef(null);
  const toastRef = useRef(toast);
  toastRef.current = toast;
  if (!pd.current) {
    pd.current = createPendingDelete({
      commit: (p) => {
        if (p.kind === 'bean') latest.current.deleteBean(p.id); else latest.current.deleteShot(p.id);
        if (deleteToast.current) { toastRef.current.dismiss(deleteToast.current); deleteToast.current = null; }
      },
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
    deleteToast.current = toast(text, { duration: UNDO_MS, action: { label: t('common.undo'), onClick: () => { deleteToast.current = null; if (pd.current.undo()) { haptic.light(); toast(t('toast.restored')); } } } });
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
  // Stand von Verlauf, Auswertung und Bohnenliste beim Tab-Wechsel merken, solange die App offen ist (UM-27Q1-063, 066).
  const keep = useRef({});
  const scrolls = useRef({});
  const pendingScroll = useRef(null);
  const goTo = useCallback((id, options = null) => {
    const { from, ...rest } = options || {};
    const opts = options && rest;
    // Ohne Auftrag (Tab angetippt) zurück an die alte Scroll-Stelle; mit Auftrag nach oben.
    if (tab !== 'knowledge') scrolls.current[tab] = window.scrollY;
    pendingScroll.current = !opts && id !== tab ? scrolls.current[id] || 0 : null;
    // Wissen ist ein Abstecher: Der Weg zurück (trail) bleibt, damit nach dem Zurückkommen alles wie vorher ist.
    if (id !== 'knowledge') setTrail((tr) => (from ? [...tr, from] : []));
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
  const [editDraft, setEditDraft] = useState(null); // Getipptes nach «Rückgängig» bei «Verworfen»
  const editLeave = useRef(null);
  const startEdit = (s, from) => { setEditShot(s); setEditDraft(null); setEditFrom(from); setTab('shot'); setIntent(null); window.scrollTo(0, 0); };
  const endEdit = () => { setEditShot(null); show(editFrom || { tab: 'history' }); };
  // «Rückgängig» nach «Verworfen»: Bearbeiten mit dem Getippten wieder öffnen, Rückweg bleibt.
  const reopenEdit = (s, kept) => { setEditShot(s); setEditDraft(kept); setTab('shot'); setIntent(null); window.scrollTo(0, 0); };
  // Bezug, der gerade bearbeitet wird, wurde gelöscht (hier oder auf dem anderen Handy): Bearbeiten beenden.
  useEffect(() => {
    if (editShot && !data.shots.some((s) => s.id === editShot.id)) setEditShot(null);
  }, [editShot, data.shots]);
  // Zurück aus Wissen. Zur Bohnen-Seite mit restore: Formular und offene Bohne kommen zurück (FM-27Q1-021).
  const beansStash = useRef(null);
  const leaveKnowledge = () => {
    const back = intent?.from || 'more';
    setTab(back);
    setIntent(back === 'beans' ? { restore: true } : null);
    window.scrollTo(0, 0);
  };
  const clearIntent = useCallback(() => setIntent(null), []);

  // Zurücktaste: erst offene Sheets schliessen, dann den Sprung zurück (trail), dann zum Bezug-Tab, dann Bearbeiten beenden, zuletzt App verlassen.
  const backRef = useRef(null);
  backRef.current = () => {
    if (closeTopLayer()) return true;
    if (tab === 'knowledge') { leaveKnowledge(); return true; }
    if (trail.length && (tab === 'history' || tab === 'analysis' || (tab === 'shot' && !editShot))) { goBack(); return true; }
    if (tab !== 'shot') { goTo('shot'); return true; }
    // Wie «Abbrechen»: zurück an den Ausgangsort, nicht ins leere «Bezug erfassen» (FM-27Q1-007).
    if (editShot) { (editLeave.current || endEdit)(); return true; }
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

  useLayoutEffect(() => {
    if (pendingScroll.current == null) return;
    window.scrollTo(0, pendingScroll.current);
    pendingScroll.current = null;
  }, [tab]);

  // Bildschirmtastatur offen (die App wird darüber kürzer, MainActivity.java): Tab-Leiste weg, Speichern-Leiste
  // direkt über der Tastatur, das gewählte Feld frei sichtbar (UM-27Q1-003).
  useEffect(() => {
    let full = window.innerHeight;
    const typing = () => {
      const el = document.activeElement;
      return el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'range'].includes(el.type)));
    };
    const update = () => {
      if (!typing()) full = Math.max(full, window.innerHeight);
      const open = typing() && window.innerHeight < full - 120;
      const was = document.documentElement.classList.contains('kb-open');
      document.documentElement.classList.toggle('kb-open', open);
      if (open && !was) requestAnimationFrame(() => document.activeElement?.scrollIntoView?.({ block: 'center' }));
    };
    window.addEventListener('resize', update);
    document.addEventListener('focusin', update);
    const later = () => setTimeout(update, 0);
    document.addEventListener('focusout', later);
    return () => {
      window.removeEventListener('resize', update);
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', later);
      document.documentElement.classList.remove('kb-open');
    };
  }, []);

  // Seitenwechsel: Die neue Seite gleitet kurz aus der Richtung des Tabs herein. Wissen und Bearbeiten kommen von rechts.
  const mainRef = useRef(null);
  const tabIndex = TABS.findIndex((tb) => tb.id === (tab === 'knowledge' ? intent?.from || 'more' : tab));
  const place = tabIndex + (tab === 'knowledge' || (editShot && tab === 'shot') ? 0.5 : 0);
  const lastPlace = useRef(place);
  useLayoutEffect(() => {
    const from = lastPlace.current;
    lastPlace.current = place;
    if (from !== place) enterPage(mainRef.current, place > from ? 18 : -18);
  }, [place]);

  const screenProps = { data, actions, goTo, me, prefs, updatePrefs, sync };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          {/* Eine Unterseite (z. B. eine Bohne) setzt hier «Zurück» und ihre Knöpfe ein, der Titel macht dann Platz. */}
          <div id="page-slot" className="page-slot" />
          {/* Nach einem Sprung (z. B. von der Bohnen-Seite in den Verlauf) führt «Zurück» dorthin, nicht nur die Zurücktaste (FM-27Q1-022). */}
          {trail.length > 0 && (tab === 'history' || tab === 'analysis' || (tab === 'shot' && !editShot)) && (
            <button type="button" className="icon-btn trail-back" aria-label={t('common.back')} onClick={goBack}><Icon name="left" size={24} /></button>
          )}
          <h1 className="screen-title">{editShot && tab === 'shot' ? t('title.editShot') : t(`title.${tab}`)}</h1>
          {!persistent && <button type="button" className="badge warn-badge badge-btn" onClick={() => goTo('more')}>{t('badge.notSaved')}</button>}
          {sync.attention && (
            <button type="button" className="icon-btn topbar-btn sync-alert" aria-label={t('sync.attention')} title={t('sync.attention')}
              onClick={() => goTo('more')}>
              <Icon name="cloud" />
              <span className="sync-dot" aria-hidden="true" />
            </button>
          )}
          <button type="button" className={`icon-btn topbar-btn ${tab === 'knowledge' ? 'on' : ''}`} aria-label={t('knowledge.open')}
            aria-pressed={tab === 'knowledge'} onClick={() => (tab === 'knowledge' ? leaveKnowledge() : goTo('knowledge'))}>
            <Icon name="book" />
          </button>
        </div>
      </header>

      <main ref={mainRef} className={`screen screen-${tab}`}>
        {/* Neues Formular bleibt immer geladen (auch während des Bearbeitens), damit nichts verloren geht. */}
        <div hidden={tab !== 'shot' || Boolean(editShot)}>
          <ShotScreen key="new" {...screenProps} editShot={null} active={tab === 'shot' && !editShot} intent={tab === 'shot' && !editShot ? intent : null} clearIntent={clearIntent} />
        </div>
        {editShot && (
          <div hidden={tab !== 'shot'}>
            <ShotScreen key={editShot.id} {...screenProps} editShot={editShot} draft={editDraft} active={tab === 'shot'} intent={null} clearIntent={clearIntent}
              onDone={endEdit} onReopen={reopenEdit} leaveRef={editLeave} />
          </div>
        )}
        {tab === 'history' && <HistoryScreen {...screenProps} intent={intent} clearIntent={clearIntent} onEdit={startEdit} keep={keep.current} />}
        {tab === 'beans' && <BeansScreen {...screenProps} intent={intent} clearIntent={clearIntent} onEditShot={startEdit} goBack={trail.length ? goBack : null} stash={beansStash} keep={keep.current} />}
        {tab === 'analysis' && <AnalysisScreen {...screenProps} intent={intent} clearIntent={clearIntent} keep={keep.current} />}
        {tab === 'knowledge' && <KnowledgeScreen key={intent?.chapter || 'list'} initialId={intent?.chapter || null} fromLink={Boolean(intent?.chapter)} onBack={leaveKnowledge} />}
        {tab === 'more' && <MoreScreen {...screenProps} persistent={persistent} snapshots={snapshots} setMe={setMe} account={account} onIntro={() => setIntroOpen(true)} />}
      </main>

      <OnboardingSheet open={introOpen} onClose={() => { setIntroOpen(false); if (!prefs.onboarded) updatePrefs({ onboarded: true }); }} />

      <nav className="tabbar" aria-label={t('nav.label')}>
        <span className="tab-pill" aria-hidden="true" style={{ opacity: tab === 'knowledge' ? 0 : 1, transform: `translateX(${tabIndex * 100}%)` }} />
        {TABS.map((tb) => (
          <button key={tb.id} type="button" className={`tab ${tab === tb.id ? 'on' : ''}`} aria-current={tab === tb.id ? 'page' : undefined}
            onClick={() => goTo(tb.id)}>
            <Icon name={tb.icon} size={24} />
            <span>{t(`tab.${tb.id}`)}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
