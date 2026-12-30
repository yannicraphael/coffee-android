// «Nur 18 g»: speichert den Verbrauch sofort und meldet den neuen Vorrat, 5 s lang mit «Rückgängig».
// Gleich im Bezug und auf der Bohnen-Seite. Ein zweiter Tipp innert 1 s zählt nicht (data/quick.js tapGate).
import { useRef } from 'react';
import { useI18n } from '../i18n/i18n.jsx';
import { useToast } from './Toast.jsx';
import { haptic } from '../platform/haptics.js';
import { quickEntry, stockAfter, tapGate } from '../data/quick.js';
import { UNDO_MS } from '../data/pendingDelete.js';

// Ohne React, damit es testbar ist. Liefert die ID des neuen Eintrags, oder null, wenn der Tipp nicht zählte.
export function makeQuickEntry({ data, actions, me, t, toast, gate, feedback = haptic }) {
  return ({ bean, dose, drink, maker, drinker }) => {
    if (!gate()) return null;
    const entry = quickEntry({ bean, dose, drink, authorId: me, maker, drinker });
    const left = stockAfter(bean, data.shots, entry);
    const id = actions.saveQuick(entry);
    feedback.success();
    toast(left == null ? t('quick.saved', { g: entry.dose }) : t('quick.savedLeft', { g: entry.dose, left }), {
      detail: bean.name,
      duration: UNDO_MS,
      action: { label: t('common.undo'), onClick: () => { actions.removeQuick(id); feedback.light(); toast(t('quick.undone')); } },
    });
    return id;
  };
}

export function useQuickEntry({ data, actions, me }) {
  const { t } = useI18n();
  const toast = useToast();
  const gate = useRef(null);
  if (!gate.current) gate.current = tapGate();
  return makeQuickEntry({ data, actions, me, t, toast, gate: gate.current });
}
