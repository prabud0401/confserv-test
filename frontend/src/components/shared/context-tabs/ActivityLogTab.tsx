import React, { useMemo, useState } from 'react';
import { useGetBookingChangelogQuery } from '@/services/bookingEventsApi';
import type { EventItemChangelogEntry } from '@/types/bookingMirror';
import { formatUSDateTime } from '@/lib/dateFormat';

interface ActivityLogTabProps {
  bookingId?: number;
}

const SOURCE_COLORS: Record<string, string> = {
  delphi: '#7a8498',
  ai: '#2563eb',
  manual: '#059669',
  review: '#b45309',
  system: '#7a8498',
};

const SOURCE_LABELS: Record<string, string> = {
  delphi: 'Delphi Sync',
  ai: 'AI Extraction',
  manual: 'Manual Edit',
  review: 'AI Review',
  system: 'System',
};

type FilterKey = 'all' | 'delphi' | 'ai' | 'manual' | 'review';

const ActivityLogTab: React.FC<ActivityLogTabProps> = ({ bookingId }) => {
  const { data: changelog, isLoading } = useGetBookingChangelogQuery(bookingId!, { skip: !bookingId });
  const [filter, setFilter] = useState<FilterKey>('all');

  const entries = useMemo(() => {
    if (!changelog) return [];
    const filtered = filter === 'all' ? changelog : changelog.filter((e) => e.changed_by === filter);
    return filtered;
  }, [changelog, filter]);

  if (!bookingId) {
    return <div style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', padding: 8 }}>No booking selected.</div>;
  }

  if (isLoading) {
    return <div style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', padding: 8 }}>Loading activity...</div>;
  }

  const formatDesc = (e: EventItemChangelogEntry): string => {
    const prefix = e.item_name ? `"${e.item_name}" > ` : '';
    if (e.old_value == null) {
      return `Set ${prefix}${e.field_name} to ${e.new_value}`;
    }
    return `Changed ${prefix}${e.field_name} from "${e.old_value}" to "${e.new_value}"`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{ font: '700 10px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--admin-muted)' }}>Activity Log</span>
        <div style={{ flex: 1 }} />
        <button
          type="button"
          onClick={() => {
            const keys: FilterKey[] = ['all', 'delphi', 'ai', 'manual', 'review'];
            const idx = keys.indexOf(filter);
            setFilter(keys[(idx + 1) % keys.length]);
          }}
          style={{ font: '500 10px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--admin-muted)', background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          Filter: {filter === 'all' ? 'All' : SOURCE_LABELS[filter]} &#x25BE;
        </button>
      </div>

      {entries.length === 0 && (
        <div style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', padding: 8 }}>
          {filter === 'all' ? 'No activity recorded yet.' : `No ${SOURCE_LABELS[filter] || filter} activity.`}
        </div>
      )}

      {entries.map((e) => {
        const color = SOURCE_COLORS[e.changed_by] || '#7a8498';
        const actor = e.changed_by_name || SOURCE_LABELS[e.changed_by] || e.changed_by;
        return (
          <div key={e.id} style={{ padding: '10px 12px', borderLeft: `2px solid ${color}`, background: 'var(--admin-bg)', borderRadius: '0 6px 6px 0', marginBottom: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ font: '600 11px/1 var(--font-sans)', color }}>{actor}</span>
              <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-muted)' }}>{formatUSDateTime(e.changed_at)}</span>
            </div>
            <div style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-text)', marginTop: 3 }}>
              {formatDesc(e)}
            </div>
            <div style={{ font: '400 10px/1.3 var(--font-mono)', color: 'var(--admin-muted)', marginTop: 2 }}>
              Source: {SOURCE_LABELS[e.changed_by] || e.changed_by}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ActivityLogTab;
