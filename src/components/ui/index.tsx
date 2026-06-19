import { ReactNode, InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

// ─── Button ──────────────────────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary', size = 'md', loading, disabled, children, className, ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-[var(--radius-md)] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:   'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] shadow-[var(--shadow-xs)]',
    secondary: 'bg-white text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-2)] shadow-[var(--shadow-xs)]',
    danger:    'bg-[var(--color-danger)] text-white hover:opacity-90 shadow-[var(--shadow-xs)]',
    ghost:     'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)]',
  };

  const sizes = {
    sm: 'text-[var(--text-sm)] px-3 py-1.5 h-8',
    md: 'text-[var(--text-sm)] px-4 py-2 h-9',
    lg: 'text-[var(--text-base)] px-5 py-2.5 h-11',
  };

  return (
    <button
      className={clsx(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}

// ─── Input ───────────────────────────────────────────────────────────────────
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
        {label && (
          <label htmlFor={inputId} style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)' }}>
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(className)}
          style={{
            height: 38,
            padding: '0 12px',
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
            background: 'var(--color-surface)',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-primary)',
            outline: 'none',
            transition: 'border-color var(--transition)',
            width: '100%',
          }}
          onFocus={e => (e.target.style.borderColor = 'var(--color-border-focus)')}
          onBlur={e => (e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-border)')}
          {...props}
        />
        {error && <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)' }}>{error}</p>}
        {hint && !error && <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>{hint}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

// ─── Textarea ────────────────────────────────────────────────────────────────
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
        {label && (
          <label htmlFor={inputId} style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--color-text-secondary)' }}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          style={{
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
            background: 'var(--color-surface)',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-primary)',
            outline: 'none',
            resize: 'vertical',
            minHeight: 100,
            width: '100%',
            fontFamily: 'inherit',
          }}
          {...props}
        />
        {error && <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)' }}>{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

// ─── Card ────────────────────────────────────────────────────────────────────
export function Card({ children, className, style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={className}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ─── Badge ───────────────────────────────────────────────────────────────────
type BadgeVariant = 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'default';

const BADGE_STYLES: Record<BadgeVariant, { bg: string; color: string; label: string }> = {
  confirmed:  { bg: 'var(--status-confirmed-bg)',  color: 'var(--status-confirmed-text)',  label: 'Confirmado' },
  pending:    { bg: 'var(--status-pending-bg)',    color: 'var(--status-pending-text)',    label: 'Pendiente'  },
  cancelled:  { bg: 'var(--status-cancelled-bg)',  color: 'var(--status-cancelled-text)',  label: 'Cancelado'  },
  completed:  { bg: 'var(--status-completed-bg)',  color: 'var(--status-completed-text)',  label: 'Completado' },
  default:    { bg: 'var(--color-surface-2)',       color: 'var(--color-text-secondary)',   label: ''           },
};

export function StatusBadge({ status }: { status: BadgeVariant }) {
  const s = BADGE_STYLES[status] ?? BADGE_STYLES.default;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 10px', borderRadius: 'var(--radius-full)',
      fontSize: 'var(--text-xs)', fontWeight: 600,
      background: s.bg, color: s.color,
    }}>
      {s.label}
    </span>
  );
}

// ─── Spinner ─────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const px = size === 'sm' ? 14 : size === 'md' ? 20 : 28;
  return (
    <svg
      width={px} height={px}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: 'spin 0.7s linear infinite' }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" opacity=".3"/>
      <path d="M12 2v4"/>
    </svg>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }: {
  icon?: ReactNode; title: string; description?: string; action?: ReactNode;
}) {
  return (
    <div style={{ textAlign: 'center', padding: 'var(--space-16) var(--space-8)', color: 'var(--color-text-tertiary)' }}>
      {icon && <div style={{ marginBottom: 'var(--space-4)', opacity: .5 }}>{icon}</div>}
      <p style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 'var(--space-2)' }}>{title}</p>
      {description && <p style={{ fontSize: 'var(--text-sm)', marginBottom: action ? 'var(--space-6)' : 0 }}>{description}</p>}
      {action}
    </div>
  );
}

// ─── Modal ───────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        background: 'rgba(0,0,0,.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 'var(--space-4)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-lg)',
          width: '100%', maxWidth: 480,
          padding: 'var(--space-6)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-lg)', fontFamily: 'var(--font-display)' }}>{title}</h2>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: 4 }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Alert ───────────────────────────────────────────────────────────────────
export function Alert({ type = 'info', message }: { type?: 'info' | 'success' | 'warning' | 'error'; message: string }) {
  const styles = {
    info:    { bg: 'var(--color-info-light)',    color: 'var(--color-info)',    border: 'var(--color-info)' },
    success: { bg: 'var(--color-success-light)', color: 'var(--color-success)', border: 'var(--color-success)' },
    warning: { bg: 'var(--color-warning-light)', color: 'var(--color-warning)', border: 'var(--color-warning)' },
    error:   { bg: 'var(--color-danger-light)',  color: 'var(--color-danger)',  border: 'var(--color-danger)' },
  };
  const s = styles[type];
  return (
    <div style={{
      padding: '10px 14px',
      borderRadius: 'var(--radius-md)',
      background: s.bg,
      color: s.color,
      fontSize: 'var(--text-sm)',
      borderLeft: `3px solid ${s.border}`,
    }}>
      {message}
    </div>
  );
}
