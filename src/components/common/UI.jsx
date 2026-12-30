import { Minus, Plus, Star, X } from 'lucide-react';
import { MedicineCapsuleMark } from './SplashLoader';

export function QuantityStepper({ value, onChange, min = 1, max = 99, label = 'Quantity' }) {
  return (
    <div className="qty-stepper" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

export function RatingStars({ rating = 4.8, count }) {
  return (
    <span className="flex-center" style={{ gap: '0.25rem', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
      <Star size={14} fill="#0e6b73" stroke="#0e6b73" aria-hidden="true" />
      <span className="font-mono" style={{ fontWeight: 500, color: 'var(--ink)' }}>
        {Number(rating).toFixed(1)}
      </span>
      {typeof count === 'number' && <span className="text-muted">({count})</span>}
    </span>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-state__icon">{icon}</div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, footer, wide = false }) {
  if (!open) return null;
  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`modal-card ${wide ? 'modal-card--wide' : ''}`}>
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            {subtitle && (
              <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div
      style={{
        minHeight: '52vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.9rem',
        paddingBlock: '4rem',
      }}
      role="status"
      aria-busy="true"
      aria-label="Loading page"
    >
      <MedicineCapsuleMark size="sm" />
      <span className="font-mono text-muted" style={{ fontSize: '0.76rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Loading shelf...
      </span>
    </div>
  );
}
