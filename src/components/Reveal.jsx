// Weich auf- und zuklappen. Der Inhalt bleibt im Dokument, ist zu aber unsichtbar und nicht erreichbar.
export default function Reveal({ open, children, className = '' }) {
  return (
    <div className={`reveal ${open ? 'open' : ''} ${className}`}>
      <div className="reveal-inner">{children}</div>
    </div>
  );
}
