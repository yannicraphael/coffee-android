// Mehr: ähnliche Schreibweisen von Rösterei und Herkunft vereinheitlichen (data/names.js).
// Unterseite von «Mehr», die Zeile dorthin erscheint nur, wenn es solche gibt. Zusammenführen geht an beide Handys, darum mit «Rückgängig».
import { useState } from 'react';
import Chips from './Chips.jsx';
import { useToast } from './Toast.jsx';
import { allDuplicateGroups } from '../data/names.js';
import { haptic } from '../platform/haptics.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function NameMerge({ beans, actions }) {
  const { t } = useI18n();
  const toast = useToast();
  const [pick, setPick] = useState({}); // gewählte Schreibweise je Gruppe
  const groups = allDuplicateGroups(beans);
  if (!groups.length) return null;
  const keyOf = (g) => `${g.field}:${g.values.map((v) => v.value).join('|')}`;

  const merge = (g) => {
    const target = pick[keyOf(g)] || g.target;
    const values = g.values.map((v) => v.value);
    const undo = actions.mergeNames(g.field, values, target);
    toast(t(undo.length === 1 ? 'names.mergedOne' : 'names.merged', { name: target, n: undo.length }), {
      action: { label: t('common.undo'), onClick: () => { actions.unmergeNames(g.field, undo, target); haptic.light(); toast(t('toast.restored')); } },
    });
  };

  return (
    <>
      {groups.map((g) => {
        const k = keyOf(g);
        const target = pick[k] || g.target;
        return (
          <section key={k} className="card">
            <h3 className="card-title">{t(`names.field.${g.field}`)}</h3>
            <Chips label={t(`names.field.${g.field}`)} value={target} onChange={(v) => setPick({ ...pick, [k]: v })}
              options={g.values.map((v) => ({ id: v.value, label: `${v.value} (${v.count})` }))} />
            <button type="button" className="btn block" onClick={() => merge(g)}>{t('names.mergeBtn', { name: target })}</button>
          </section>
        );
      })}
    </>
  );
}
