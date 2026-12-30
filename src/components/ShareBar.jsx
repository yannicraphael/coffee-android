// Anteile als Balken. Die Zahlen stehen darunter, damit auch ein schmaler Anteil lesbar bleibt.
import { percentShares } from '../data/format.js';

export default function ShareBar({ parts }) {
  const shares = percentShares(parts.map((p) => p.n)); // ergibt zusammen immer 100 %
  return (
    <div className="share">
      <div className="share-bar" aria-hidden="true">
        {parts.map((p) => (p.n > 0 ? <span key={p.label} className={`share-${p.tone}`} style={{ flex: p.n }} /> : null))}
      </div>
      <ul className="share-legend">
        {parts.map((p, i) => (
          <li key={p.label}><strong>{shares[i]}{'\u00a0'}%</strong><span><span className={`share-dot share-${p.tone}`} aria-hidden="true" />{p.label}</span></li>
        ))}
      </ul>
    </div>
  );
}
