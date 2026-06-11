import React from 'react';

/* ------------------------------------------------------------------ */
/*  StatusBadge                                                        */
/* ------------------------------------------------------------------ */

type StatusKey = 'pending' | 'in_review' | 'changes' | 'approved' | 'delphi' | 'draft';

const STATUS_MAP: Record<StatusKey, { bg: string; fg: string; label: string }> = {
  pending:   { bg: '#fef3c7', fg: '#92400e', label: 'Pending' },
  in_review: { bg: '#dbeafe', fg: '#1e40af', label: 'In Review' },
  changes:   { bg: '#ffedd5', fg: '#9a3412', label: 'Changes' },
  approved:  { bg: '#d1fae5', fg: '#065f46', label: 'Approved' },
  delphi:    { bg: '#ede9fe', fg: '#5b21b6', label: 'Delphi' },
  draft:     { bg: '#f3f4f6', fg: '#4b5563', label: 'Draft' },
};

interface StatusBadgeProps {
  status: StatusKey;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const s = STATUS_MAP[status];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 10px',
        borderRadius: 9999,
        backgroundColor: s.bg,
        color: s.fg,
        fontWeight: 600,
        fontSize: 11,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: s.fg,
          flexShrink: 0,
        }}
      />
      {s.label}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  EngagementBadge                                                    */
/* ------------------------------------------------------------------ */

type EngagementKey = 'not_opened' | 'opened' | 'drafting' | 'partial';

const ENGAGEMENT_MAP: Record<EngagementKey, { bg: string; fg: string; label: string }> = {
  not_opened: { bg: '#f3f4f6', fg: '#4b5563', label: 'Not Opened' },
  opened:     { bg: '#dbeafe', fg: '#1e40af', label: 'Opened' },
  drafting:   { bg: '#fef3c7', fg: '#92400e', label: 'Drafting' },
  partial:    { bg: '#d1fae5', fg: '#065f46', label: 'Partial' },
};

interface EngagementBadgeProps {
  engagement: EngagementKey;
}

export const EngagementBadge: React.FC<EngagementBadgeProps> = ({ engagement }) => {
  const e = ENGAGEMENT_MAP[engagement];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 10px',
        borderRadius: 9999,
        backgroundColor: e.bg,
        color: e.fg,
        fontWeight: 600,
        fontSize: 11,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: e.fg,
          flexShrink: 0,
        }}
      />
      {e.label}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  UrgencyBadge                                                       */
/* ------------------------------------------------------------------ */

interface UrgencyBadgeProps {
  days: number;
}

export const UrgencyBadge: React.FC<UrgencyBadgeProps> = ({ days }) => {
  const color = days < 14 ? '#dc2626' : days < 30 ? '#d97706' : '#16a34a';
  const bg = days < 14 ? '#fef2f2' : days < 30 ? '#fffbeb' : '#f0fdf4';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 10px',
        borderRadius: 9999,
        backgroundColor: bg,
        color,
        fontWeight: 600,
        fontSize: 11,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M5 1L6.5 4.5L5 3.5L3.5 4.5L5 1Z" fill={color} />
        <path d="M5 4L6.5 7.5L5 6.5L3.5 7.5L5 4Z" fill={color} />
        <line x1="5" y1="8" x2="5" y2="9.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      {days}d
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  ConfBadge (AI Confidence)                                          */
/* ------------------------------------------------------------------ */

type ConfLevel = 'high' | 'low' | 'manual';

interface ConfBadgeProps {
  level: ConfLevel;
}

const CONF_MAP: Record<ConfLevel, { bg: string; fg: string; label: string }> = {
  high:   { bg: '#d1fae5', fg: '#065f46', label: 'AI ✓' },
  low:    { bg: '#fef3c7', fg: '#92400e', label: 'REVIEW' },
  manual: { bg: '#f3f4f6', fg: '#4b5563', label: 'MANUAL' },
};

export const ConfBadge: React.FC<ConfBadgeProps> = ({ level }) => {
  const c = CONF_MAP[level];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: 4,
        backgroundColor: c.bg,
        color: c.fg,
        fontFamily: "'Space Mono', monospace",
        fontWeight: 600,
        fontSize: 10,
        lineHeight: 1,
        textTransform: 'uppercase',
        letterSpacing: '.04em',
        whiteSpace: 'nowrap',
      }}
    >
      {c.label}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  SourcePill                                                         */
/* ------------------------------------------------------------------ */

type SourceKey = 'portal_form' | 'portal_upload' | 'email_extraction' | 'admin_edit' | 'restored';

const SOURCE_MAP: Record<SourceKey, { bg: string; fg: string; label: string }> = {
  portal_form:       { bg: '#dbeafe', fg: '#1e40af', label: 'Portal Form' },
  portal_upload:     { bg: '#ede9fe', fg: '#5b21b6', label: 'Portal Upload' },
  email_extraction:  { bg: '#fef3c7', fg: '#92400e', label: 'Email Extraction' },
  admin_edit:        { bg: '#d1fae5', fg: '#065f46', label: 'Admin Edit' },
  restored:          { bg: '#f3f4f6', fg: '#4b5563', label: 'Restored' },
};

interface SourcePillProps {
  source: SourceKey;
}

export const SourcePill: React.FC<SourcePillProps> = ({ source }) => {
  const s = SOURCE_MAP[source];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 10px',
        borderRadius: 9999,
        backgroundColor: s.bg,
        color: s.fg,
        fontWeight: 600,
        fontSize: 11,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {s.label}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  ProgressBar                                                        */
/* ------------------------------------------------------------------ */

interface ProgressBarProps {
  pct: number;
  w?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ pct, w = 120 }) => {
  const fillColor = pct >= 100 ? '#16a34a' : '#3b82f6';
  return (
    <div
      style={{
        width: w,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#e5e7eb',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${Math.min(pct, 100)}%`,
          height: '100%',
          borderRadius: 3,
          backgroundColor: fillColor,
          transition: 'width .3s ease',
        }}
      />
    </div>
  );
};
