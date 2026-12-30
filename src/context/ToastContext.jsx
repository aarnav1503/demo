import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, FileCheck2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message, variant = 'success', duration = 3400) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    },
    []
  );

  const iconFor = (variant) => {
    if (variant === 'error') return <AlertCircle size={17} style={{ color: '#e46b6b', flexShrink: 0, marginTop: 1 }} />;
    if (variant === 'rx') return <FileCheck2 size={17} style={{ color: '#e48f68', flexShrink: 0, marginTop: 1 }} />;
    if (variant === 'info') return <Info size={17} style={{ color: '#6ab5da', flexShrink: 0, marginTop: 1 }} />;
    return <CheckCircle2 size={17} style={{ color: '#46c182', flexShrink: 0, marginTop: 1 }} />;
  };

  return (
    <ToastContext.Provider value={{ pushToast, dismiss }}>
      {children}
      <div className="toast-stack" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast--${toast.variant}`} role="status">
            {iconFor(toast.variant)}
            <span>{toast.message}</span>
            <button
              type="button"
              className="toast__close"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
