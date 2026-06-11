import React, { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import type { BookingMirrorFullRow } from '@/types/bookingMirror';
import {
  useSendBookingJobEmailMutation,
  useSendPortalBookingJobEmailMutation,
} from '@/services/bookingEventsApi';
import { formatUSDateRange } from '@/lib/dateFormat';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import {
  clientEmailOverrideActive,
  clientRecipientEmail,
  CLIENT_EMAIL_OVERRIDE,
  staffEmailOverrideActive,
  staffRecipientEmail,
  STAFF_EMAIL_OVERRIDE,
} from '@/lib/clientEmailOverride';
import { apiErrorMessage, notifySuccess } from '@/lib/notify';

type Props = {
  open: boolean;
  onClose: () => void;
  booking: BookingMirrorFullRow;
  jobId: number;
  clientMode?: boolean;
  sessionToken?: string;
  assignedStaffEmail?: string | null;
  coordinatorName?: string | null;
};

function defaultStaffComposeBody(booking: BookingMirrorFullRow): string {
  const greeting = booking.booking_contact_name?.trim().split(/\s+/)[0] || 'Guest';
  const prop = booking.property_name || 'Conference Services';
  return `Dear ${greeting},\n\n\n\nWarm regards,\nConference Services · ${prop}`;
}

function defaultClientComposeBody(coordinatorName?: string | null): string {
  const coord = coordinatorName?.trim() || 'Conference Coordinator';
  return `Dear ${coord},\n\n\n\nThank you,`;
}

const inputRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
};
const labelStyle: React.CSSProperties = {
  font: '700 10px/1 var(--font-mono)',
  textTransform: 'uppercase',
  letterSpacing: '.06em',
  color: 'var(--admin-muted)',
  width: 32,
  flexShrink: 0,
};
const fieldBoxStyle: React.CSSProperties = {
  flex: 1,
  padding: '8px 12px',
  background: 'var(--admin-bg)',
  border: '1px solid var(--admin-border)',
  borderRadius: 8,
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};
const inputStyle: React.CSSProperties = {
  flex: 1,
  font: '400 13px/1.2 var(--font-sans)',
  border: 'none',
  outline: 'none',
  background: 'transparent',
  color: 'var(--admin-text)',
  minWidth: 0,
};

const ComposeEmailModal: React.FC<Props> = ({
  open,
  onClose,
  booking,
  jobId,
  clientMode = false,
  sessionToken,
  assignedStaffEmail,
  coordinatorName,
}) => {
  const { hidePropertyColumn } = useAdminPropertyFilter();
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [subject, setSubject] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [sendStaffEmail, { isLoading: sendingStaff, error: staffError }] =
    useSendBookingJobEmailMutation();
  const [sendPortalEmail, { isLoading: sendingPortal, error: portalError }] =
    useSendPortalBookingJobEmailMutation();

  const isLoading = clientMode ? sendingPortal : sendingStaff;
  const error = clientMode ? portalError : staffError;
  const recipientOverrideActive = clientMode ? staffEmailOverrideActive() : clientEmailOverrideActive();
  const recipientOverride = clientMode ? STAFF_EMAIL_OVERRIDE : CLIENT_EMAIL_OVERRIDE;

  const dateRange = formatUSDateRange(booking.arrival_date, booking.departure_date);

  useEffect(() => {
    if (!open) return;
    setTo(
      clientMode
        ? staffRecipientEmail(assignedStaffEmail)
        : clientRecipientEmail(booking.booking_contact_email),
    );
    setCc('');
    setSubject('');
    setBodyText(
      clientMode ? defaultClientComposeBody(coordinatorName) : defaultStaffComposeBody(booking),
    );
  }, [open, booking, clientMode, assignedStaffEmail, coordinatorName]);

  if (!open) return null;

  const onSubmit = async () => {
    const email = to.trim();
    if (!email || !email.includes('@')) {
      window.alert('Please enter a valid recipient email address.');
      return;
    }
    const subj = subject.trim();
    if (!subj) {
      window.alert('Please enter a subject.');
      return;
    }
    const body = bodyText.trim();
    if (!body) {
      window.alert('Please enter a message.');
      return;
    }
    const ccList = cc.split(/[;,]+/).map((s) => s.trim()).filter(Boolean);
    try {
      if (clientMode) {
        if (!sessionToken) {
          window.alert('Portal session is missing.');
          return;
        }
        await sendPortalEmail({
          sessionToken,
          recipient_email: email,
          recipients_cc: ccList.length ? ccList : undefined,
          subject: subj,
          body_html: body,
        }).unwrap();
      } else {
        await sendStaffEmail({
          jobId,
          recipient_email: email,
          recipients_cc: ccList.length ? ccList : undefined,
          subject: subj,
          body_html: body,
        }).unwrap();
      }
      notifySuccess('Email sent.');
      onClose();
    } catch {
      // error surfaced below via RTK query error state
    }
  };

  const errMsg = error ? apiErrorMessage(error, 'Send failed. Check your connection and try again.') : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compose-email-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,.25)',
      }}
    >
      <div
        style={{
          width: 640,
          maxWidth: '96%',
          maxHeight: '92vh',
          background: 'var(--admin-surface)',
          border: '1px solid var(--admin-border)',
          borderRadius: 16,
          boxShadow: 'var(--shadow-xl)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--admin-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Send size={18} color="#4a9eff" />
            <div style={{ flex: 1 }}>
              <h2 id="compose-email-modal-title" style={{ font: '600 18px/1.2 var(--font-sans)', margin: 0 }}>
                Compose Email
              </h2>
              <p style={{ font: '400 12px/1.3 var(--font-sans)', color: 'var(--admin-muted)', margin: '4px 0 0' }}>
                {clientMode
                  ? 'Send a message to your conference coordinator'
                  : 'Send a follow-up message to the client'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: '1px solid var(--admin-border)',
                cursor: 'pointer',
              }}
            >
              <X size={14} color="var(--admin-muted)" />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              padding: 14,
              background: 'var(--admin-bg)',
              borderRadius: 10,
              border: '1px solid var(--admin-border)',
            }}
          >
            <div style={{ font: '600 14px/1.3 var(--font-sans)' }}>
              {booking.account_name
                ? `${booking.account_name} — ${booking.booking_name}`
                : booking.booking_name}
            </div>
            <div style={{ font: '400 12px/1.4 var(--font-mono)', color: 'var(--admin-muted)', marginTop: 4 }}>
              {[hidePropertyColumn ? null : booking.property_name, dateRange]
                .filter(Boolean)
                .join(' · ')}
            </div>
          </div>

          <div style={inputRowStyle}>
            <span style={labelStyle}>To</span>
            <div style={fieldBoxStyle}>
              <input
                value={to}
                onChange={(e) => setTo(e.target.value)}
                readOnly={recipientOverrideActive}
                placeholder={clientMode ? 'coordinator@example.com' : 'client@example.com'}
                style={inputStyle}
              />
            </div>
          </div>
          {recipientOverrideActive ? (
            <div style={{ font: '400 10px/1.3 var(--font-sans)', color: 'var(--admin-muted)', margin: '-4px 0 0 42px' }}>
              Dev override: emails send to {recipientOverride}
              {clientMode ? ' (not the assigned coordinator yet).' : ' (not the booking contact yet).'}
            </div>
          ) : null}

          <div style={inputRowStyle}>
            <span style={labelStyle}>CC</span>
            <div style={fieldBoxStyle}>
              <input
                value={cc}
                onChange={(e) => setCc(e.target.value)}
                placeholder="Add CC recipients…"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={inputRowStyle}>
            <span style={labelStyle}>Subj</span>
            <div style={fieldBoxStyle}>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter subject…"
                style={{ ...inputStyle, fontWeight: 500 }}
              />
            </div>
          </div>

          <div style={{ border: '1px solid var(--admin-border)', borderRadius: 10, overflow: 'hidden' }}>
            <textarea
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: 16,
                minHeight: 180,
                font: '400 13px/1.65 var(--font-sans)',
                border: 'none',
                outline: 'none',
                resize: 'vertical',
                background: 'transparent',
                color: 'var(--admin-text)',
              }}
            />
          </div>

          {errMsg ? (
            <div
              style={{
                padding: 10,
                borderRadius: 8,
                background: 'rgba(220,38,38,.08)',
                border: '1px solid rgba(220,38,38,.3)',
                font: '400 12px/1.4 var(--font-sans)',
                color: '#991b1b',
              }}
            >
              {errMsg}
            </div>
          ) : null}
        </div>

        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--admin-border)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '9px 18px',
              borderRadius: 9999,
              background: 'transparent',
              border: '1px solid var(--admin-border)',
              font: '600 12px/1 var(--font-sans)',
              color: 'var(--admin-muted)',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <div style={{ flex: 1 }} />
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void onSubmit()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 22px',
              borderRadius: 9999,
              background: 'var(--charcoal)',
              border: '1px solid var(--charcoal)',
              font: '600 13px/1 var(--font-sans)',
              color: '#fff',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1,
            }}
          >
            <Send size={13} color="currentColor" /> Send Email
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComposeEmailModal;
