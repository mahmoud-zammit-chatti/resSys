import './Components.css';
import { useState, useRef, useEffect, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle, ChevronDown, Eye, EyeOff, Upload, File as FileIcon, Loader2, Lock, Search, ChevronRight } from 'lucide-react';
import { formatCountdown, classNames } from '../utils/helpers';
import { useCountdown } from '../hooks/useHooks';
import { useToast } from '../contexts/ToastContext';

/* ═══════════════════════════════════════
   BUTTON
   ═══════════════════════════════════════ */
export function Button({ children, variant = 'primary', size = 'md', loading = false, disabled = false, icon: Icon, iconRight, fullWidth, className, ...props }) {
  return (
    <button
      className={classNames('btn', `btn-${variant}`, `btn-${size}`, fullWidth && 'btn-full', loading && 'btn-loading', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="btn-spinner" size={16} />}
      {!loading && Icon && <Icon size={size === 'sm' ? 14 : 16} />}
      {children && <span>{children}</span>}
      {iconRight && !loading && <ChevronRight size={14} />}
    </button>
  );
}

/* ═══════════════════════════════════════
   INPUT
   ═══════════════════════════════════════ */
export function Input({ label, type = 'text', error, hint, icon: Icon, className, ...props }) {
  const [showPw, setShowPw] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className={classNames('input-group', error && 'input-error', className)}>
      {label && <label className="input-label">{label}</label>}
      <div className="input-wrapper">
        {Icon && <Icon className="input-icon" size={18} />}
        <input
          type={isPassword && showPw ? 'text' : type}
          className={classNames('input-field', Icon && 'input-has-icon')}
          {...props}
        />
        {isPassword && (
          <button type="button" className="input-toggle" onClick={() => setShowPw(!showPw)}>
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <span className="input-error-text">{error}</span>}
      {hint && !error && <span className="input-hint">{hint}</span>}
    </div>
  );
}

/* ═══════════════════════════════════════
   OTP INPUT
   ═══════════════════════════════════════ */
export function OTPInput({ length = 6, value = '', onChange, error, disabled }) {
  const inputsRef = useRef([]);
  const digits = value.split('').concat(Array(length - value.length).fill(''));

  const handleChange = (index, e) => {
    const val = e.target.value;
    if (!/^\d*$/.test(val)) return;
    const newDigits = [...digits];
    newDigits[index] = val.slice(-1);
    const newValue = newDigits.join('');
    onChange(newValue);
    if (val && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className="otp-container">
      <div className="otp-inputs">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={el => inputsRef.current[i] = el}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={i === 0 ? handlePaste : undefined}
            className={classNames('otp-digit', digit && 'otp-filled', error && 'otp-error')}
            disabled={disabled}
            autoFocus={i === 0}
          />
        ))}
      </div>
      {error && <span className="input-error-text" style={{ textAlign: 'center', marginTop: '8px' }}>{error}</span>}
    </div>
  );
}

/* ═══════════════════════════════════════
   FILE UPLOADER
   ═══════════════════════════════════════ */
export function FileUploader({ label, accept = 'image/*', onChange, error, value, hint }) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (value && value instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(value);
    } else {
      setPreview(null);
    }
  }, [value]);

  const handleFile = (file) => {
    if (file) onChange(file);
  };

  return (
    <div className="input-group">
      {label && <label className="input-label">{label}</label>}
      <div
        className={classNames('file-uploader', dragOver && 'file-dragover', error && 'file-error', preview && 'file-has-preview')}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
        onClick={() => inputRef.current?.click()}
      >
        <input ref={inputRef} type="file" accept={accept} onChange={(e) => handleFile(e.target.files[0])} hidden />
        {preview ? (
          <div className="file-preview">
            <img src={preview} alt="Preview" />
            <div className="file-preview-overlay">
              <span>Click to change</span>
            </div>
          </div>
        ) : (
          <div className="file-placeholder">
            <Upload size={32} />
            <p>Drag & drop or <span className="file-browse">browse</span></p>
            {hint && <span className="input-hint">{hint}</span>}
          </div>
        )}
      </div>
      {error && <span className="input-error-text">{error}</span>}
    </div>
  );
}

/* ═══════════════════════════════════════
   BADGE / STATUS PILL
   ═══════════════════════════════════════ */
export function Badge({ status, size = 'md' }) {
  const config = {
    // Car statuses
    VERIFIED: { label: 'Verified', class: 'badge-success' },
    UNVERIFIED: { label: 'Unverified', class: 'badge-warning' },
    BLOCKED: { label: 'Blocked', class: 'badge-danger' },
    // Port statuses
    AVAILABLE: { label: 'Available', class: 'badge-success' },
    RESERVED: { label: 'Reserved', class: 'badge-info' },
    OUT_OF_SERVICE: { label: 'Out of Service', class: 'badge-danger' },
    EXPIRING_SOON: { label: 'Expiring Soon', class: 'badge-warning' },
    // Account statuses
    ACTIVE: { label: 'Active', class: 'badge-success' },
    INACTIVE: { label: 'Inactive', class: 'badge-warning' },
    // Reservation statuses
    PENDING_OTP: { label: 'Pending OTP', class: 'badge-warning' },
    CONFIRMED: { label: 'Confirmed', class: 'badge-success' },
    CANCELLED: { label: 'Cancelled', class: 'badge-danger' },
    CHECKED_IN: { label: 'Checked In', class: 'badge-info' },
    COMPLETED: { label: 'Completed', class: 'badge-success' },
    NO_SHOW: { label: 'No Show', class: 'badge-danger' },
    EXPIRED: { label: 'Expired', class: 'badge-default' },
  };
  const c = config[status] || { label: status, class: 'badge-default' };
  return <span className={classNames('badge', c.class, `badge-${size}`)}>{c.label}</span>;
}

/* ═══════════════════════════════════════
   CARD
   ═══════════════════════════════════════ */
export function Card({ children, className, glass, hover, onClick, padding = true, ...props }) {
  return (
    <div
      className={classNames('card', glass && 'card-glass', hover && 'card-hover', !padding && 'card-no-pad', onClick && 'card-clickable', className)}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, accent, trend }) {
  return (
    <Card className="stat-card" hover>
      <div className="stat-card-icon" style={accent ? { color: accent, background: `${accent}15` } : undefined}>
        {Icon && <Icon size={22} />}
      </div>
      <div className="stat-card-content">
        <span className="stat-card-value">{value}</span>
        <span className="stat-card-label">{label}</span>
      </div>
      {trend && <span className={classNames('stat-trend', trend > 0 ? 'trend-up' : 'trend-down')}>{trend > 0 ? '+' : ''}{trend}%</span>}
    </Card>
  );
}

/* ═══════════════════════════════════════
   MODAL
   ═══════════════════════════════════════ */
export function Modal({ open, onClose, title, children, actions, destructive }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div className={classNames('modal-content', 'animate-scale-in', destructive && 'modal-destructive')} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {actions && <div className="modal-actions">{actions}</div>}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   TOAST CONTAINER
   ═══════════════════════════════════════ */
export function ToastContainer() {
  const { toasts, removeToast } = useToast();
  const icons = {
    success: <CheckCircle size={18} />,
    error: <AlertCircle size={18} />,
    info: <Info size={18} />,
    warning: <AlertTriangle size={18} />
  };

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={classNames('toast', `toast-${toast.type}`, 'animate-fade-in-up')}>
          <span className="toast-icon">{icons[toast.type]}</span>
          <span className="toast-message">{toast.message}</span>
          <button className="toast-close" onClick={() => removeToast(toast.id)}><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════
   SKELETON LOADER
   ═══════════════════════════════════════ */
export function Skeleton({ width, height = 20, radius = 'md', className }) {
  return <div className={classNames('skeleton', className)} style={{ width, height, borderRadius: `var(--radius-${radius})` }} />;
}

export function SkeletonCard() {
  return (
    <Card className="skeleton-card">
      <Skeleton height={24} width="60%" />
      <Skeleton height={16} width="40%" />
      <Skeleton height={16} width="80%" />
      <Skeleton height={32} width="30%" radius="full" />
    </Card>
  );
}

/* ═══════════════════════════════════════
   EMPTY STATE
   ═══════════════════════════════════════ */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state animate-fade-in">
      {Icon && <div className="empty-state-icon"><Icon size={48} /></div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════
   ERROR STATE
   ═══════════════════════════════════════ */
export function ErrorState({ status, title, message, action }) {
  const configs = {
    401: { icon: Lock, defaultTitle: 'Session Expired', defaultMsg: 'Please log in again to continue.' },
    403: { icon: Lock, defaultTitle: 'Access Denied', defaultMsg: 'You don\'t have permission to view this page.' },
    404: { icon: Search, defaultTitle: 'Not Found', defaultMsg: 'The page you\'re looking for doesn\'t exist.' },
    423: { icon: Lock, defaultTitle: 'Resource Locked', defaultMsg: 'This resource is temporarily locked.' },
    500: { icon: AlertCircle, defaultTitle: 'Server Error', defaultMsg: 'Something went wrong. Please try again later.' },
    network: { icon: AlertCircle, defaultTitle: 'Connection Lost', defaultMsg: 'Please check your internet connection.' },
  };
  const cfg = configs[status] || configs[500];
  const Ic = cfg.icon;
  return (
    <div className="error-state animate-fade-in">
      <div className="error-state-icon"><Ic size={56} /></div>
      <h2>{title || cfg.defaultTitle}</h2>
      <p>{message || cfg.defaultMsg}</p>
      {action && <div className="error-state-action">{action}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════
   COUNTDOWN TIMER
   ═══════════════════════════════════════ */
export function CountdownDisplay({ seconds, label = 'Resend available in' }) {
  if (seconds <= 0) return null;
  return (
    <div className="countdown-display">
      <span className="countdown-label">{label}</span>
      <span className="countdown-time">{formatCountdown(seconds)}</span>
    </div>
  );
}

/* ═══════════════════════════════════════
   SEARCH BAR
   ═══════════════════════════════════════ */
export function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="search-bar">
      <Search size={18} className="search-icon" />
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="search-input" />
      {value && <button className="search-clear" onClick={() => onChange('')}><X size={14} /></button>}
    </div>
  );
}

/* ═══════════════════════════════════════
   FILTER CHIPS
   ═══════════════════════════════════════ */
export function FilterChips({ options, value, onChange }) {
  return (
    <div className="filter-chips">
      {options.map(opt => (
        <button
          key={opt.value}
          className={classNames('filter-chip', value === opt.value && 'filter-active')}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
          {opt.count !== undefined && <span className="filter-count">{opt.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════
   PROGRESS BAR
   ═══════════════════════════════════════ */
export function ProgressBar({ progress = 0, className }) {
  return (
    <div className={classNames('progress-bar', className)}>
      <div className="progress-fill" style={{ width: `${Math.min(100, progress)}%` }} />
    </div>
  );
}

/* ═══════════════════════════════════════
   ALERT BANNER
   ═══════════════════════════════════════ */
export function AlertBanner({ type = 'info', children, dismissible, onDismiss }) {
  const icons = {
    info: <Info size={18} />, warning: <AlertTriangle size={18} />,
    error: <AlertCircle size={18} />, success: <CheckCircle size={18} />
  };
  return (
    <div className={classNames('alert-banner', `alert-${type}`)}>
      <span className="alert-icon">{icons[type]}</span>
      <span className="alert-text">{children}</span>
      {dismissible && <button className="alert-dismiss" onClick={onDismiss}><X size={16} /></button>}
    </div>
  );
}

/* ═══════════════════════════════════════
   MAP SHELL
   ═══════════════════════════════════════ */
export function MapShell({ children }) {
  return (
    <div className="map-shell">
      <div className="map-placeholder">
        <div className="map-grid">
          {Array.from({ length: 20 }).map((_, i) => <div key={i} className="map-grid-line" />)}
        </div>
        <div className="map-center-dot" />
        <span className="map-label">Interactive Map</span>
        <span className="map-sublabel">Coming Soon</span>
      </div>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════
   LOADING SPINNER
   ═══════════════════════════════════════ */
export function Spinner({ size = 24, className }) {
  return <Loader2 className={classNames('spinner', className)} size={size} />;
}

export function PageLoader({ message = 'Loading...' }) {
  return (
    <div className="page-loader">
      <Spinner size={32} />
      <span>{message}</span>
    </div>
  );
}
