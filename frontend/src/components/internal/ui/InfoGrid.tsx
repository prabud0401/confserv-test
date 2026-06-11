import React from 'react';

type Item = { label: string; value: string | null | undefined };

type Props = {
  items: Item[];
  columns?: number;
  collapsed?: boolean;
  onToggle?: () => void;
  title?: string;
  /** Inline summary in the header row (always visible). */
  headerItems?: Item[];
  /** Top-right actions (e.g. column settings); clicks do not toggle collapse. */
  headerActions?: React.ReactNode;
};

const labelStyle: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '.06em',
  color: 'var(--admin-muted)',
  fontFamily: 'var(--font-mono)',
};

const valueStyle: React.CSSProperties = {
  fontSize: 13,
  color: 'var(--admin-text)',
};

const headerLabelStyle: React.CSSProperties = {
  font: '600 9px/1 var(--font-mono)',
  letterSpacing: '.06em',
  textTransform: 'uppercase',
  color: 'var(--admin-muted)',
};

const headerValueStyle: React.CSSProperties = {
  font: '500 12px/1.35 var(--font-sans)',
  color: 'var(--admin-text)',
};

export const InfoGrid: React.FC<Props> = ({
  items,
  columns = 4,
  collapsed = false,
  onToggle,
  title,
  headerItems,
  headerActions,
}) => {
  const showHeaderBar = Boolean(title || headerItems?.length || headerActions || onToggle);

  return (
    <div
      className="rounded-lg"
      style={{
        border: '1px solid var(--admin-border)',
        background: 'var(--admin-surface)',
      }}
    >
      {showHeaderBar && (
        <div
          className="flex items-center justify-between gap-3 px-4 py-2.5 select-none"
          style={{
            borderBottom: collapsed ? 'none' : '1px solid var(--admin-border)',
            cursor: onToggle ? 'pointer' : undefined,
          }}
          onClick={onToggle}
        >
          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-1 min-w-0 flex-1"
            onClick={(e) => {
              if (headerItems?.length) e.stopPropagation();
            }}
          >
            {title ? (
              <span
                className="text-[11px] font-semibold uppercase tracking-wide shrink-0"
                style={{ color: 'var(--admin-dim)' }}
              >
                {title}
              </span>
            ) : null}
            {headerItems?.map((item, i) => (
              <span key={i} className="inline-flex items-baseline gap-1.5 shrink-0">
                <span style={headerLabelStyle}>{item.label}</span>
                <span style={headerValueStyle}>{item.value || '—'}</span>
              </span>
            ))}
          </div>
          <div
            className="flex items-center gap-3 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {headerActions}
            {onToggle && (
              <button
                type="button"
                aria-label={collapsed ? 'Show details' : 'Hide details'}
                title={collapsed ? 'Show details' : 'Hide details'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  color: 'var(--admin-muted)',
                  border: 'none',
                  background: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontSize: 11,
                  lineHeight: 1,
                }}
                onClick={onToggle}
              >
                {collapsed ? '▸' : '▾'}
              </button>
            )}
          </div>
        </div>
      )}
      {!collapsed && items.length > 0 && (
        <div
          className="p-4 gap-4"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            minWidth: 0,
          }}
        >
          {items.map((item, i) => (
            <div key={i}>
              <div style={labelStyle}>{item.label}</div>
              <div style={valueStyle}>{item.value || '—'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
