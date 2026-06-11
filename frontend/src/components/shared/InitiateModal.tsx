import React, { useEffect, useState, useMemo } from 'react';
import { Send, X, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import type { BookingMirrorFullRow, BookingEventRow } from '@/types/bookingMirror';
import type { BookingJobRow } from '@/types/bookingJob';
import { useInitiateBookingJobMutation } from '@/services/bookingEventsApi';
import { useGetNotificationTypesQuery } from '@/services/api';
import { formatUSDateRange } from '@/lib/dateFormat';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { clientEmailOverrideActive, clientRecipientEmail, CLIENT_EMAIL_OVERRIDE } from '@/lib/clientEmailOverride';

type Props = {
  open: boolean;
  onClose: () => void;
  booking: BookingMirrorFullRow;
  jobId: number;
  events?: BookingEventRow[];
  bookingJob?: BookingJobRow | null;
};

function defaultSubject(booking: BookingMirrorFullRow): string {
  const prop = booking.property_name || 'Hotel';
  const name = booking.booking_name || 'Your event';
  return `[${prop}] Your Event Requirements Portal \u2014 ${name}`;
}

function defaultBody(booking: BookingMirrorFullRow, dateRange: string): string {
  const greeting = booking.booking_contact_name
    ? booking.booking_contact_name.trim().split(/\s+/)[0]
    : 'Guest';
  const prop = booking.property_name || 'us';
  const name = booking.booking_name || 'your event';
  const evCount = booking.event_count || 0;

  return `Dear ${greeting},

Thank you for choosing ${prop} for your ${name} (${dateRange}). We\u2019re delighted to help make your event exceptional.

Please use the secure link below to submit your event requirements for all ${evCount} event${evCount === 1 ? '' : 's'}. You can upload planning documents and our AI will pre-fill the forms, or enter details step by step.

[Portal link will be included in the email]

Warm regards,
Conference Services \u00b7 ${prop}`;
}

function mergeTemplate(tpl: string, booking: BookingMirrorFullRow): string {
  return tpl
    .replace(/\{booking_name\}/g, booking.booking_name || '')
    .replace(/\{property_name\}/g, booking.property_name || '')
    .replace(/\{greeting_name\}/g, (booking.booking_contact_name || '').trim().split(/\s+/)[0] || 'Guest')
    .replace(/\{arrival_date\}/g, booking.arrival_date || '')
    .replace(/\{departure_date\}/g, booking.departure_date || '')
    .replace(/\{event_count\}/g, String(booking.event_count || 0));
}

const COLLAPSED_EVENT_LIMIT = 6;

function EventSummary({ events }: { events: BookingEventRow[] }) {
  const [expanded, setExpanded] = useState(false);
  const names = useMemo(() => events.map((e) => e.event_name).filter(Boolean), [events]);

  const typeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of names) {
      const normalized = n.toUpperCase().trim();
      counts.set(normalized, (counts.get(normalized) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [names]);

  if (names.length === 0) return null;

  const needsCollapse = names.length > COLLAPSED_EVENT_LIMIT;

  if (!needsCollapse) {
    return (
      <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
        {names.map((name, i) => (
          <span key={i} style={{ padding: '3px 10px', borderRadius: 9999, background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', font: '500 10px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>{name}</span>
        ))}
      </div>
    );
  }

  return (
    <div style={{ marginTop: 10 }}>
      {!expanded ? (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {typeCounts.slice(0, 5).map(({ name, count }) => (
            <span key={name} style={{ padding: '3px 10px', borderRadius: 9999, background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', font: '500 10px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>
              {name} {count > 1 ? `\u00d7${count}` : ''}
            </span>
          ))}
          {typeCounts.length > 5 && (
            <span style={{ font: '400 10px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
              +{typeCounts.length - 5} more
            </span>
          )}
          <button
            type="button"
            onClick={() => setExpanded(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 9999, background: 'transparent', border: '1px solid var(--admin-border)', font: '500 10px/1 var(--font-sans)', color: 'var(--accent-blue)', cursor: 'pointer' }}
          >
            All {names.length} <ChevronDown size={10} />
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', maxHeight: 120, overflow: 'auto', paddingRight: 4 }}>
            {names.map((name, i) => (
              <span key={i} style={{ padding: '3px 10px', borderRadius: 9999, background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', font: '500 10px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>{name}</span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 3, marginTop: 6, padding: '2px 8px', borderRadius: 9999, background: 'transparent', border: '1px solid var(--admin-border)', font: '500 10px/1 var(--font-sans)', color: 'var(--accent-blue)', cursor: 'pointer' }}
          >
            Collapse <ChevronUp size={10} />
          </button>
        </>
      )}
    </div>
  );
}

const inputRowStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 10,
};
const labelStyle: React.CSSProperties = {
  font: '700 10px/1 var(--font-mono)', textTransform: 'uppercase',
  letterSpacing: '.06em', color: 'var(--admin-muted)', width: 32, flexShrink: 0,
};
const fieldBoxStyle: React.CSSProperties = {
  flex: 1, padding: '8px 12px', background: 'var(--admin-bg)',
  border: '1px solid var(--admin-border)', borderRadius: 8,
  display: 'flex', alignItems: 'center', gap: 6,
};
const inputStyle: React.CSSProperties = {
  flex: 1, font: '400 13px/1.2 var(--font-sans)', border: 'none',
  outline: 'none', background: 'transparent', color: 'var(--admin-text)',
  minWidth: 0,
};

const InitiateModal: React.FC<Props> = ({ open, onClose, booking, jobId, events = [], bookingJob }) => {
  const { hidePropertyColumn } = useAdminPropertyFilter();
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [subject, setSubject] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [bodyEdited, setBodyEdited] = useState(false);
  const [initiate, { isLoading, error }] = useInitiateBookingJobMutation();

  const { data: emailTypes } = useGetNotificationTypesQuery({ channel: 'email' });
  const initiateTemplate = emailTypes?.find((t) => t.type_key === 'email_initiate_client');
  const templateActive = Boolean(initiateTemplate?.is_enabled);

  const dateRange = formatUSDateRange(booking.arrival_date, booking.departure_date);

  useEffect(() => {
    if (open) {
      setTo(clientRecipientEmail(booking.booking_contact_email));
      setCc('');

      if (initiateTemplate?.is_enabled && initiateTemplate.subject_template) {
        setSubject(mergeTemplate(initiateTemplate.subject_template, booking));
      } else {
        setSubject(defaultSubject(booking));
      }

      setBodyText(defaultBody(booking, dateRange));
      setBodyEdited(false);
    }
  }, [open, booking, dateRange, initiateTemplate]);

  if (!open) return null;

  const onSubmit = async () => {
    const email = to.trim();
    if (!email || !email.includes('@')) {
      window.alert('Please enter a valid recipient email address.');
      return;
    }
    const ccList = cc.split(/[;,]+/).map((s) => s.trim()).filter(Boolean);
    try {
      await initiate({
        jobId,
        recipient_email: email,
        recipients_cc: ccList.length ? ccList : undefined,
        subject: subject.trim() || null,
        body_html: bodyEdited ? (bodyText.trim() || null) : null,
      }).unwrap();
      onClose();
    } catch (_e) {
      // error surfaced below
    }
  };

  const onPreviewLink = () => {
    const token = bookingJob?.session_link;
    if (token) {
      window.open(`/client/${token}`, '_blank');
    } else {
      window.alert('Portal link will be generated when you click Send & Initiate.');
    }
  };

  const errMsg = (() => {
    if (!error) return null;
    if ('data' in error && error.data) {
      const d = error.data as Record<string, unknown>;
      if (typeof d === 'string') return d;
      if (d.detail) return String(d.detail);
      if (d.message) return String(d.message);
      return JSON.stringify(d);
    }
    if ('status' in error) return `Request failed (HTTP ${error.status})`;
    return 'Send failed. Check your connection and try again.';
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="initiate-modal-title"
      style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.25)' }}
    >
      <div style={{ width: 640, maxWidth: '96%', maxHeight: '92vh', background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', borderRadius: 16, boxShadow: 'var(--shadow-xl)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--admin-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Send size={18} color="#4a9eff" />
            <div style={{ flex: 1 }}>
              <h2 id="initiate-modal-title" style={{ font: '600 18px/1.2 var(--font-sans)', margin: 0 }}>Initiate Portal Link</h2>
              <p style={{ font: '400 12px/1.3 var(--font-sans)', color: 'var(--admin-muted)', margin: '4px 0 0' }}>Send email invitation with secure portal access</p>
            </div>
            <button type="button" onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid var(--admin-border)', cursor: 'pointer' }}>
              <X size={14} color="var(--admin-muted)" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflow: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Context card */}
          <div style={{ padding: 14, background: 'var(--admin-bg)', borderRadius: 10, border: '1px solid var(--admin-border)' }}>
            <div style={{ font: '600 14px/1.3 var(--font-sans)' }}>
              {booking.account_name ? `${booking.account_name} \u2014 ${booking.booking_name}` : booking.booking_name}
            </div>
            <div style={{ font: '400 12px/1.4 var(--font-mono)', color: 'var(--admin-muted)', marginTop: 4 }}>
              {[
                hidePropertyColumn ? null : booking.property_name,
                dateRange,
                `${booking.event_count} event${booking.event_count === 1 ? '' : 's'}`,
              ]
                .filter(Boolean)
                .join(' \u00b7 ')}
            </div>
            <EventSummary events={events} />
          </div>

          {/* To */}
          <div style={inputRowStyle}>
            <span style={labelStyle}>To</span>
            <div style={fieldBoxStyle}>
              <input
                value={to}
                onChange={(e) => setTo(e.target.value)}
                readOnly={clientEmailOverrideActive()}
                placeholder="client@example.com"
                style={inputStyle}
              />
            </div>
          </div>
          {clientEmailOverrideActive() ? (
            <div style={{ font: '400 10px/1.3 var(--font-sans)', color: 'var(--admin-muted)', margin: '-4px 0 0 42px' }}>
              Dev override: emails send to {CLIENT_EMAIL_OVERRIDE} (not the booking contact yet).
            </div>
          ) : null}

          {/* CC */}
          <div style={inputRowStyle}>
            <span style={labelStyle}>CC</span>
            <div style={fieldBoxStyle}>
              <input value={cc} onChange={(e) => setCc(e.target.value)} placeholder="Add CC recipients\u2026" style={inputStyle} />
            </div>
          </div>

          {/* Subject */}
          <div style={inputRowStyle}>
            <span style={labelStyle}>Subj</span>
            <div style={fieldBoxStyle}>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} style={{ ...inputStyle, fontWeight: 500 }} />
            </div>
          </div>

          {/* Email body */}
          <div style={{ border: '1px solid var(--admin-border)', borderRadius: 10, overflow: 'hidden' }}>
            <textarea
              value={bodyText}
              onChange={(e) => { setBodyText(e.target.value); setBodyEdited(true); }}
              style={{ width: '100%', boxSizing: 'border-box', padding: 16, minHeight: 160, font: '400 13px/1.65 var(--font-sans)', border: 'none', outline: 'none', resize: 'vertical', background: 'transparent', color: 'var(--admin-text)' }}
            />
          </div>
          <div style={{ font: '400 11px/1.3 var(--font-sans)', color: 'var(--admin-muted)', marginTop: -8 }}>
            {templateActive
              ? 'Using email template from Settings \u203a Outbound emails. Edits here override the template for this send only.'
              : 'This is a preview. The email will be sent with professional hotel branding and formatting.'}
          </div>

          {/* Portal link + On Send info cards */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1, padding: 14, background: 'rgba(74,158,255,.04)', border: '1px solid rgba(74,158,255,.15)', borderRadius: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ font: '700 9px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.12em', color: '#4a9eff' }}>Portal Link</span>
              <span style={{ font: '500 13px/1 var(--font-mono)' }}>
                {bookingJob?.session_link ? `portal/client/${bookingJob.session_link.slice(0, 12)}\u2026` : 'Generated on send'}
              </span>
              <span style={{ font: '400 11px/1.3 var(--font-sans)', color: 'var(--admin-muted)' }}>{booking.event_count} event{booking.event_count === 1 ? '' : 's'}</span>
            </div>
            <div style={{ flex: 1, padding: 14, background: 'var(--admin-bg)', border: '1px solid var(--admin-border)', borderRadius: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ font: '700 9px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.12em', color: 'var(--admin-muted)' }}>On Send</span>
              <div style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-dim)' }}>
                {'\u2713'} Generate portal token<br />
                {'\u2713'} Send via Logic App<br />
                {'\u2713'} Move to Initiated tab<br />
                {'\u2713'} Log email record
                {initiateTemplate?.requires_otp && <><br />{'\u2713'} OTP verification enabled</>}
              </div>
            </div>
          </div>

          {errMsg && (
            <div style={{ padding: 10, borderRadius: 8, background: 'rgba(220,38,38,.08)', border: '1px solid rgba(220,38,38,.3)', font: '400 12px/1.4 var(--font-sans)', color: '#991b1b' }}>
              {errMsg}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 24px', borderTop: '1px solid var(--admin-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" onClick={onClose} style={{ padding: '9px 18px', borderRadius: 9999, background: 'transparent', border: '1px solid var(--admin-border)', font: '600 12px/1 var(--font-sans)', color: 'var(--admin-muted)', cursor: 'pointer' }}>Cancel</button>
          <div style={{ flex: 1 }} />
          <button type="button" onClick={onPreviewLink} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 9999, background: 'transparent', border: '1px solid var(--admin-border)', font: '500 12px/1 var(--font-sans)', color: 'var(--admin-dim)', cursor: 'pointer' }}><Eye size={13} color="currentColor" /> Preview Link</button>
          <button type="button" disabled={isLoading} onClick={() => void onSubmit()} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 22px', borderRadius: 9999, background: 'var(--charcoal)', border: '1px solid var(--charcoal)', font: '600 13px/1 var(--font-sans)', color: '#fff', cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1 }}><Send size={13} color="currentColor" /> Send &amp; Initiate</button>
        </div>
      </div>
    </div>
  );
};

export default InitiateModal;
