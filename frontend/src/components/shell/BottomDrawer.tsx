import React, { useEffect } from 'react';
import { X } from 'lucide-react';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  height?: number | string;
  children: React.ReactNode;
};

const BottomDrawer: React.FC<Props> = ({
  open,
  onClose,
  title,
  height = '52vh',
  children,
}) => {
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
          background: 'rgba(0,0,0,0.12)',
          zIndex: 90,
        }}
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="bottom-drawer-title"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          height,
          maxHeight: '88vh',
          background: 'var(--admin-surface)',
          borderTop: '1px solid var(--admin-border)',
          boxShadow: '0 -8px 32px rgba(0,0,0,0.12)',
          zIndex: 91,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 16px',
            borderBottom: '1px solid var(--admin-border)',
            flexShrink: 0,
          }}
        >
          <div
            id="bottom-drawer-title"
            style={{ flex: 1, font: '600 14px/1.2 var(--font-sans)', color: 'var(--admin-text)' }}
          >
            {title}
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
      </section>
    </>
  );
};

export default BottomDrawer;
