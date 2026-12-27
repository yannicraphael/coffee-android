// Zeile mit Schalter, die ganze Zeile ist antippbar.
export default function SwitchRow({ checked, onChange, label, icon = null }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="switch-row" onClick={() => onChange(!checked)}>
      {icon}
      <span className="switch-label">{label}</span>
      <span className="switch" aria-hidden="true"><span className="knob" /></span>
    </button>
  );
}
