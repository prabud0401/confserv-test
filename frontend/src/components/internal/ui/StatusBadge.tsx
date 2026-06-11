import React from 'react';

function normalizeStatus(raw: string | null | undefined): string {
  if (!raw) return '';
  const s = raw.trim();
  const lower = s.toLowerCase();
  if (lower.startsWith('prospect')) return 'Prospect';
  if (lower.startsWith('tentative')) return 'Tentative';
  if (lower.startsWith('definite')) return 'Definite';
  if (lower.startsWith('lost')) return 'Lost';
  if (lower.includes('turn') && (lower.includes('down') || lower.includes('decline')))
    return 'TurnedDown';
  return s;
}

const presets: Record<string, { bg: string; fg: string }> = {
  Prospect: { bg: '#dbeafe', fg: '#1e40af' },
  Tentative: { bg: '#fef9c3', fg: '#854d0e' },
  Definite: { bg: '#dcfce7', fg: '#166534' },
  Lost: { bg: '#fee2e2', fg: '#991b1b' },
  TurnedDown: { bg: '#fee2e2', fg: '#991b1b' },
};

const fallback = { bg: '#f3f4f6', fg: '#4b5563' };

const badgeStyle: React.CSSProperties = {
  display: 'inline-block',
  font: '600 10px/1 var(--font-sans)',
  padding: '2px 8px',
  borderRadius: 9999,
  verticalAlign: 'middle',
};

export const StatusBadge: React.FC<{ status: string | null | undefined }> = ({ status }) => {
  if (!status) {
    return (
      <span style={{ ...badgeStyle, background: fallback.bg, color: fallback.fg }}>
        —
      </span>
    );
  }
  const norm = normalizeStatus(status);
  const { bg, fg } = presets[norm] ?? fallback;
  return (
    <span style={{ ...badgeStyle, background: bg, color: fg }}>
      {status.trim()}
    </span>
  );
};

export const CountPill: React.FC<{ count: number }> = ({ count }) => (
  <span
    style={{
      display: 'inline-block',
      textAlign: 'center',
      borderRadius: 9999,
      font: '700 10px/1 var(--font-sans)',
      minWidth: 20,
      padding: '2px 6px',
      verticalAlign: 'middle',
      background: count > 0 ? '#e0f2fe' : 'var(--admin-bg)',
      color: count > 0 ? '#0369a1' : 'var(--admin-dim)',
    }}
  >
    {count}
  </span>
);

const STAGES = ['Prospect', 'Tentative', 'Definite', 'INITIATED', 'REVISED', 'CONFIRMED'] as const;

const stageColors: Record<string, string> = {
  Prospect: '#2563eb',
  Tentative: '#d97706',
  Definite: '#059669',
  INITIATED: '#3b82f6',
  REVISED: '#7c3aed',
  CONFIRMED: '#047857',
};

const JOB_STAGE_KEYS = new Set(['INITIATED', 'REVISED', 'CONFIRMED']);

function normalizeJobStage(raw: string | null | undefined): (typeof STAGES)[number] | '' {
  const u = (raw || '').trim().toUpperCase();
  if (u === 'INITIATED') return 'INITIATED';
  if (u === 'REVISED' || u.includes('REVIS')) return 'REVISED';
  if (u === 'CONFIRMED' || u.includes('CONFIRM')) return 'CONFIRMED';
  return '';
}

function activeStageIndex(
  bookingStatus: string | null | undefined,
  jobStatus: string | null | undefined,
): number {
  const jobStage = normalizeJobStage(jobStatus);
  if (jobStage && JOB_STAGE_KEYS.has(jobStage)) {
    return STAGES.indexOf(jobStage);
  }
  const bookingNorm = normalizeStatus(bookingStatus);
  const bookingIdx = STAGES.findIndex((st) => st === bookingNorm);
  if (bookingIdx >= 0) return bookingIdx;
  return 0;
}

export const BookingStageBar: React.FC<{
  /** Mirror booking status (Prospect / Tentative / Definite). */
  bookingStatus?: string | null | undefined;
  /** confserv_booking_job.status (INITIATED / REVISED / CONFIRMED). */
  jobStatus?: string | null | undefined;
  /** @deprecated Use bookingStatus */
  status?: string | null | undefined;
  compact?: boolean;
}> = ({ bookingStatus, jobStatus, status, compact = false }) => {
  const activeIdx = activeStageIndex(bookingStatus ?? status, jobStatus);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'stretch',
        height: compact ? 24 : 28,
        maxWidth: compact ? 480 : undefined,
        width: compact ? '100%' : undefined,
        borderRadius: compact ? 4 : 6,
        overflow: 'hidden',
        border: '1px solid var(--admin-border)',
      }}
    >
      {STAGES.map((stage, i) => {
        const isActive = i === activeIdx;
        const isPast = activeIdx >= 0 && i < activeIdx;
        const color = stageColors[stage] ?? '#6b7280';

        let bg: string;
        let fg: string;
        let opacity: number;

        if (isActive) {
          bg = color;
          fg = '#ffffff';
          opacity = 1;
        } else if (isPast) {
          bg = color;
          fg = '#ffffff';
          opacity = 0.35;
        } else {
          bg = 'var(--admin-bg)';
          fg = 'var(--admin-dim)';
          opacity = 1;
        }

        return (
          <div
            key={stage}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: bg,
              color: fg,
              opacity,
              font: compact ? '600 9px/1.1 var(--font-sans)' : '600 10px/1 var(--font-sans)',
              letterSpacing: '.02em',
              borderRight: i < STAGES.length - 1 ? '1px solid var(--admin-border)' : 'none',
              position: 'relative',
            }}
          >
            {stage}
          </div>
        );
      })}
    </div>
  );
};
