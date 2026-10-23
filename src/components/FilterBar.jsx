// Eine Filterzeile: links Person (YZ, PG; nochmal tippen hebt auf), rechts Bohne. Seitlich wischbar.
import { useI18n } from '../i18n/i18n.jsx';

export default function FilterBar({ people, person, onPerson, beanOptions, bean, onBean }) {
  const { t } = useI18n();
  const showPeople = people && people.length > 1;
  return (
    <div className="chips scroll filter-bar" role="group" aria-label={t('history.filter')}>
      {showPeople && people.map((p) => (
        <button key={p.id} type="button" className={`chip person ${person === p.id ? 'on' : ''}`} aria-pressed={person === p.id}
          aria-label={p.name} title={p.name} onClick={() => onPerson(person === p.id ? 'all' : p.id)}>
          {p.initials}
        </button>
      ))}
      {showPeople && beanOptions.length > 0 && <span className="filter-sep" aria-hidden="true" />}
      {beanOptions.map((o) => (
        <button key={o.id} type="button" className={`chip ${bean === o.id ? 'on' : ''}`} aria-pressed={bean === o.id} onClick={() => onBean(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
