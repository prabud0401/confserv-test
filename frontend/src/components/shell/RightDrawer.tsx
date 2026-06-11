import React, { useEffect } from 'react';
import { X } from 'lucide-react';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  width?: number;
  children: React.ReactNode;
};

const RightDrawer: React.FC<Props> = ({ open, onClose, title, subtitle, width = 440, children }) => {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div
        role="presentation"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.18)',
          zIndex: 90,
        }}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="right-drawer-title"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width,
          maxWidth: '92vw',
          height: '100vh',
          background: 'var(--admin-surface)',
          borderLeft: '1px solid var(--admin-border)',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.08)',
          zIndex: 91,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '14px 16px',
            borderBottom: '1px solid var(--admin-border)',
            flexShrink: 0,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              id="right-drawer-title"
              style={{ font: '600 14px/1.2 var(--font-sans)', color: 'var(--admin-text)' }}
            >
              {title}
            </div>
            {subtitle ? (
              <div
                style={{
                  font: '400 11px/1.4 var(--font-sans)',
                  color: 'var(--admin-muted)',
                  marginTop: 4,
                }}
              >
                {subtitle}
              </div>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={14} color="var(--admin-muted)" />
          </button>
        </div>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          {children}
        </div>
      </aside>
    </>
  );
};

export default RightDrawer;
