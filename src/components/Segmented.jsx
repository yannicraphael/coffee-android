// Umschalter für Ansichten und Filter. Die helle Fläche gleitet zur Auswahl.
// Chips bleiben für Werte, die man auswählt (Getränk, Mühle).
export default function Segmented({ options, value, onChange, label }) {
  const index = options.findIndex((o) => o.id === value);
  return (
    <div className="segmented" role="radiogroup" aria-label={label} style={{ '--n': options.length }}>
      {index >= 0 && <span className="seg-thumb" aria-hidden="true" style={{ transform: `translateX(${index * 100}%)` }} />}
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className={value === o.id ? 'on' : ''} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
