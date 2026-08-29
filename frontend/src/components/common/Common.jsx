// ─────────────────────────────────────────────────────────
// Shared utility components
// ─────────────────────────────────────────────────────────

import { AlertCircle, CheckCircle, Info, AlertTriangle,
         Inbox, Loader2 } from 'lucide-react';

// ── Loading spinner ──────────────────────────────────────
export function Spinner({ size = 32, className = '' }) {
  return (
    <div className={`loading-spinner ${className}`}>
      <div className="spinner" style={{ width: size, height: size }} />
    </div>
  );
}

// ── Full-page loading state ──────────────────────────────
export function PageLoader() {
  return (
    <div className="loading-spinner" style={{ height: '60vh' }}>
      <div className="spinner" />
    </div>
  );
}

// ── Alert boxes ──────────────────────────────────────────
const ALERT_ICONS = {
  error:   <AlertCircle size={16} />,
  success: <CheckCircle size={16} />,
  info:    <Info size={16} />,
  warning: <AlertTriangle size={16} />,
};

export function Alert({ type = 'info', message }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type}`}>
      {ALERT_ICONS[type]}
      <span>{message}</span>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {icon || <Inbox size={24} />}
      </div>
      <div className="empty-state-title">{title || 'Nothing here yet'}</div>
      {description && <div className="empty-state-desc">{description}</div>}
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

// ── Status badge ─────────────────────────────────────────
const STATUS_LABELS = {
  PENDING:     'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED:   'Completed',
};

export function TaskBadge({ status }) {
  const cls = `badge badge-${status?.toLowerCase()}`;
  return <span className={cls}>{STATUS_LABELS[status] || status}</span>;
}

export function RoleBadge({ role }) {
  const cls = `badge badge-${role?.toLowerCase()}`;
  const labels = { SUPER_ADMIN: 'Super Admin', ORG_ADMIN: 'Org Admin', EMPLOYEE: 'Employee' };
  return <span className={cls}>{labels[role] || role}</span>;
}

// ── Confirm dialog ────────────────────────────────────────
export function ConfirmDialog({ title, message, onConfirm, onCancel, loading, danger = true }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">{title || 'Confirm Action'}</div>
        <div className="modal-subtitle">{message}</div>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? <><Loader2 size={14} className="spin" /> Working...</> : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Date formatter ────────────────────────────────────────
export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// ── Extract error message from Axios error ─────────────────
export function getErrorMsg(err) {
  return err?.response?.data?.message || err?.message || 'An unexpected error occurred';
}
