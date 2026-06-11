import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Mail } from 'lucide-react';
import { usePortal } from './PortalContext';

const SUBMITTED_STYLE = { status: 'Submitted', color: '#059669', bg: '#d1fae5' } as const;
const PENDING_STYLE = { status: 'No BEO items yet', color: '#b45309', bg: '#ffedd5' } as const;

function looksLikeEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

const AllSubmitted: React.FC = () => {
  const navigate = useNavigate();
  const { events, booking, itemsByEvent, property, coordinatorName } = usePortal();

  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) =>
          (a.start_date || '').localeCompare(b.start_date || '') ||
          (a.start_time_12_hour || '').localeCompare(b.start_time_12_hour || '') ||
          (a.event_name || '').localeCompare(b.event_name || ''),
      ),
    [events],
  );

  const statusRows = useMemo(
    () =>
      sortedEvents.map((ev) => {
        const n = (itemsByEvent.get(ev.id) || []).length;
        const style = n > 0 ? SUBMITTED_STYLE : PENDING_STYLE;
        return { id: ev.id, name: ev.event_name || 'Event', ...style };
      }),
    [sortedEvents, itemsByEvent],
  );

  const coordinatorEmail = (property?.property_contact || '').trim();
  const canMailCoordinator = looksLikeEmail(coordinatorEmail);
  const mailtoHref = canMailCoordinator
    ? `mailto:${encodeURIComponent(coordinatorEmail)}?subject=${encodeURIComponent(`Re: ${booking.booking_name || 'Event'} — portal submission`)}`
    : undefined;

  return (
    <div style={{ height: 'calc(100vh - 57px)', background: 'var(--admin-bg)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '12px 24px', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => navigate('../events')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 7,
            border: '1px solid var(--admin-border)',
            background: 'var(--admin-surface)',
            color: 'var(--admin-text)',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <ArrowLeft size={16} /> Back to events
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', overflowY: 'auto', padding: '0 20px 32px' }}>
        <div style={{ width: 560, maxWidth: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <Check size={36} color="#059669" strokeWidth={2.5} />
          </div>

          <h1 style={{ margin: '0 0 8px', fontSize: 26, fontWeight: 700, color: 'var(--admin-text)', textAlign: 'center' }}>All Set</h1>
          <p style={{ margin: '0 0 28px', fontSize: 14, color: 'var(--admin-dim)', textAlign: 'center', lineHeight: 1.6, maxWidth: 440 }}>
            All event details have been submitted for {booking.booking_name || 'your booking'}.
            Your coordinator ({coordinatorName}) will review everything and may reach out if changes are needed.
          </p>

          <div style={{ width: '100%', background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', boxShadow: 'var(--shadow-sm)', marginBottom: 20, overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--admin-border)', fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>
              Submission Status
            </div>
            {statusRows.map((row, i) => (
              <div
                key={row.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 20px',
                  borderBottom: i < statusRows.length - 1 ? '1px solid var(--admin-border)' : 'none',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--admin-text)', minWidth: 0, wordBreak: 'break-word' }}>{row.name}</span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '3px 10px',
                    borderRadius: 9999,
                    backgroundColor: row.bg,
                    color: row.color,
                    fontWeight: 600,
                    fontSize: 11,
                    lineHeight: 1,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: row.color, flexShrink: 0 }} />
                  {row.status}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', width: '100%' }}>
            <button
              type="button"
              onClick={() => navigate('../events')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '11px 22px',
                borderRadius: 7,
                border: '1px solid var(--admin-border)',
                background: 'var(--admin-surface)',
                color: 'var(--admin-text)',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
              }}
            >
              <ArrowLeft size={16} /> Back
            </button>
            {canMailCoordinator ? (
              <a
                href={mailtoHref}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '11px 28px',
                  borderRadius: 7,
                  border: 'none',
                  background: '#32373F',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                  textDecoration: 'none',
                }}
              >
                <Mail size={16} /> Email coordinator
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="Property contact email is not available for mail."
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '11px 28px',
                  borderRadius: 7,
                  border: 'none',
                  background: '#9ca3af',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'not-allowed',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <Mail size={16} /> Email coordinator
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllSubmitted;
