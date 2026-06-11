import React from 'react';
import { Link } from 'react-router-dom';
import { Database } from 'lucide-react';

export type LinkedTableEntry = {
  key: string;
  label: string;
  description: string;
  count: number | null;
  isLoading: boolean;
  to?: string;
  soon?: boolean;
};

type Props = { tables: LinkedTableEntry[] };

const cardStyle: React.CSSProperties = {
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 6,
  padding: '10px 12px',
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  textDecoration: 'none',
  color: 'inherit',
};

const PropertyLinkedTables: React.FC<Props> = ({ tables }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
      gap: 6,
    }}
  >
    {tables.map((t) => {
      const inner = (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Database size={12} style={{ color: 'var(--admin-dim)', flexShrink: 0 }} />
            <span
              style={{
                font: '500 11px/1.2 var(--font-sans)',
                color: 'var(--admin-text)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {t.label}
            </span>
            {t.soon ? (
              <span
                style={{
                  font: '600 7px/1 var(--font-mono)',
                  letterSpacing: '.06em',
                  textTransform: 'uppercase',
                  padding: '2px 4px',
                  borderRadius: 3,
                  background: 'var(--admin-bg)',
                  color: 'var(--admin-dim)',
                  border: '1px solid var(--admin-border)',
                  flexShrink: 0,
                }}
              >
                Soon
              </span>
            ) : null}
          </div>
          <div
            style={{
              font: '600 18px/1 var(--font-mono)',
              color: t.isLoading ? 'var(--admin-dim)' : 'var(--accent-blue)',
            }}
          >
            {t.isLoading ? '…' : t.count == null ? '—' : t.count.toLocaleString()}
          </div>
          <div
            style={{
              font: '400 9px/1.3 var(--font-sans)',
              color: 'var(--admin-muted)',
            }}
          >
            {t.description}
          </div>
        </>
      );

      if (t.to) {
        return (
          <Link
            key={t.key}
            to={t.to}
            style={{
              ...cardStyle,
              cursor: 'pointer',
              transition: 'border-color 120ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-blue)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--admin-border)';
            }}
          >
            {inner}
          </Link>
        );
      }

      return (
        <div key={t.key} style={cardStyle}>
          {inner}
        </div>
      );
    })}
  </div>
);

export default PropertyLinkedTables;
