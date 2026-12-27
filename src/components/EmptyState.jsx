// Leere Seite: eine Zeichnung, ein Satz, der Knopf direkt darunter.
import { Bag, BigCup } from './Drawings.jsx';

export default function EmptyState({ title, text, drawing = 'cup', children }) {
  return (
    <div className="empty">
      {drawing === 'bag' ? <Bag beanId="barista" size={92} /> : <BigCup />}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children && <div className="empty-actions">{children}</div>}
    </div>
  );
}
