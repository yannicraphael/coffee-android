// «Packung leer?» (Audit 2026-12-23, W1): eine Packung in einem Schritt abschliessen.
// Zuerst «Wieder kaufen?», dann entweder eine neue Packung derselben Bohne anfangen oder die Bohne archivieren.
// Kein Speichern-Knopf: die Wahl bei «Wieder kaufen?» gilt sofort, die zwei Knöpfe schliessen das Sheet.
import { Bag } from './Drawings.jsx';
import Sheet from './Sheet.jsx';
import Chips from './Chips.jsx';
import { REBUY } from '../data/extras.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function PackEmptySheet({ open, bean, onRebuy, onNewPack, onArchive, onClose }) {
  const { t } = useI18n();
  if (!bean) return null;
  return (
    <Sheet open={open} title={t('pack.title')} onClose={onClose}>
      <div className="form form-cards">
        <div className="rate-what">
          <Bag beanId={bean.id} size={40} />
          <span className="line-title">{bean.name}</span>
        </div>
        <section className="card form-card">
          <div className="field-label">{t('rebuy.title')}</div>
          <Chips label={t('rebuy.title')} value={bean.rebuy || null} onChange={(v) => onRebuy(bean.rebuy === v ? null : v)}
            options={REBUY.map((r) => ({ id: r, label: t(`rebuy.${r}`) }))} />
        </section>
        <button type="button" className="btn primary block" onClick={onNewPack}>{t('pack.new')}</button>
        <button type="button" className="btn block" onClick={onArchive}>{t('pack.archive')}</button>
      </div>
    </Sheet>
  );
}
