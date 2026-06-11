import React, { useState } from 'react';
import type { DelphiSyncOperation } from '../catalog';

const monoTag: React.CSSProperties = {
  font: '500 9px/1.4 var(--font-mono)',
  color: 'var(--admin-muted)',
  background: 'var(--admin-bg)',
  padding: '2px 6px',
  borderRadius: 4,
  border: '1px solid var(--admin-border)',
};

type Props = {
  operation: DelphiSyncOperation;
  defaultOpen?: boolean;
};

/** Collapsible catalogue detail — embed under any operation row. */
const DelphiSyncOperationDetails: React.FC<Props> = ({ operation, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div style={{ marginTop: 8 }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          font: '500 10px/1 var(--font-sans)',
          color: 'var(--accent-blue)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        {open ? 'Hide details' : 'Show details'}
      </button>
      {open ? (
        <div style={{ marginTop: 8 }}>
          <p style={{ font: '400 10px/1.4 var(--font-sans)', color: 'var(--admin-muted)', margin: '0 0 8px' }}>
            {operation.summary}
          </p>
          <code style={{ ...monoTag, display: 'inline-block', marginBottom: 8 }}>
            {operation.method} {operation.endpoint}
          </code>
          {operation.steps.map((s) => (
            <div key={s.order} style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
              <span style={{ font: '600 9px/1 var(--font-mono)', color: 'var(--accent-blue)', width: 16 }}>
                {s.order}.
              </span>
              <span style={{ font: '400 10px/1.3 var(--font-sans)', color: 'var(--admin-muted)' }}>
                <strong style={{ color: 'var(--admin-text)' }}>{s.title}</strong> — {s.detail}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default DelphiSyncOperationDetails;
