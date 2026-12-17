// Filterzeile für Verlauf und Bohnen-Seite: links «Ich · Beide» (nur wenn ihr zu zweit seid),
// rechts optional die Bohnen-Auswahl als Knopf. Die Bohnen stehen in einem Sheet, damit lange Namen ganz lesbar bleiben.
import { useState } from 'react';
import Segmented from './Segmented.jsx';
import Sheet from './Sheet.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function FilterBar({ people, me, person, onPerson, beanOptions = null, bean = 'all', onBean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const showPeople = people && people.length > 1 && me;
  const showBeans = beanOptions && beanOptions.length > 1 && onBean;
  if (!showPeople && !showBeans) return null;
  const current = beanOptions?.find((o) => o.id === bean);
  const options = showBeans ? [{ id: 'all', label: t('filter.allBeans') }, ...beanOptions] : [];
  return (
    <div className="filter-bar">
      {showPeople && (
        <Segmented label={t('filter.person')} value={person === me ? me : 'all'} onChange={onPerson}
          options={[{ id: me, label: t('filter.me') }, { id: 'all', label: t('filter.both') }]} />
      )}
      {showBeans && (
        <button type="button" className={`chip filter-bean ${bean !== 'all' ? 'on' : ''}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <span className="filter-bean-label">{current ? current.label : t('filter.allBeans')}</span>
          <span aria-hidden="true"> ▾</span>
        </button>
      )}
      {showBeans && (
        <Sheet open={open} title={t('filter.pickBean')} onClose={() => setOpen(false)} hideClose>
          <ul className="pick-list" role="radiogroup" aria-label={t('filter.pickBean')}>
            {options.map((o) => (
              <li key={o.id}>
                <button type="button" role="radio" aria-checked={o.id === bean} className={`pick-row ${o.id === bean ? 'on' : ''}`}
                  onClick={() => { onBean(o.id); setOpen(false); }}>
                  <span className="pick-check" aria-hidden="true">{o.id === bean ? '●' : ''}</span>
                  <span className="pick-main">
                    <span className="pick-name">{o.label}</span>
                    {o.meta && <span className="pick-meta">{o.meta}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </div>
  );
}
