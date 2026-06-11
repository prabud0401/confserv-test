import React, { useMemo } from 'react';
import { useGetBookingChangelogQuery } from '@/services/bookingEventsApi';
import type { EventItemChangelogEntry } from '@/types/bookingMirror';
import { formatUSDateTime } from '@/lib/dateFormat';

interface VersionsTabProps {
  bookingId?: number;
}

interface VersionGroup {
  key: string;
  label: string;
  by: string;
  time: string;
  changes: EventItemChangelogEntry[];
  isCurrent: boolean;
}

const SOURCE_LABELS: Record<string, string> = {
  delphi: 'Delphi Sync',
  ai: 'AI Extraction',
  manual: 'Manual Edit',
  review: 'AI Review',
  system: 'System',
};

const VersionsTab: React.FC<VersionsTabProps> = ({ bookingId }) => {
  const { data: changelog, isLoading } = useGetBookingChangelogQuery(bookingId!, { skip: !bookingId });

  const versions = useMemo<VersionGroup[]>(() => {
    if (!changelog || changelog.length === 0) return [];

    const groups: VersionGroup[] = [];
    let current: EventItemChangelogEntry[] = [];
    let currentKey = '';

    for (const entry of changelog) {
      const ts = new Date(entry.changed_at);
      const key = `${entry.changed_by}-${Math.floor(ts.getTime() / 120000)}`;

      if (key !== currentKey && current.length > 0) {
        const first = current[0];
        groups.push({
          key: currentKey,
          label: `v${groups.length + 1}`,
          by: first.changed_by_name || SOURCE_LABELS[first.changed_by] || first.changed_by,
          time: formatUSDateTime(first.changed_at),
          changes: [...current],
          isCurrent: false,
        });
        current = [];
      }
      currentKey = key;
      current.push(entry);
    }

    if (current.length > 0) {
      const first = current[0];
      groups.push({
        key: currentKey,
        label: `v${groups.length + 1}`,
        by: first.changed_by_name || SOURCE_LABELS[first.changed_by] || first.changed_by,
        time: formatUSDateTime(first.changed_at),
        changes: [...current],
        isCurrent: false,
      });
    }

    groups.reverse();
    if (groups.length > 0) groups[groups.length - 1].isCurrent = true;
    groups.forEach((g, i) => { g.label = `v${groups.length - i}`; });

    return groups;
  }, [changelog]);

  if (!bookingId) {
    return <div style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', padding: 8 }}>No booking selected.</div>;
  }

  if (isLoading) {
    return <div style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', padding: 8 }}>Loading versions...</div>;
  }

  if (versions.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ font: '700 10px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--admin-muted)' }}>Versions</span>
        <div style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', padding: 8 }}>No changes recorded yet.</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ font: '700 10px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--admin-muted)' }}>Versions</span>
      {versions.map((v) => (
        <div key={v.key} style={{ padding: 10, background: v.isCurrent ? 'rgba(37,99,235,.05)' : 'var(--admin-bg)', border: `1px solid ${v.isCurrent ? '#2563eb' : 'var(--admin-border)'}`, borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ font: '700 11px/1 var(--font-mono)', color: 'var(--admin-text)' }}>{v.label}</span>
            {v.isCurrent && <span style={{ font: '700 9px/1 var(--font-mono)', color: '#2563eb', letterSpacing: '.1em', textTransform: 'uppercase' }}>Current</span>}
          </div>
          <div style={{ font: '500 12px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>
            {v.changes.length} field{v.changes.length !== 1 ? 's' : ''} changed
          </div>
          <div style={{ font: '400 10px/1.3 var(--font-mono)', color: 'var(--admin-muted)' }}>{v.by} &middot; {v.time}</div>

          <div style={{ marginTop: 4, borderTop: '1px solid var(--admin-border)', paddingTop: 4 }}>
            {v.changes.slice(0, 5).map((ch) => (
              <div key={ch.id} style={{ font: '400 11px/1.4 var(--font-mono)', color: ch.old_value == null ? '#059669' : '#b45309', padding: '2px 0' }}>
                {ch.old_value == null ? '+' : '~'} {ch.item_name ? `${ch.item_name} > ` : ''}{ch.field_name}: {ch.old_value == null ? ch.new_value : `${ch.old_value} \u2192 ${ch.new_value}`}
              </div>
            ))}
            {v.changes.length > 5 && (
              <div style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-muted)', marginTop: 2 }}>
                +{v.changes.length - 5} more
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default VersionsTab;
