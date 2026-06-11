import React from 'react';
import { Download } from 'lucide-react';
import { formatUSDayLabel, formatUSDateShort, formatUSDate } from '@/lib/dateFormat';
import type { BookingEventRow } from '@/types/bookingMirror';

/* ── helpers ─────────────────────────────────────────────────── */

function formatShortTime(time12: string | null): string {
  if (!time12) return '';
  const m = time12.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!m) return time12;
  const h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const suffix = m[3].toLowerCase().charAt(0);
  if (min === 0) return `${h}${suffix}`;
  return `${h}:${m[2]}${suffix}`;
}

export type EventGroup = { label: string; mode: 'date' | 'beo'; events: BookingEventRow[] };

export function groupEvents(events: BookingEventRow[], arrivalDate: string | null): EventGroup[] {
  const hasBeo = events.some((ev) => ev.beo_number != null);

  if (hasBeo) {
    const byBeo = new Map<string, BookingEventRow[]>();
    const noBeo: BookingEventRow[] = [];
    for (const ev of events) {
      if (ev.beo_number != null) {
        const key = String(ev.beo_number);
        if (!byBeo.has(key)) byBeo.set(key, []);
        byBeo.get(key)!.push(ev);
      } else {
        noBeo.push(ev);
      }
    }
    const sorted = [...byBeo.entries()].sort(([a], [b]) => Number(a) - Number(b));
    const result: EventGroup[] = sorted.map(([beoNum, evts]) => ({
      label: `BEO# ${beoNum}`,
      mode: 'beo' as const,
      events: evts.sort((a, b) => a.start_date.localeCompare(b.start_date)),
    }));
    if (noBeo.length > 0) {
      result.push({ label: 'BEO# \u2014', mode: 'beo', events: noBeo });
    }
    return result;
  }

  const byDate = new Map<string, BookingEventRow[]>();
  for (const ev of events) {
    const key = ev.start_date;
    if (!byDate.has(key)) byDate.set(key, []);
    byDate.get(key)!.push(ev);
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateStr, evts]) => ({
      label: formatUSDayLabel(dateStr, arrivalDate),
      mode: 'date' as const,
      events: evts,
    }));
}

/* ── AgendaSidebar ───────────────────────────────────────────── */

export interface AgendaSidebarProps {
  accountName: string;
  dateRange: string;
  propertyName?: string | null;
  groups: EventGroup[];
  activeEventId: number | null;
  activeBeoNumber: number | null;
  isBeoTab: boolean;
  onSelect: (id: number) => void;
  totalEvents: number;
  width?: number;
  /** Hide booking account/dates/property — use when shown elsewhere on the page. */
  compact?: boolean;
  /** Extra controls in the compact header row (e.g. column picker). */
  headerActions?: React.ReactNode;
  /** Download PDF for all events in a BEO group (when BEO# is assigned). */
  onDownloadBeoGroup?: (beoNumber: number, groupEvents: BookingEventRow[]) => void;
}

const AgendaSidebar: React.FC<AgendaSidebarProps> = ({
  accountName,
  dateRange,
  propertyName,
  groups,
  activeEventId,
  activeBeoNumber,
  isBeoTab,
  onSelect,
  totalEvents,
  width = 220,
  compact = false,
  headerActions,
  onDownloadBeoGroup,
}) => {
  return (
    <aside style={{ width, flexShrink: 0, borderRight: '1px solid var(--admin-border)', background: 'var(--admin-surface)', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      {compact ? (
        <div
          style={{
            padding: '10px 14px 6px',
            borderBottom: '1px solid var(--admin-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div style={{ font: '700 9px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--admin-muted)' }}>
            Events
          </div>
          {headerActions}
        </div>
      ) : (
        <div style={{ padding: '14px 14px 10px' }}>
          <div style={{ font: '600 13px/1.2 var(--font-sans)', color: 'var(--admin-text)' }}>{accountName}</div>
          <div style={{ font: '400 11px/1.3 var(--font-mono)', color: 'var(--admin-muted)', marginTop: 2 }}>{dateRange}</div>
          {propertyName ? (
            <div style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-muted)' }}>{propertyName}</div>
          ) : null}
        </div>
      )}
      <div style={{ flex: 1, padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {groups.map((g) => {
          const groupActive = isBeoTab && activeBeoNumber != null && g.events.some((ev) => ev.beo_number === activeBeoNumber);
          return (
            <div key={g.label} style={{
              borderRadius: 8,
              background: groupActive ? 'rgba(37,99,235,.08)' : 'transparent',
              overflow: 'hidden',
            }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                  padding: '10px 6px 4px',
                }}
              >
                <div
                  style={{
                    font: '700 9px/1 var(--font-mono)',
                    textTransform: 'uppercase',
                    letterSpacing: '.08em',
                    color: groupActive ? 'var(--accent-blue)' : 'var(--admin-muted)',
                  }}
                >
                  {g.label}
                </div>
                {g.mode === 'beo' &&
                g.events[0]?.beo_number != null &&
                onDownloadBeoGroup ? (
                  <button
                    type="button"
                    title={`Download ${g.label} PDF`}
                    aria-label={`Download ${g.label} PDF`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDownloadBeoGroup(g.events[0]!.beo_number!, g.events);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 22,
                      height: 22,
                      padding: 0,
                      borderRadius: 4,
                      border: '1px solid var(--admin-border)',
                      background: 'var(--admin-bg)',
                      color: 'var(--admin-muted)',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <Download size={11} />
                  </button>
                ) : null}
              </div>
              {g.events.map((ev) => {
                const isPrimary = ev.id === activeEventId;
                const inBeoGroup = groupActive && ev.beo_number === activeBeoNumber;
                const on = isPrimary || inBeoGroup;
                const time = formatShortTime(ev.start_time_12_hour);
                const dateTag = g.mode === 'beo' ? formatUSDateShort(ev.start_date) : '';
                return (
                  <button key={ev.id} onClick={() => onSelect(ev.id)} style={{ width: '100%', textAlign: 'left', padding: '8px 8px', borderRadius: groupActive ? 0 : 6, border: 'none', cursor: 'pointer', background: on && !groupActive ? 'rgba(37,99,235,.08)' : 'transparent', display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ font: '500 10px/1 var(--font-mono)', color: 'var(--admin-muted)', width: 30, flexShrink: 0 }}>{time}</span>
                      <span style={{ font: '500 12px/1.2 var(--font-sans)', color: on ? 'var(--admin-text)' : 'var(--admin-dim)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={ev.event_name}>{ev.event_name}</span>
                      {isPrimary && <span style={{ font: '500 10px/1 var(--font-sans)', color: 'var(--accent-blue)' }}>{'\u2190'}</span>}
                    </div>
                    {on && !compact ? (
                      <div style={{ font: '400 9px/1.4 var(--font-mono)', color: 'var(--admin-muted)', paddingLeft: 36, paddingTop: 2 }}>
                        {[
                          formatUSDate(ev.start_date),
                          ev.start_time_12_hour ? `${ev.start_time_12_hour}${ev.end_time_12_hour ? ` \u2013 ${ev.end_time_12_hour}` : ''}` : '',
                          ev.expected_attendance ? `${ev.expected_attendance} pax` : '',
                          ev.item_count > 0 ? `${ev.item_count} items` : 'Not started',
                        ].filter(Boolean).join(' \u00b7 ')}
                      </div>
                    ) : !on ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 36 }}>
                        {dateTag && <span style={{ font: '400 9px/1 var(--font-mono)', color: 'var(--admin-muted)' }}>{dateTag}</span>}
                        <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-muted)' }}>
                          {ev.item_count > 0 ? `${ev.item_count} items` : 'Not started'}
                        </span>
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      <div style={{ padding: '12px 14px', borderTop: '1px solid var(--admin-border)' }}>
        <div style={{ font: '500 11px/1 var(--font-sans)', color: 'var(--admin-muted)', marginBottom: 6 }}>Events: {totalEvents}</div>
        <div style={{ height: 5, background: 'var(--admin-bg)', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ width: '0%', height: '100%', background: '#059669', borderRadius: 999 }} />
        </div>
      </div>
    </aside>
  );
};

export default AgendaSidebar;
