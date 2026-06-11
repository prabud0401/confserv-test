import React, { createContext, useCallback, useContext, useState } from 'react';

export type ConfirmOptions = {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
};

type PendingConfirm = ConfirmOptions & {
  resolve: (value: boolean) => void;
};

type ConfirmContextValue = {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
};

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setPending({ ...options, resolve });
    });
  }, []);

  const close = (value: boolean) => {
    pending?.resolve(value);
    setPending(null);
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {pending ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(15, 23, 42, 0.45)',
            padding: 24,
          }}
          onClick={() => close(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 420,
              background: 'var(--admin-surface)',
              border: '1px solid var(--admin-border)',
              borderRadius: 10,
              boxShadow: '0 12px 40px rgba(0,0,0,.18)',
              padding: '20px 22px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {pending.title ? (
              <h2
                id="confirm-dialog-title"
                style={{
                  margin: '0 0 8px',
                  font: '600 15px/1.3 var(--font-sans)',
                  color: 'var(--admin-text)',
                }}
              >
                {pending.title}
              </h2>
            ) : null}
            <p
              style={{
                margin: 0,
                font: '400 13px/1.5 var(--font-sans)',
                color: 'var(--admin-muted)',
              }}
            >
              {pending.message}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
              <button
                type="button"
                onClick={() => close(false)}
                style={{
                  font: '500 11px/1 var(--font-sans)',
                  padding: '8px 14px',
                  borderRadius: 6,
                  border: '1px solid var(--admin-border)',
                  background: 'var(--admin-bg)',
                  color: 'var(--admin-text)',
                  cursor: 'pointer',
                }}
              >
                {pending.cancelLabel ?? 'Cancel'}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => close(true)}
                style={{
                  font: '500 11px/1 var(--font-sans)',
                  padding: '8px 14px',
                  borderRadius: 6,
                  border: 'none',
                  background: pending.destructive ? '#dc2626' : 'var(--accent-blue)',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                {pending.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmContextValue['confirm'] {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
  return ctx.confirm;
}
