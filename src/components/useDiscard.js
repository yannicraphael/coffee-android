// Fenster mit Getipptem geschlossen (Wischen, ✕, Hintergrund, Zurücktaste): kurze Meldung «Verworfen» mit «Rückgängig»
// statt einer Rückfrage (Audit FM-27Q1-023, Entscheid Yannic 2026-12-30). Rückgängig öffnet das Fenster mit dem Getippten wieder.
import { useI18n } from '../i18n/i18n.jsx';
import { useToast } from './Toast.jsx';
import { haptic } from '../platform/haptics.js';
import { UNDO_MS } from '../data/pendingDelete.js';

// Hat sich am Formular etwas geändert? Vergleich als Text, Reihenfolge der Felder bleibt beim Bearbeiten gleich.
export const isDirty = (now, base) => JSON.stringify(now ?? null) !== JSON.stringify(base ?? null);

export function useDiscard() {
  const { t } = useI18n();
  const toast = useToast();
  return (restore) => toast(t('toast.discarded'), {
    duration: UNDO_MS,
    action: { label: t('common.undo'), onClick: () => { haptic.light(); restore(); } },
  });
}
