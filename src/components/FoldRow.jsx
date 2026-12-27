// Zeile in einer Karte, die sich aufklappen lässt. Mehrere davon teilen sich eine Karte (.line-card).
import { useState } from 'react';
import Icon from './Icon.jsx';
import Reveal from './Reveal.jsx';

export default function FoldRow({ title, value = null, icon = null, children, start = false }) {
  const [open, setOpen] = useState(start);
  return (
    <div className="fold-row">
      <button type="button" className="line-row" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {icon && <span className="line-pic"><Icon name={icon} /></span>}
        <span className="line-title">{title}</span>
        {value != null && <span className="line-value">{value}</span>}
        <Icon name="down" size={20} className={`line-go turn ${open ? 'up' : ''}`} />
      </button>
      <Reveal open={open}><div className="fold-content">{children}</div></Reveal>
    </div>
  );
}
