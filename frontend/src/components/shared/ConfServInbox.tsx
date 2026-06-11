import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Send, Bell } from 'lucide-react';
import { useListBookingJobsQueueQuery } from '@/services/bookingEventsApi';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import type { BookingJobEnriched } from '@/types/bookingJob';
import { UrgencyBadge } from '@/components/admin/Badges';
import { formatUSDateRange, daysUntilDate, formatSignedDate } from '@/lib/dateFormat';
import { staffBookingDetailPath } from '@/features/bookings/bookingDetailRoutes';
import { useInitiatePortalLink } from '@/contexts/InitiatePortalLinkContext';

function countByStatus(jobs: BookingJobEnriched[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const j of jobs) {
    const s = (j.status || 'PENDING').toUpperCase();
    m[s] = (m[s] || 0) + 1;
  }
  return m;
}

function countThisWeek(jobs: BookingJobEnriched[]): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setDate(end.getDate() + 7);
  return jobs.filter((j) => {
    if (!j.arrival_date) return false;
    const d = new Date(j.arrival_date);
    return d >= now && d < end;
  }).length;
}

const Btn: React.FC<{
  primary?: boolean;
  warn?: boolean;
  children: React.ReactNode;
  icon?: React.FC<{ size?: number; color?: string }>;
  onClick?: (e: React.MouseEvent) => void;
}> = ({ primary, warn, children, icon: Ic, onClick }) => (
  <button
    onClick={onClick}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '7px 14px',
      borderRadius: 8,
      background: primary
        ? 'var(--charcoal)'
        : warn
          ? 'rgba(194,65,12,.08)'
          : 'transparent',
      border: `1px solid ${primary ? 'var(--charcoal)' : warn ? 'rgba(194,65,12,.3)' : 'var(--admin-border)'}`,
      font: '600 12px/1 var(--font-sans)',
      color: primary ? '#fff' : warn ? '#c2410c' : 'var(--admin-muted)',
      cursor: 'pointer',
    }}
  >
    {Ic && <Ic size={12} color="currentColor" />}
    {children}
  </button>
);

type Props = {
  propertyFilter?: string;
  navigatePrefix?: string;
  hideTitle?: boolean;
};

const ConfServInbox: React.FC<Props> = ({ propertyFilter, navigatePrefix = '/cs', hideTitle }) => {
  const navigate = useNavigate();
  const { openInitiatePortalLink } = useInitiatePortalLink();
  const { data: allJobs = [], isFetching } = useListBookingJobsQueueQuery();
  const { allowedPropertyNames, isPropertyScoped, selectedPropertyNames, hidePropertyColumn } =
    useAdminPropertyFilter();
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = allJobs;
    if (isPropertyScoped && allowedPropertyNames.length > 0) {
      const allowed = new Set(allowedPropertyNames);
      list = list.filter((j) => j.property_name && allowed.has(j.property_name));
    }
    if (propertyFilter) {
      list = list.filter((j) => j.property_name === propertyFilter);
    } else if (selectedPropertyNames.length > 0) {
      const sel = new Set(selectedPropertyNames);
      list = list.filter((j) => j.property_name && sel.has(j.property_name));
    }
    return list;
  }, [allJobs, propertyFilter, selectedPropertyNames, isPropertyScoped, allowedPropertyNames]);

  const byStatus = useMemo(() => countByStatus(filtered), [filtered]);
  const thisWeek = useMemo(() => countThisWeek(filtered), [filtered]);

  const tabKey = tab.toUpperCase();
  const tabJobs = useMemo(
    () => filtered.filter((j) => (j.status || 'PENDING').toUpperCase() === tabKey),
    [filtered, tabKey],
  );

  const searched = useMemo(() => {
    if (!search.trim()) return tabJobs;
    const q = search.toLowerCase();
    return tabJobs.filter(
      (j) =>
        (j.booking_name || '').toLowerCase().includes(q) ||
        (j.account_name || '').toLowerCase().includes(q) ||
        (j.property_name || '').toLowerCase().includes(q),
    );
  }, [tabJobs, search]);

  const sorted = useMemo(() => {
    const now = Date.now();
    return [...searched].sort((a, b) => {
      const da = a.arrival_date ? new Date(a.arrival_date).getTime() - now : Infinity;
      const db = b.arrival_date ? new Date(b.arrival_date).getTime() - now : Infinity;
      return da - db;
    });
  }, [searched]);

  const tiles = [
    { label: 'PENDING', value: byStatus['PENDING'] || 0, color: 'var(--admin-text)' },
    { label: 'INITIATED', value: byStatus['INITIATED'] || 0, color: 'var(--admin-text)' },
    { label: 'ENGAGED', value: byStatus['ENGAGED'] || 0, color: 'var(--admin-text)' },
    { label: 'URGENT', value: byStatus['URGENT'] || 0, color: '#ef4444', labelColor: '#ef4444' },
    { label: 'THIS WEEK', value: thisWeek, color: '#059669', labelColor: '#059669' },
  ];

  const tabs = [
    { k: 'pending', label: 'Pending', count: byStatus['PENDING'] || 0 },
    { k: 'initiated', label: 'Initiated', count: byStatus['INITIATED'] || 0 },
    { k: 'engaged', label: 'Engaged', count: byStatus['ENGAGED'] || 0 },
  ];

  const renderCard = (job: BookingJobEnriched) => {
    const dateRange = formatUSDateRange(job.arrival_date, job.departure_date);
    const days = daysUntilDate(job.arrival_date);
    const signed = formatSignedDate(job.booking_created_at);
    const status = (job.status || 'PENDING').toUpperCase();

    return (
      <div
        key={job.id}
        style={{
          background: 'var(--admin-surface)',
          border: '1px solid var(--admin-border)',
          borderRadius: 12,
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          cursor: 'pointer',
        }}
        onClick={() => navigate(staffBookingDetailPath(navigatePrefix, job.mirror_booking_id))}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ font: '600 15px/1.3 var(--font-sans)' }}>
              {job.account_name || 'Unknown'} — <span style={{ fontWeight: 400 }}>{job.booking_name || `Job #${job.id}`}</span>
            </div>
            <div style={{ font: '400 12px/1.4 var(--font-mono)', color: 'var(--admin-muted)', marginTop: 3 }}>
              {[
                hidePropertyColumn ? null : job.property_name,
                dateRange,
                job.event_count > 0 ? `${job.event_count} event${job.event_count !== 1 ? 's' : ''}` : null,
              ]
                .filter(Boolean)
                .join('  \u00b7  ')}
            </div>
          </div>
          {days !== null && <UrgencyBadge days={Math.abs(days)} />}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {signed && (
            <span style={{ font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
              Contract signed: {signed}
            </span>
          )}
          <div style={{ flex: 1 }} />

          {status === 'PENDING' && (
            <>
              <Btn primary icon={Send} onClick={(e: React.MouseEvent) => { e.stopPropagation(); openInitiatePortalLink(job.mirror_booking_id); }}>Initiate</Btn>
              <Btn onClick={(e: React.MouseEvent) => e.stopPropagation()}>Defer</Btn>
              <Btn onClick={(e: React.MouseEvent) => e.stopPropagation()}>Assign</Btn>
            </>
          )}

          {status === 'INITIATED' && (
            <>
              <Btn icon={Bell}>Send Reminder</Btn>
              <Btn>View Link</Btn>
              <Btn>Revoke</Btn>
            </>
          )}

          {status === 'ENGAGED' && (
            <>
              <Btn primary onClick={() => navigate(`${navigatePrefix}/workspace`)}>Open Workspace →</Btn>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Title — only shown when not merged into header */}
      {!hideTitle && (
        <div style={{ padding: '20px 24px 16px' }}>
          <h1 style={{ font: '600 24px/1.1 var(--font-sans)', letterSpacing: '-0.01em', margin: 0 }}>Inbox</h1>
        </div>
      )}

      {/* Stats tiles */}
      <div style={{ display: 'flex', gap: 1, padding: hideTitle ? '12px 24px 0' : '0 24px', marginBottom: 16 }}>
        {tiles.map((t) => (
          <div
            key={t.label}
            style={{
              flex: 1,
              padding: '14px 16px',
              background: 'var(--admin-surface)',
              border: '1px solid var(--admin-border)',
              borderRadius: 10,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <span
              style={{
                font: '600 10px/1 var(--font-mono)',
                letterSpacing: '.12em',
                color: (t as { labelColor?: string }).labelColor || 'var(--admin-muted)',
              }}
            >
              {t.label}
            </span>
            <span style={{ font: '600 28px/1 var(--font-sans)', color: t.color, letterSpacing: '-0.02em' }}>
              {t.value}
            </span>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div style={{ padding: '0 24px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            background: 'var(--admin-surface)',
            border: '1px solid var(--admin-border)',
            borderRadius: 9999,
          }}
        >
          <Search size={13} color="var(--admin-muted)" />
          <input
            placeholder="Search clients, events…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              font: '500 12px/1 var(--font-sans)',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'var(--admin-text)',
              width: 180,
            }}
          />
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <span style={{ font: '600 11px/1 var(--font-sans)', color: '#fff', padding: '5px 10px', borderRadius: 9999, background: 'var(--charcoal)', cursor: 'pointer' }}>My Projects</span>
          <span style={{ font: '500 11px/1 var(--font-sans)', color: 'var(--admin-muted)', padding: '5px 10px', borderRadius: 9999, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', cursor: 'pointer' }}>All</span>
        </div>
        <span style={{ font: '500 11px/1 var(--font-mono)', color: 'var(--admin-muted)', letterSpacing: '.06em' }}>
          Sort: Urgency ▾
        </span>
      </div>

      {/* Tabs */}
      <div style={{ padding: '0 24px', display: 'flex', gap: 4, borderBottom: '1px solid var(--admin-border)' }}>
        {tabs.map((t) => {
          const on = t.k === tab;
          return (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 18px',
                borderRadius: '8px 8px 0 0',
                background: on ? 'var(--admin-surface)' : 'transparent',
                border: on ? '1px solid var(--admin-border)' : '1px solid transparent',
                borderBottom: on ? '1px solid var(--admin-surface)' : '1px solid transparent',
                marginBottom: -1,
                color: on ? 'var(--admin-text)' : 'var(--admin-muted)',
                font: '600 13px/1 var(--font-sans)',
                cursor: 'pointer',
              }}
            >
              {t.label}
              <span
                style={{
                  padding: '2px 7px',
                  borderRadius: 9999,
                  background: on ? '#4a9eff' : 'var(--admin-bg)',
                  color: on ? '#fff' : 'var(--admin-muted)',
                  font: '700 10px/1 var(--font-mono)',
                }}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Card list */}
      <div style={{ padding: '16px 24px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {isFetching && sorted.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', font: '400 13px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>
            Loading…
          </div>
        )}
        {!isFetching && sorted.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', font: '400 13px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>
            No {tab} jobs{search ? ' matching your search' : ''}.
          </div>
        )}
        {sorted.map(renderCard)}
      </div>
    </>
  );
};

export default ConfServInbox;
