import React from 'react';
import type { BookingJobStatus } from '@/types/bookingJob';

const STYLES: Record<BookingJobStatus, { bg: string; fg: string }> = {
  PENDING: { bg: 'rgba(148,163,184,0.25)', fg: 'var(--admin-muted)' },
  INITIATED: { bg: 'rgba(59,130,246,0.2)', fg: '#3b82f6' },
  REVISED: { bg: 'rgba(124,58,237,0.2)', fg: '#7c3aed' },
  CONFIRMED: { bg: 'rgba(5,150,105,0.2)', fg: '#047857' },
  ENGAGED: { bg: 'rgba(34,197,94,0.2)', fg: '#22c55e' },
  URGENT: { bg: 'rgba(249,115,22,0.22)', fg: '#ea580c' },
  FAILED: { bg: 'rgba(239,68,68,0.2)', fg: '#ef4444' },
};

type Props = { status: BookingJobStatus | string; className?: string };

const BookingJobStatusBadge: React.FC<Props> = ({ status, className = '' }) => {
  const s = (status || 'PENDING').toUpperCase() as BookingJobStatus;
  const pal = STYLES[s] ?? STYLES.PENDING;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${className}`}
      style={{ background: pal.bg, color: pal.fg }}
    >
      {s}
    </span>
  );
};

export default BookingJobStatusBadge;
