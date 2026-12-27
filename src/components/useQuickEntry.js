// «Nur 18 g»: speichert den Verbrauch sofort und meldet den neuen Vorrat, 5 s lang mit «Rückgängig».
// Gleich im Bezug und auf der Bohnen-Seite.
import { useI18n } from '../i18n/i18n.jsx';
import { useToast } from './Toast.jsx';
import { haptic } from '../platform/haptics.js';
import { quickEntry, stockAfter } from '../data/quick.js';
import { UNDO_MS } from '../data/pendingDelete.js';

export function useQuickEntry({ data, actions, me }) {
  const { t } = useI18n();
  const toast = useToast();
  return ({ bean, dose, drink, maker, drinker }) => {
    const entry = quickEntry({ bean, dose, drink, authorId: me, maker, drinker });
    const left = stockAfter(bean, data.shots, entry);
    const id = actions.saveQuick(entry);
    haptic.success();
    toast(left == null ? t('quick.saved', { g: entry.dose }) : t('quick.savedLeft', { g: entry.dose, left }), {
      detail: bean.name,
      duration: UNDO_MS,
      action: { label: t('common.undo'), onClick: () => { actions.removeQuick(id); haptic.light(); toast(t('quick.undone')); } },
    });
  };
}
