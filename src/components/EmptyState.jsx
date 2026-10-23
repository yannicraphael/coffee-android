import BeanIcon from './BeanIcon.jsx';

export default function EmptyState({ title, text, children }) {
  return (
    <div className="empty">
      <BeanIcon size={56} className="empty-icon" />
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children && <div className="empty-actions">{children}</div>}
    </div>
  );
}
