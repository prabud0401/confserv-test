import React from 'react';
import { Link } from 'react-router-dom';

export type Crumb = { label: string; to?: string };

export const Breadcrumb: React.FC<{ items: Crumb[] }> = ({ items }) => (
  <nav
    className="flex items-center gap-1.5 min-w-0"
    aria-label="Breadcrumb"
    style={{ font: '500 12px/1.35 var(--font-sans)', color: 'var(--admin-muted)', overflow: 'hidden' }}
  >
    {items.map((item, i) => {
      const isLast = i === items.length - 1;
      const isPropertyCrumb = i === 0 && items.length > 1;
      return (
        <React.Fragment key={`${item.label}-${i}`}>
          {i > 0 ? <span style={{ color: 'var(--admin-dim)', userSelect: 'none', flexShrink: 0 }}>/</span> : null}
          {item.to && !isLast ? (
            <Link
              to={item.to}
              className="no-underline hover:underline"
              style={{
                color: 'var(--accent-blue)',
                ...(isPropertyCrumb
                  ? { maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
                  : {}),
              }}
              title={isPropertyCrumb ? item.label : undefined}
            >
              {item.label}
            </Link>
          ) : (
            <span
              style={{
                color: isLast ? 'var(--admin-text)' : 'var(--admin-muted)',
                fontWeight: isLast ? 600 : 500,
                ...(isPropertyCrumb || isLast
                  ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }
                  : {}),
              }}
              title={item.label}
            >
              {item.label}
            </span>
          )}
        </React.Fragment>
      );
    })}
  </nav>
);
