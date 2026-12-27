import Icon from './Icon.jsx';

// Papierkorb vor Lösch-Knöpfen: Löschen ist so auch ohne Farbe erkennbar (Brief 2.1).
export default function TrashIcon() {
  return <Icon name="trash" size={18} className="btn-icon" />;
}
