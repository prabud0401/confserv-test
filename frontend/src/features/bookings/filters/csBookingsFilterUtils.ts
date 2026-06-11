import type { BookingMirrorFullRow } from '@/types/bookingMirror';
import type { BookingJobEnriched } from '@/types/bookingJob';
import type { AssignableUser } from '@/types';
import { ymdLocal } from '@/lib/dateFormat';
import type { BookingStageKey } from './csBookingsFilterConstants';
import {
  ARCHIVE_EXTRACTION_STATUSES,
  type BookingBucket,
} from './csBookingsFilterConstants';

export type { BookingBucket } from './csBookingsFilterConstants';

/** Filter token: `ext:123` = assigned user id; `owner:Name` = Delphi owner name fallback. */
export type AssigneeFilterValue = string;

export const ASSIGNEE_FILTER_ME = '__me__';
export const ASSIGNEE_FILTER_UNASSIGNED = '__unassigned__';

/** Map Delphi display status to filter slug. */
export function bookingStageSlug(statusName: string | null | undefined): BookingStageKey | null {
  if (!statusName?.trim()) return null;
  const n = statusName.trim().toLowerCase();
  if (n.includes('prospect')) return 'prospect';
  if (n.includes('tentative')) return 'tentative';
  if (n.includes('definite')) return 'definite';
  if (n.includes('lost')) return 'lost';
  if (n.includes('turn down') || n.includes('turn_down') || n.includes('turndown')) return 'turn_down';
  if (n.includes('turn') && (n.includes('down') || n.includes('decline'))) return 'turn_down';
  return null;
}

/** Active list tabs only show Prospect and Definite stages. */
export function isBookingActiveStage(slug: BookingStageKey | null): slug is 'prospect' | 'definite' {
  return slug === 'prospect' || slug === 'definite';
}

/** Normalize API date strings to YYYY-MM-DD for stable local comparisons. */
export function bookingDateYmd(iso: string | null | undefined): string | null {
  if (!iso?.trim()) return null;
  const ymd = iso.trim().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(ymd) ? ymd : null;
}

/** Stay is in the past when departure (or arrival if no departure) is before today. */
export function isBookingStayPast(
  arrivalDate: string | null | undefined,
  departureDate: string | null | undefined,
  todayYmd: string = ymdLocal(new Date()),
): boolean {
  const departure = bookingDateYmd(departureDate);
  if (departure) return departure < todayYmd;
  const arrival = bookingDateYmd(arrivalDate);
  if (arrival) return arrival < todayYmd;
  return false;
}

export function isBookingArchived(
  row: BookingMirrorFullRow,
  extractionStatusByBookingId: Map<number, string>,
): boolean {
  const extStatus = extractionStatusByBookingId.get(row.id)?.toUpperCase();
  if (extStatus && ARCHIVE_EXTRACTION_STATUSES.has(extStatus)) return true;
  if (isBookingStayPast(row.arrival_date, row.departure_date)) return true;
  const slug = bookingStageSlug(row.custom_booking_status_name);
  return !isBookingActiveStage(slug);
}

/** Bookings that belong in Archive (past dates, terminal extraction, or non active stage). */
export function filterRowsArchived(
  rows: BookingMirrorFullRow[],
  extractionStatusByBookingId: Map<number, string>,
): BookingMirrorFullRow[] {
  return rows.filter((row) => isBookingArchived(row, extractionStatusByBookingId));
}

/** @deprecated Use filterRowsArchived */
export function filterRowsArchivedByPastDates(
  rows: BookingMirrorFullRow[],
  extractionStatusByBookingId: Map<number, string>,
): BookingMirrorFullRow[] {
  return filterRowsArchived(rows, extractionStatusByBookingId);
}

export function filterRowsByBucket(
  rows: BookingMirrorFullRow[],
  bucket: BookingBucket,
  extractionStatusByBookingId: Map<number, string>,
): BookingMirrorFullRow[] {
  return rows.filter((row) => {
    const archived = isBookingArchived(row, extractionStatusByBookingId);
    if (bucket === 'archive') return archived;
    if (archived) return false;
    const slug = bookingStageSlug(row.custom_booking_status_name);
    if (bucket === 'prospect') return slug === 'prospect';
    return slug === 'definite';
  });
}

export function filterRowsByStages(
  rows: BookingMirrorFullRow[],
  stageOn: Record<string, boolean>,
): BookingMirrorFullRow[] {
  const active = Object.entries(stageOn)
    .filter(([, on]) => on)
    .map(([k]) => k);
  if (active.length === 0) return rows;
  return rows.filter((row) => {
    const slug = bookingStageSlug(row.custom_booking_status_name);
    if (!slug) return true;
    return active.includes(slug);
  });
}

export function filterRowsByAssignee(
  rows: BookingMirrorFullRow[],
  assignee: AssigneeFilterValue | null,
  jobByMirrorId: Map<number, BookingJobEnriched>,
  meExternalUserId?: number | null,
): BookingMirrorFullRow[] {
  if (!assignee) return rows;
  if (assignee === ASSIGNEE_FILTER_ME) {
    if (meExternalUserId == null) return [];
    return rows.filter(
      (row) => jobByMirrorId.get(row.id)?.assigned_external_user_id === meExternalUserId,
    );
  }
  if (assignee === ASSIGNEE_FILTER_UNASSIGNED) {
    return rows.filter((row) => {
      const job = jobByMirrorId.get(row.id);
      return job == null || job.assigned_external_user_id == null;
    });
  }
  if (assignee.startsWith('ext:')) {
    const id = Number(assignee.slice(4));
    if (!Number.isFinite(id)) return rows;
    return rows.filter((row) => jobByMirrorId.get(row.id)?.assigned_external_user_id === id);
  }
  if (assignee.startsWith('owner:')) {
    const want = assignee.slice(6).trim().toLowerCase();
    return rows.filter((row) => (row.owning_user_name ?? '').trim().toLowerCase() === want);
  }
  return rows;
}

export function resolveMeExternalUserId(
  assignableUsers: AssignableUser[],
  profileEmail: string | null | undefined,
  profileDisplayName: string | null | undefined,
): number | null {
  const email = (profileEmail ?? '').trim().toLowerCase();
  if (email) {
    const byEmail = assignableUsers.find((u) => (u.email ?? '').trim().toLowerCase() === email);
    if (byEmail) return byEmail.external_user_id;
  }
  const name = (profileDisplayName ?? '').trim().toLowerCase();
  if (name) {
    const byName = assignableUsers.find((u) => u.display_name.trim().toLowerCase() === name);
    if (byName) return byName.external_user_id;
  }
  return null;
}

export function buildAssigneeFilterOptions(
  assignableUsers: AssignableUser[],
  rows: BookingMirrorFullRow[],
): { value: AssigneeFilterValue; label: string }[] {
  const options: { value: AssigneeFilterValue; label: string }[] = [
    { value: ASSIGNEE_FILTER_ME, label: 'Me' },
    { value: ASSIGNEE_FILTER_UNASSIGNED, label: 'Unassigned' },
  ];
  for (const u of assignableUsers) {
    options.push({
      value: `ext:${u.external_user_id}`,
      label: u.display_name + (u.approval_status === 'pending' ? ' (pending)' : ''),
    });
  }
  const seenOwners = new Set<string>();
  for (const r of rows) {
    const n = (r.owning_user_name ?? '').trim();
    if (!n || seenOwners.has(n)) continue;
    const hasExt = assignableUsers.some(
      (u) => u.display_name.toLowerCase() === n.toLowerCase(),
    );
    if (!hasExt) {
      seenOwners.add(n);
      options.push({ value: `owner:${n}`, label: `${n} (Delphi owner)` });
    }
  }
  const staticOpts = options.slice(0, 2);
  const rest = options.slice(2).sort((a, b) => a.label.localeCompare(b.label));
  return [...staticOpts, ...rest];
}

export type ArrivalDateRange = {
  start: string | null;
  end: string | null;
};

/** Default arrival filter: Today+ (all future arrivals from today). */
export function defaultArrivalRange(): ArrivalDateRange {
  return { start: ymdLocal(new Date()), end: null };
}

export type InitiatedFilter = 'all' | 'not_initiated' | 'initiated';

/** True when customer portal email has been sent (job past PENDING/FAILED). */
export function isBookingInitiated(job: BookingJobEnriched | undefined): boolean {
  if (!job) return false;
  const s = (job.status || 'PENDING').toUpperCase();
  return s !== 'PENDING' && s !== 'FAILED';
}

export function filterRowsByInitiated(
  rows: BookingMirrorFullRow[],
  filter: InitiatedFilter,
  jobByMirrorId: Map<number, BookingJobEnriched>,
): BookingMirrorFullRow[] {
  if (filter === 'all') return rows;
  return rows.filter((row) => {
    const initiated = isBookingInitiated(jobByMirrorId.get(row.id));
    return filter === 'initiated' ? initiated : !initiated;
  });
}

export function filterRowsByArrivalRange(
  rows: BookingMirrorFullRow[],
  range: ArrivalDateRange,
): BookingMirrorFullRow[] {
  const { start, end } = range;
  if (!start && !end) return rows;
  return rows.filter((row) => {
    const d = row.arrival_date;
    if (!d) return false;
    if (start && d < start) return false;
    if (end && d > end) return false;
    return true;
  });
}

export function filterOutDeferredBookings(
  rows: BookingMirrorFullRow[],
  deferredIds: Set<number>,
): BookingMirrorFullRow[] {
  if (deferredIds.size === 0) return rows;
  return rows.filter((row) => !deferredIds.has(row.id));
}

export function filterRowsForInbox(
  rows: BookingMirrorFullRow[],
  jobByMirrorId: Map<number, BookingJobEnriched>,
  jobStatusFilter: string | null,
  activeStatuses: Set<string>,
): BookingMirrorFullRow[] {
  return rows.filter((row) => {
    const job = jobByMirrorId.get(row.id);
    if (!job) return false;
    const status = (job.status || '').toUpperCase();
    if (jobStatusFilter) return status === jobStatusFilter.toUpperCase();
    return activeStatuses.has(status);
  });
}
