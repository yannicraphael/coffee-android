// Auswahl-Chips. multiple=false: genau eine Auswahl, multiple=true: beliebig viele.
export default function Chips({ options, value, onChange, multiple = false, label, tone, scroll = false }) {
  const selected = (id) => (multiple ? value.includes(id) : value === id);
  const toggle = (id) => {
    if (!multiple) return onChange(id);
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };
  return (
    <div className={`chips ${scroll ? 'scroll' : ''}`} role={multiple ? 'group' : 'radiogroup'} aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role={multiple ? 'checkbox' : 'radio'} aria-checked={selected(o.id)}
          className={`chip ${selected(o.id) ? 'on' : ''} ${tone ? `tone-${o.tone || ''}` : ''}`} onClick={() => toggle(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
