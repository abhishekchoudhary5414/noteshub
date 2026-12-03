'use client';

import ui from './AdminUI.module.css';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'info';
  showCancel?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  showCancel = true,
  loading = false,
  loadingLabel = 'Processing...',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  const confirmBg =
    variant === 'danger' ? 'var(--error)' : variant === 'info' ? 'var(--tertiary)' : 'var(--primary)';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(17, 24, 39, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 100,
      }}
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          background: 'var(--background)',
          borderRadius: '14px',
          padding: '1.35rem',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--neutral-200)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="modal-title" style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
          {title}
        </h3>
        <p style={{ margin: '0 0 1.25rem', fontSize: '0.92rem', color: 'var(--text-light)', lineHeight: 1.5 }}>
          {message}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          {showCancel && (
            <button type="button" disabled={loading} onClick={onCancel} className={ui.btnSecondary}>
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={ui.btnPrimary}
            style={{ background: confirmBg, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
