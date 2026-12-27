// Anteile als Balken. Die Zahlen stehen darunter, damit auch ein schmaler Anteil lesbar bleibt.
export default function ShareBar({ parts }) {
  const sum = parts.reduce((a, p) => a + p.n, 0);
  const pct = (n) => Math.round((n / sum) * 100);
  return (
    <div className="share">
      <div className="share-bar" aria-hidden="true">
        {parts.map((p) => (p.n > 0 ? <span key={p.label} className={`share-${p.tone}`} style={{ flex: p.n }} /> : null))}
      </div>
      <ul className="share-legend">
        {parts.map((p) => (
          <li key={p.label}><strong>{pct(p.n)}{'\u00a0'}%</strong><span><span className={`share-dot share-${p.tone}`} aria-hidden="true" />{p.label}</span></li>
        ))}
      </ul>
    </div>
  );
}
