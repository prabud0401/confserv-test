import React, { useState } from 'react';
import { formatUSDateTime } from '@/lib/dateFormat';
import type { EventItemChangelogEntry } from '@/types/bookingMirror';

const SOURCE_LABELS: Record<string, string> = {
  delphi: 'Delphi',
  ai: 'AI',
  manual: 'Manual',
  review: 'Review',
  client: 'Client',
  admin: 'Admin',
};

export function ItemLastChangeTooltipContent({
  entry,
  isLoading,
}: {
  entry?: EventItemChangelogEntry | null;
  isLoading?: boolean;
}) {
  return (
    <div
      onClick={(e: React.MouseEvent) => e.stopPropagation()}
      style={{
        position: 'absolute',
        bottom: '100%',
        right: 0,
        zIndex: 200,
        marginBottom: 4,
        padding: '6px 10px',
        maxWidth: 220,
        background: '#1e293b',
        color: '#f1f5f9',
        borderRadius: 6,
        boxShadow: '0 4px 12px rgba(0,0,0,.18)',
        font: '400 10px/1.4 var(--font-mono)',
        pointerEvents: 'none',
        whiteSpace: 'normal',
      }}
    >
      {isLoading && <span style={{ color: '#94a3b8' }}>Loading...</span>}
      {!isLoading && !entry && <span style={{ color: '#94a3b8' }}>No changes</span>}
      {!isLoading && entry && (
        <>
          <div style={{ color: '#94a3b8', fontSize: 9, marginBottom: 2 }}>
            {SOURCE_LABELS[entry.changed_by] || entry.changed_by} &middot; {formatUSDateTime(entry.changed_at)}
          </div>
          <div>
            <strong>{entry.field_name}</strong>:{' '}
            {entry.old_value == null ? entry.new_value : `${entry.old_value} \u2192 ${entry.new_value}`}
          </div>
        </>
      )}
      <div
        style={{
          position: 'absolute',
          bottom: -4,
          right: 12,
          width: 0,
          height: 0,
          borderLeft: '4px solid transparent',
          borderRight: '4px solid transparent',
          borderTop: '4px solid #1e293b',
        }}
      />
    </div>
  );
}

/** Hover anchor that shows a tooltip positioned above the trigger. */
export function ItemLastChangeHover({
  children,
  tooltip,
}: {
  children: React.ReactNode;
  tooltip: React.ReactNode;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {children}
      {hover && tooltip}
    </div>
  );
}
