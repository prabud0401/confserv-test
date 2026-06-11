import type { BookingJobStatus } from '@/types/bookingJob';

/** Workflow stepper stages shown after initiation. */
export const WORKFLOW_STEP_LABELS = [
  'Pending',
  'In Review',
  'Approved',
  'Signing',
  'Delphi',
] as const;

/** Map confserv_booking_job.status → stepper index (0–4). */
export function workflowStepIndex(status: string | null | undefined): number {
  switch ((status || 'PENDING').toUpperCase() as BookingJobStatus) {
    case 'PENDING':
    case 'FAILED':
      return 0;
    case 'INITIATED':
    case 'REVISED':
    case 'URGENT':
      return 1;
    case 'ENGAGED':
      return 2;
    case 'CONFIRMED':
      return 3;
    default:
      return 0;
  }
}

/** Job statuses shown on the Inbox page by default. */
export const INBOX_DEFAULT_JOB_STATUSES = new Set<BookingJobStatus>([
  'INITIATED',
  'ENGAGED',
  'URGENT',
  'REVISED',
  'CONFIRMED',
]);

export const INBOX_JOB_STATUS_OPTIONS: { key: BookingJobStatus | 'ALL'; label: string }[] = [
  { key: 'ALL', label: 'All active' },
  { key: 'INITIATED', label: 'Initiated' },
  { key: 'ENGAGED', label: 'Engaged' },
  { key: 'URGENT', label: 'Urgent' },
  { key: 'REVISED', label: 'Revised' },
  { key: 'CONFIRMED', label: 'Confirmed' },
];

export function formatJobStatusLabel(status: string | null | undefined): string {
  const s = (status || 'PENDING').toUpperCase();
  return s.charAt(0) + s.slice(1).toLowerCase();
}
