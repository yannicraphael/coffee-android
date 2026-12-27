// Zentraler App-Zustand. Lädt beim Start über die Speicherschicht und speichert nach jeder Änderung.
// updatedAt an jedem Eintrag bereitet die spätere Synchronisation vor (neuere Änderung gewinnt).
import { useCallback, useEffect, useRef, useState } from 'react';
import { storage } from '../storage/storage.js';
import { currentBatch, daysSince } from './coffee.js';
import { RATING_MAX, demoData, emptyData, uid } from './model.js';
import { backupFilesNext, fileBackupDue, toBackupJson } from './exportImport.js';
import { isNative } from '../platform/native.js';
import { writeDocument } from '../platform/files.js';
import { defaultLang, makeT } from '../i18n/i18n.jsx';
import { mergeRemote, trackChanges } from '../sync/merge.js';
import { mergeNames, unmergeNames } from './names.js';
import { addSnapshot, makeSnapshot, restoreMissing, snapshotDue, snapshotData } from './extras.js';

export function useBarista() {
  const [data, setData] = useState(null);
  const [persistent, setPersistent] = useState(true);
  const [prefs, setPrefs] = useState(null); // Einstellungen dieses Handys: Sprache, wer ich bin
  const loaded = useRef(false);
  const [loadError, setLoadError] = useState(null); // 'read' | 'broken' | 'newer': dann wird nichts gespeichert
  const [snapshots, setSnapshots] = useState([]); // automatische Sicherungen im Handy, neueste zuerst

  useEffect(() => {
    let cancelled = false;
    Promise.all([storage.load(), storage.loadPrefs()]).then(([{ data: loadedData, error }, prefs]) => {
      if (cancelled) return;
      const l = prefs.lang === 'de' || prefs.lang === 'en' ? prefs.lang : defaultLang();
      if (error) {
        // Nichts speichern (loaded bleibt false), bis du dich auf dem Fehler-Bildschirm entscheidest.
        setPrefs({ ...prefs, lang: l });
        setLoadError(error);
        storage.loadSnapshots().then((list) => { if (!cancelled) setSnapshots(list); });
        return;
      }
      const d = loadedData || emptyData(makeT(l));
      loaded.current = true;
      setPersistent(storage.persistent);
      setPrefs({ ...prefs, lang: l, me: d.people.some((p) => p.id === prefs.me) ? prefs.me : null });
      setData(d);
      // Etwa einmal pro Tag still eine Kopie ablegen (die letzten 7 bleiben). Sync ist keine Sicherung:
      // Gelöschtes verschwindet auf beiden Handys. Siehe «Frühere Stände» unter Mehr.
      storage.loadSnapshots().then((list) => {
        if (cancelled) return;
        if (loadedData && snapshotDue(list)) {
          const next = addSnapshot(list, makeSnapshot(d));
          if (next !== list) storage.saveSnapshots(next);
          setSnapshots(next);
        } else setSnapshots(list);
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loaded.current || !data) return;
    storage.save(data).then((ok) => setPersistent(ok && storage.persistent));
  }, [data]);

  const update = useCallback((fn) => setData((prev) => trackChanges(prev, fn(prev))), []);

  // Sprache und Profil sind Einstellungen dieses Handys und werden getrennt von den Daten gespeichert.
  const updatePrefs = useCallback((patch) => {
    setPrefs((p) => {
      const next = { ...p, ...patch };
      storage.savePrefs(next);
      return next;
    });
  }, []);
  const setLang = useCallback((l) => updatePrefs({ lang: l }), [updatePrefs]);
  const setMe = useCallback((id) => updatePrefs({ me: id }), [updatePrefs]);

  // Einmal pro Woche eine Datei im Ordner «Dokumente/Barista»: übersteht das Deinstallieren der App.
  const filing = useRef(false);
  useEffect(() => {
    if (!isNative || !loaded.current || !data || !prefs || filing.current || !fileBackupDue(prefs, data)) return;
    filing.current = true; // höchstens ein Versuch pro Start
    const next = backupFilesNext(prefs.fileBackup);
    writeDocument(next.name, toBackupJson(data), next.remove).then((ok) => updatePrefs({
      fileBackup: ok ? { at: Date.now(), names: next.names } : { ...prefs.fileBackup, failed: true },
    }));
  }, [data, prefs, updatePrefs]);

  // Nach einem Ladefehler weitermachen: mit einer Sicherung im Handy (snap) oder leer.
  // Der beschädigte Stand wird vorher aufgehoben; klappt das nicht, bleibt alles, wie es ist.
  const recover = async (snap) => {
    try {
      const d = snap ? snapshotData(snap, makeT(prefs.lang)) : emptyData(makeT(prefs.lang));
      if (!(await storage.keepBroken())) return false;
      loaded.current = true;
      setPrefs((p) => ({ ...p, me: d.people.some((x) => x.id === p.me) ? p.me : null }));
      setData(d);
      setLoadError(null);
      return true;
    } catch {
      return false;
    }
  };

  const actions = {
    saveShot(shot) {
      update((d) => {
        const bean = d.beans.find((b) => b.id === shot.beanId);
        const batch = bean?.batches?.find((b) => b.id === shot.batchId) || currentBatch(bean);
        const full = {
          ...shot,
          ...(shot.rating ? { rs: RATING_MAX } : {}),
          id: shot.id || uid('shot'),
          createdAt: shot.createdAt || Date.now(),
          updatedAt: Date.now(),
        };
        full.batchId = batch?.id ?? null;
        full.daysSinceRoast = batch ? daysSince(batch.roastDate, full.createdAt) : null;
        const exists = d.shots.some((s) => s.id === full.id);
        return {
          ...d,
          lastBeanId: full.beanId,
          shots: exists ? d.shots.map((s) => (s.id === full.id ? full : s)) : [...d.shots, full],
        };
      });
    },
    // «Nur Verbrauch» (data/quick.js). Rückgängig entfernt den Eintrag direkt, ohne Vormerkung.
    saveQuick(entry) {
      const id = uid('shot');
      actions.saveShot({ ...entry, id });
      return id;
    },
    removeQuick(id) {
      update((d) => ({ ...d, shots: d.shots.filter((s) => s.id !== id) }));
    },
    // Nachträgliche Bewertung (zweiter Schritt der Erfassung): Note, Regler, Tags, Notiz.
    rateShot(id, rating) {
      update((d) => ({
        ...d,
        shots: d.shots.map((s) => (s.id === id ? { ...s, ...rating, ...(rating.rating ? { rs: RATING_MAX } : {}), ratedAt: Date.now(), updatedAt: Date.now() } : s)),
      }));
    },
    setCurrency(currency) {
      update((d) => ({ ...d, currency }));
    },
    deleteShot(id) {
      update((d) => ({ ...d, shots: d.shots.filter((s) => s.id !== id) }));
    },
    // Bohne speichern. bean.batches ersetzt die Röstungen; die Tage seit Röstung aller
    // Bezüge dieser Bohne werden anhand ihrer Röstung neu berechnet.
    saveBean(bean) {
      const id = bean.id || uid('bean');
      update((d) => {
        const prev = d.beans.find((b) => b.id === id);
        const batches = (bean.batches || prev?.batches || []).map((b) => ({ createdAt: Date.now(), ...b }));
        const full = { archived: false, createdAt: Date.now(), ...prev, ...bean, id, batches, updatedAt: Date.now() };
        const beans = prev ? d.beans.map((b) => (b.id === id ? full : b)) : [...d.beans, full];
        const shots = d.shots.map((s) => {
          if (s.beanId !== id) return s;
          const batch = batches.find((b) => b.id === s.batchId) || currentBatch(full);
          return { ...s, batchId: batch?.id ?? null, daysSinceRoast: batch ? daysSince(batch.roastDate, s.createdAt) : null };
        });
        return { ...d, beans, shots, lastBeanId: prev ? d.lastBeanId : id };
      });
      return id;
    },
    // Neue Röstung (Packung) zu einer vorhandenen Bohne. Auch zwei Packungen vom selben
    // Rösttag sind möglich; davor fragt BatchSheet nach.
    // roastDate null = Röstdatum unbekannt (jede neue Packung ohne Datum ist eine eigene Röstung).
    addBatch(beanId, roastDate, batchId = uid('batch'), extra = {}) {
      update((d) => ({
        ...d,
        lastBeanId: beanId,
        beans: d.beans.map((b) => {
          if (b.id !== beanId) return b;
          return { ...b, archived: false, batches: [...(b.batches || []), { id: batchId, roastDate: roastDate || null, createdAt: Date.now(), ...(extra.price ? { price: extra.price } : {}), ...(extra.grams ? { grams: extra.grams } : {}) }], updatedAt: Date.now() };
        }),
      }));
    },
    // Bohne: Shop-Link oder «Wieder kaufen?» (yes | maybe | no | null) setzen.
    setBeanField(id, patch) {
      update((d) => ({ ...d, beans: d.beans.map((b) => (b.id === id ? { ...b, ...patch, updatedAt: Date.now() } : b)) }));
    },
    // Ähnliche Schreibweisen von Rösterei oder Herkunft vereinheitlichen (data/names.js).
    // Liefert die alten Werte, damit «Rückgängig» sie zurückholen kann.
    mergeNames(field, values, target) {
      const { undo } = mergeNames(data.beans, field, values, target);
      update((d) => ({ ...d, beans: mergeNames(d.beans, field, values, target).beans }));
      return undo;
    },
    unmergeNames(field, undo, target) {
      update((d) => ({ ...d, beans: unmergeNames(d.beans, field, undo, target) }));
    },
    // Gelöschtes aus einer Sicherung zurückholen (nur Fehlendes, siehe data/extras.js).
    restoreSnapshot(snap) {
      update((d) => restoreMissing(d, snap));
    },
    setBeanArchived(id, archived) {
      update((d) => ({ ...d, beans: d.beans.map((b) => (b.id === id ? { ...b, archived, updatedAt: Date.now() } : b)) }));
    },
    deleteBean(id) {
      update((d) => ({
        ...d,
        beans: d.beans.filter((b) => b.id !== id),
        shots: d.shots.filter((s) => s.beanId !== id),
        lastBeanId: d.lastBeanId === id ? null : d.lastBeanId,
      }));
    },
    saveDevice(device) {
      const id = device.id || uid('dev');
      update((d) => {
        const exists = d.devices.some((x) => x.id === id);
        const full = { retired: false, ...device, id, updatedAt: Date.now() };
        return { ...d, devices: exists ? d.devices.map((x) => (x.id === id ? full : x)) : [...d.devices, full] };
      });
      return id;
    },
    setActiveDevice(kind, id) {
      update((d) => ({ ...d, active: { ...d.active, [kind]: id } }));
    },
    setRecipe(recipe) {
      update((d) => ({ ...d, recipe: { ...d.recipe, ...recipe } }));
    },
    // Sync: Änderungen vom anderen Handy einspielen (neuere gewinnt, siehe sync/merge.js).
    applyRemote(remote) {
      setData((prev) => mergeRemote(prev, remote));
    },
    replaceAll(newData) {
      setData(newData);
    },
    loadDemo(t) {
      update((d) => {
        const demo = demoData(t);
        return {
          ...d,
          beans: [...d.beans.filter((b) => !b.demo), ...demo.beans],
          shots: [...d.shots.filter((s) => !s.demo), ...demo.shots],
          lastBeanId: demo.beans[0].id,
        };
      });
    },
    removeDemo() {
      update((d) => ({
        ...d,
        beans: d.beans.filter((b) => !b.demo),
        shots: d.shots.filter((s) => !s.demo),
        lastBeanId: d.beans.find((b) => b.id === d.lastBeanId)?.demo ? null : d.lastBeanId,
      }));
    },
    resetAll(t) {
      setData(emptyData(t));
    },
  };

  return { data, loadError, recover, persistent, actions, snapshots, prefs, updatePrefs, lang: prefs?.lang, me: prefs?.me, setLang, setMe };
}
