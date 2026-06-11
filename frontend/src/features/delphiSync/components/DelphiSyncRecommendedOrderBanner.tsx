import React from 'react';
import { DELPHI_SYNC_RECOMMENDED_ORDER } from '../catalog';

type Props = {
  compact?: boolean;
};

const monoTag: React.CSSProperties = {
  font: '500 9px/1.4 var(--font-mono)',
  color: 'var(--admin-muted)',
  background: 'var(--admin-bg)',
  padding: '2px 6px',
  borderRadius: 4,
  border: '1px solid var(--admin-border)',
};

const DelphiSyncRecommendedOrderBanner: React.FC<Props> = ({ compact = false }) => (
  <div
    style={{
      background: 'var(--admin-surface)',
      border: '1px solid var(--admin-border)',
      borderRadius: 10,
      padding: compact ? '8px 12px' : '10px 14px',
      marginBottom: 12,
    }}
  >
    <div
      style={{
        font: '600 9px/1 var(--font-mono)',
        letterSpacing: '.12em',
        textTransform: 'uppercase',
        color: 'var(--admin-dim)',
        marginBottom: compact ? 4 : 6,
      }}
    >
      Recommended pull order
    </div>
    {compact ? (
      <span style={{ font: '400 10px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
        Workbook → Catalog (per hotel) → Bookings
      </span>
    ) : (
      <ol style={{ margin: 0, paddingLeft: 18, font: '400 10px/1.5 var(--font-sans)', color: 'var(--admin-text)' }}>
        {DELPHI_SYNC_RECOMMENDED_ORDER.map((line) => (
          <li key={line} style={{ marginBottom: 4 }}>
            <code style={monoTag}>{line}</code>
          </li>
        ))}
      </ol>
    )}
  </div>
);

export default DelphiSyncRecommendedOrderBanner;
