// Zeile in einer Karte, die irgendwohin führt (Pfeil rechts).
import Icon from './Icon.jsx';

export default function GoRow({ title, sub = null, value = null, icon = null, onClick, danger = false, go = 'right' }) {
  return (
    <button type="button" className={`line-row go-row ${danger ? 'danger-text' : ''}`} onClick={onClick}>
      {icon && <span className="line-pic"><Icon name={icon} /></span>}
      <span className="line-main">
        <span className="line-title">{title}</span>
        {sub && <span className="line-sub">{sub}</span>}
      </span>
      {value != null && <span className="line-value">{value}</span>}
      {!danger && go && <Icon name={go} size={20} className="line-go" />}
    </button>
  );
}
