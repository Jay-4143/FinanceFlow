import { useEffect } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import useStore from '../../store/useStore';

const ICONS = {
  success: <CheckCircle size={18} style={{ color: 'var(--success-500)' }} />,
  error: <AlertCircle size={18} style={{ color: 'var(--danger-500)' }} />,
  warning: <AlertTriangle size={18} style={{ color: 'var(--warning-500)' }} />,
  info: <Info size={18} style={{ color: 'var(--primary-500)' }} />,
};

function ToastItem({ toast }) {
  const removeToast = useStore(s => s.removeToast);

  useEffect(() => {
    const timer = setTimeout(() => removeToast(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast, removeToast]);

  return (
    <div className={`toast toast-${toast.type || 'info'}`}>
      <span className="toast-icon">{ICONS[toast.type] || ICONS.info}</span>
      <span className="toast-message">{toast.message}</span>
      <button className="toast-close" onClick={() => removeToast(toast.id)} aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const toasts = useStore(s => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
