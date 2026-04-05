import { FileQuestion } from 'lucide-react';
import Button from './Button';

export default function EmptyState({ icon, title, description, action, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {icon || <FileQuestion size={48} />}
      </div>
      <h3 className="empty-state-title">{title || 'No data found'}</h3>
      {description && <p className="empty-state-desc">{description}</p>}
      {action && onAction && (
        <Button variant="primary" onClick={onAction}>{action}</Button>
      )}
    </div>
  );
}
