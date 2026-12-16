// Sync-Stand dieses Handys (gespeichert unter "barista.sync"), als reine Funktionen ohne Netzwerk (gut testbar).
//   pushed:   pro Eintrag der Zeitstempel, der schon auf dem Server steht
//   seen:     pro Sammlung der neueste Zeitstempel, der schon gelesen wurde
//   fullPull: true = beim nächsten Abgleich zuerst ALLES vom Server laden und erst danach senden.
//             Gesetzt nach «Alles löschen», nach dem Einlesen eines Backups und beim allerersten Abgleich.
//             Grund: Sonst kämen nach dem Löschen nur die Änderungen der letzten 24 h zurück (Audit 2.2),
//             und ein älteres Backup könnte neuere Einträge auf dem Server überschreiben.
export const DAY = 86400000; // Sicherheitsabstand für leicht abweichende Handy-Uhren

export const freshSync = () => ({ pushed: {}, seen: {}, fullPull: true });

// Gespeicherten Stand vervollständigen. Ein alter Stand ohne fullPull läuft normal weiter.
export function normalizeSync(raw) {
  if (!raw || typeof raw !== 'object') return freshSync();
  return { ...raw, pushed: raw.pushed || {}, seen: raw.seen || {}, fullPull: Boolean(raw.fullPull) };
}

// Ab welchem Zeitstempel eine Sammlung vom Server gelesen wird (0 = alles).
export function watchSince(sync, kind) {
  if (sync.fullPull) return 0;
  return Math.max(0, (sync.seen[kind] || 0) - DAY);
}

// Dokumente vom Server merken: Was dort steht, muss nicht mehr gesendet werden.
export function noteRemote(sync, kind, docs) {
  for (const d of docs) {
    const key = kind === 'meta' ? 'meta' : `${kind}/${d.id}`;
    sync.pushed[key] = Math.max(sync.pushed[key] ?? -1, d.updatedAt || 0);
    sync.seen[kind] = Math.max(sync.seen[kind] || 0, d.updatedAt || 0);
  }
  return sync;
}

// Darf gesendet werden? Nach einem Neuanfang erst, wenn jede Sammlung einmal vollständig vom Server kam.
export function canPush(sync, ready, kinds) {
  return !sync.fullPull || kinds.every((k) => ready.has(k));
}
