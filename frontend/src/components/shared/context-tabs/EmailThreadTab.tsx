import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Pencil } from 'lucide-react';
import { useListEmailsForJobQuery, useListPortalEmailsQuery } from '@/services/bookingEventsApi';
import { formatUSDateTime } from '@/lib/dateFormat';
import type { BookingEmailRow, BookingMirrorFullRow } from '@/types/bookingMirror';
import ComposeEmailModal from '@/components/shared/ComposeEmailModal';

function decodeHtmlEntities(text: string): string {
  if (typeof document === 'undefined') return text;
  const el = document.createElement('textarea');
  el.innerHTML = text;
  return el.value;
}

export function htmlToPlainText(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<\/div>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim(),
  );
}

export function emailBodyPreview(html: string, max = 220): string {
  const t = htmlToPlainText(html);
  return t.length > max ? `${t.slice(0, max)}…` : t;
}

function emailPlainBody(row: BookingEmailRow): string {
  if (row.body_text?.trim()) return decodeHtmlEntities(row.body_text.trim());
  return htmlToPlainText(row.body_html);
}

function formatRecipients(value: string | null | undefined): string {
  if (!value?.trim()) return '—';
  return value
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');
}

function parseAttachmentLabels(attachmentsJson: string | null): string[] {
  if (!attachmentsJson?.trim()) return [];
  try {
    const v = JSON.parse(attachmentsJson) as unknown;
    if (Array.isArray(v)) {
      return v
        .map((x) => {
          if (typeof x === 'string') return x;
          if (x && typeof x === 'object' && 'name' in x) return String((x as { name: unknown }).name);
          if (x && typeof x === 'object' && 'filename' in x) return String((x as { filename: unknown }).filename);
          return '';
        })
        .filter(Boolean);
    }
    return [];
  } catch {
    return [];
  }
}

type ThreadType = 'customer' | 'cs' | 'system';

function threadMeta(row: BookingEmailRow): { type: ThreadType; border: string; label: string } {
  const d = (row.direction || '').toUpperCase();
  if (d === 'INBOUND') {
    return { type: 'customer', border: '#059669', label: 'Customer' };
  }
  if (d === 'OUTBOUND') {
    return { type: 'cs', border: '#2563eb', label: 'CS' };
  }
  return { type: 'system', border: '#7a8498', label: (row.direction || 'System').toLowerCase() };
}

const typeColor: Record<ThreadType, string> = {
  customer: '#059669',
  cs: '#2563eb',
  system: '#7a8498',
};

export type EmailThreadTabProps = {
  jobId: number;
  booking?: BookingMirrorFullRow | null;
  jobStatus?: string | null;
  clientMode?: boolean;
  sessionToken?: string;
  assignedStaffEmail?: string | null;
  coordinatorName?: string | null;
};

const EmailDetail: React.FC<{ email: BookingEmailRow }> = ({ email }) => {
  const [expanded, setExpanded] = useState(true);
  const meta = threadMeta(email);
  const from = email.sender_name?.trim() || email.sender_email || '—';
  const when = email.sent_at || email.created_at;
  const attachmentNames = parseAttachmentLabels(email.attachments_json);
  const body = emailPlainBody(email);
  const bodyPreview = body.length > 96 ? `${body.slice(0, 96)}…` : body;
  const failed = (email.status || '').toUpperCase() === 'FAILED';

  useEffect(() => {
    setExpanded(true);
  }, [email.id]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        background: 'var(--admin-surface)',
        border: '1px solid var(--admin-border)',
        borderLeft: `3px solid ${failed ? '#b91c1c' : meta.border}`,
        borderRadius: 8,
        overflow: 'hidden',
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse email' : 'Expand email'}
        style={{
          width: '100%',
          textAlign: 'left',
          padding: expanded ? '12px 14px' : '10px 12px',
          border: 'none',
          borderBottom: expanded ? '1px solid var(--admin-border)' : 'none',
          background: 'var(--admin-bg)',
          cursor: 'pointer',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ChevronDown
            size={14}
            color="var(--admin-muted)"
            style={{
              flexShrink: 0,
              transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
              transition: 'transform 0.15s ease',
            }}
          />
          <span
            style={{
              font: '600 12px/1.3 var(--font-sans)',
              color: typeColor[meta.type],
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {from}
          </span>
          <span
            style={{
              font: '700 9px/1 var(--font-mono)',
              textTransform: 'uppercase',
              letterSpacing: '.06em',
              color: 'var(--admin-muted)',
              padding: '2px 6px',
              borderRadius: 9999,
              background: 'var(--admin-surface)',
              border: '1px solid var(--admin-border)',
              flexShrink: 0,
            }}
          >
            {meta.label}
          </span>
          {failed ? (
            <span
              style={{
                font: '700 9px/1 var(--font-mono)',
                textTransform: 'uppercase',
                color: '#b91c1c',
                flexShrink: 0,
              }}
            >
              Failed
            </span>
          ) : null}
          <div style={{ flex: 1, minWidth: 8 }} />
          {when ? (
            <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-muted)', flexShrink: 0 }}>
              {formatUSDateTime(when)}
            </span>
          ) : null}
        </div>

        <div
          style={{
            font: '600 13px/1.35 var(--font-sans)',
            color: 'var(--admin-text)',
            marginTop: expanded ? 10 : 6,
            marginLeft: 22,
            wordBreak: 'break-word',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: expanded ? 'normal' : 'nowrap',
          }}
          title={email.subject}
        >
          {email.subject || '(No subject)'}
        </div>

        {expanded ? (
          <>
            <div
              style={{ marginTop: 8, marginLeft: 22, display: 'flex', flexDirection: 'column', gap: 4 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
                <span style={{ color: 'var(--admin-dim)', fontWeight: 500 }}>To:</span>{' '}
                {formatRecipients(email.recipient_to)}
              </div>
              {email.recipient_cc ? (
                <div style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
                  <span style={{ color: 'var(--admin-dim)', fontWeight: 500 }}>CC:</span>{' '}
                  {formatRecipients(email.recipient_cc)}
                </div>
              ) : null}
            </div>

            {attachmentNames.length > 0 ? (
              <div
                style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 10, marginLeft: 22 }}
                onClick={(e) => e.stopPropagation()}
              >
                {attachmentNames.map((name, ai) => (
                  <span
                    key={`${email.id}-${ai}`}
                    style={{
                      padding: '3px 8px',
                      background: 'var(--admin-surface)',
                      border: '1px solid var(--admin-border)',
                      borderRadius: 5,
                      font: '500 10px/1 var(--font-sans)',
                      color: 'var(--admin-dim)',
                    }}
                  >
                    {name}
                  </span>
                ))}
              </div>
            ) : null}

            {email.error_detail ? (
              <div
                style={{ font: '400 11px/1.4 var(--font-sans)', color: '#b91c1c', marginTop: 8, marginLeft: 22 }}
                onClick={(e) => e.stopPropagation()}
              >
                {email.error_detail}
              </div>
            ) : null}
          </>
        ) : bodyPreview ? (
          <div
            style={{
              font: '400 11px/1.4 var(--font-sans)',
              color: 'var(--admin-dim)',
              marginTop: 4,
              marginLeft: 22,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {bodyPreview}
          </div>
        ) : null}
      </button>

      {expanded ? (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            maxHeight: 420,
            overflow: 'auto',
            padding: '14px',
          }}
        >
          <div
            style={{
              font: '400 12px/1.6 var(--font-sans)',
              color: 'var(--admin-text)',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {body || 'No message body.'}
          </div>
        </div>
      ) : null}
    </div>
  );
};

const EmailComposeButton: React.FC<{ onClick: () => void; disabled?: boolean }> = ({
  onClick,
  disabled = false,
}) => (
  <button
    type="button"
    title={disabled ? 'Initiate the booking before composing email' : 'Compose email'}
    disabled={disabled}
    onClick={onClick}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      width: '100%',
      padding: '8px 12px',
      borderRadius: 9999,
      background: 'var(--charcoal)',
      color: '#fff',
      border: 'none',
      font: '600 11px/1 var(--font-sans)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.55 : 1,
    }}
  >
    <Pencil size={11} color="currentColor" /> Compose
  </button>
);

const EmailThreadTab: React.FC<EmailThreadTabProps> = ({
  jobId,
  booking,
  jobStatus,
  clientMode = false,
  sessionToken,
  assignedStaffEmail,
  coordinatorName,
}) => {
  const { data: staffEmails = [], isFetching: loadingStaff } = useListEmailsForJobQuery(jobId, {
    skip: !jobId || clientMode,
  });
  const { data: portalEmails = [], isFetching: loadingPortal } = useListPortalEmailsQuery(
    sessionToken ?? '',
    { skip: !clientMode || !sessionToken },
  );
  const emails = clientMode ? portalEmails : staffEmails;
  const isFetching = clientMode ? loadingPortal : loadingStaff;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detailExpanded, setDetailExpanded] = useState(true);
  const [composeOpen, setComposeOpen] = useState(false);

  const canCompose = Boolean(booking) && (jobStatus || '').toUpperCase() !== 'PENDING';

  const ordered = useMemo(
    () =>
      [...emails].sort((a, b) => {
        const ta = a.sent_at || a.created_at || '';
        const tb = b.sent_at || b.created_at || '';
        return tb.localeCompare(ta);
      }),
    [emails],
  );

  useEffect(() => {
    if (ordered.length === 0) {
      setSelectedId(null);
      return;
    }
    setSelectedId((prev) => (prev != null && ordered.some((em) => em.id === prev) ? prev : ordered[0].id));
  }, [ordered]);

  useEffect(() => {
    setDetailExpanded(true);
  }, [selectedId]);

  const selected = ordered.find((em) => em.id === selectedId) ?? null;

  if (isFetching && ordered.length === 0) {
    return (
      <>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            height: '100%',
          }}
        >
          <div style={{ flex: 1, font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
            Loading emails…
          </div>
          <EmailComposeButton onClick={() => setComposeOpen(true)} disabled={!canCompose} />
        </div>
        {composeOpen && booking ? (
          <ComposeEmailModal
            open
            jobId={jobId}
            booking={booking}
            onClose={() => setComposeOpen(false)}
            clientMode={clientMode}
            sessionToken={sessionToken}
            assignedStaffEmail={assignedStaffEmail}
            coordinatorName={coordinatorName}
          />
        ) : null}
      </>
    );
  }

  if (ordered.length === 0) {
    return (
      <>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            height: '100%',
            gap: 10,
          }}
        >
          <div
            style={{
              flex: 1,
              font: '400 12px/1.4 var(--font-sans)',
              color: 'var(--admin-dim)',
              background: 'var(--admin-bg)',
              borderRadius: 8,
              padding: 14,
            }}
          >
            No emails logged yet.{' '}
            {clientMode
              ? 'Use Compose to send a message to your coordinator.'
              : 'Use Initiate to send the portal link.'}
          </div>
          <EmailComposeButton onClick={() => setComposeOpen(true)} disabled={!canCompose} />
        </div>
        {composeOpen && booking ? (
          <ComposeEmailModal
            open
            jobId={jobId}
            booking={booking}
            onClose={() => setComposeOpen(false)}
            clientMode={clientMode}
            sessionToken={sessionToken}
            assignedStaffEmail={assignedStaffEmail}
            coordinatorName={coordinatorName}
          />
        ) : null}
      </>
    );
  }

  return (
    <>
      <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        height: '100%',
        gap: 10,
      }}
    >
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          paddingRight: 2,
        }}
      >
      {ordered.length > 1 ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            maxHeight: 180,
            overflowY: 'auto',
            paddingRight: 2,
          }}
        >
          {ordered.map((em) => {
            const meta = threadMeta(em);
            const from = em.sender_name?.trim() || em.sender_email?.split('@')[0] || '—';
            const when = em.sent_at || em.created_at;
            const isSelected = em.id === selectedId;
            const preview = emailPlainBody(em);
            const previewShort = preview.length > 72 ? `${preview.slice(0, 72)}…` : preview;

            return (
              <button
                key={em.id}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    setDetailExpanded((v) => !v);
                    return;
                  }
                  setSelectedId(em.id);
                  setDetailExpanded(true);
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: `1px solid ${isSelected ? meta.border : 'var(--admin-border)'}`,
                  borderLeft: `3px solid ${meta.border}`,
                  background: isSelected ? 'var(--admin-surface)' : 'var(--admin-bg)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ font: '600 11px/1.2 var(--font-sans)', color: typeColor[meta.type] }}>
                    {from}
                  </span>
                  <span
                    style={{
                      font: '700 8px/1 var(--font-mono)',
                      textTransform: 'uppercase',
                      color: 'var(--admin-muted)',
                    }}
                  >
                    {meta.label}
                  </span>
                  <div style={{ flex: 1 }} />
                  {when ? (
                    <span style={{ font: '400 9px/1 var(--font-mono)', color: 'var(--admin-muted)' }}>
                      {formatUSDateTime(when)}
                    </span>
                  ) : null}
                  <ChevronDown
                    size={12}
                    color="var(--admin-muted)"
                    style={{
                      transform: isSelected ? 'rotate(180deg)' : 'rotate(-90deg)',
                      transition: 'transform 0.15s ease',
                    }}
                  />
                </div>
                <div
                  style={{
                    font: '600 11px/1.3 var(--font-sans)',
                    color: 'var(--admin-text)',
                    marginTop: 4,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={em.subject}
                >
                  {em.subject || '(No subject)'}
                </div>
                {!isSelected && previewShort ? (
                  <div
                    style={{
                      font: '400 10px/1.4 var(--font-sans)',
                      color: 'var(--admin-dim)',
                      marginTop: 4,
                    }}
                  >
                    {previewShort}
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {selected && (ordered.length === 1 || detailExpanded) ? (
        <EmailDetail key={selected.id} email={selected} />
      ) : null}
      </div>
      <div
        style={{
          flexShrink: 0,
          paddingTop: 10,
          borderTop: '1px solid var(--admin-border)',
        }}
      >
        <EmailComposeButton onClick={() => setComposeOpen(true)} disabled={!canCompose} />
      </div>
      </div>
      {composeOpen && booking ? (
        <ComposeEmailModal
          open
          jobId={jobId}
          booking={booking}
          onClose={() => setComposeOpen(false)}
          clientMode={clientMode}
          sessionToken={sessionToken}
          assignedStaffEmail={assignedStaffEmail}
          coordinatorName={coordinatorName}
        />
      ) : null}
    </>
  );
};

export default EmailThreadTab;
