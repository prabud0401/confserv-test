import type { BookingMirrorFullRow } from '@/types/bookingMirror';
import type { BookingJobEnriched } from '@/types/bookingJob';

export type OwnerGroupKey = string;

export type OwnerGroupRow = {
  kind: 'group';
  key: OwnerGroupKey;
  label: string;
  count: number;
  collapsed: boolean;
};

export type BookingDataRow = {
  kind: 'booking';
  row: BookingMirrorFullRow;
  globalBookingIndex: number;
};

export type CsBookingsDisplayRow = OwnerGroupRow | BookingDataRow;

const UNASSIGNED_LABEL = 'Unassigned';

export function getOwnerGroupLabel(
  row: BookingMirrorFullRow,
  jobByMirrorId: Map<number, BookingJobEnriched>,
): string {
  const job = jobByMirrorId.get(row.id);
  const assigned =
    job?.assigned_display_name?.trim() ||
    (job?.assigned_external_user_id != null ? `User #${job.assigned_external_user_id}` : '');
  if (assigned) return assigned;
  const owner = (row.owning_user_name ?? '').trim();
  return owner || UNASSIGNED_LABEL;
}

export function getOwnerGroupKey(label: string): OwnerGroupKey {
  return label.trim().toLowerCase() || '__unassigned__';
}

function compareArrivalAsc(a: BookingMirrorFullRow, b: BookingMirrorFullRow): number {
  const da = a.arrival_date ?? '';
  const db = b.arrival_date ?? '';
  if (!da && !db) return 0;
  if (!da) return 1;
  if (!db) return -1;
  return da.localeCompare(db);
}

export function groupBookingsByOwner(
  rows: BookingMirrorFullRow[],
  jobByMirrorId: Map<number, BookingJobEnriched>,
): Map<OwnerGroupKey, { label: string; rows: BookingMirrorFullRow[] }> {
  const map = new Map<OwnerGroupKey, { label: string; rows: BookingMirrorFullRow[] }>();
  for (const row of rows) {
    const label = getOwnerGroupLabel(row, jobByMirrorId);
    const key = getOwnerGroupKey(label);
    let g = map.get(key);
    if (!g) {
      g = { label, rows: [] };
      map.set(key, g);
    }
    g.rows.push(row);
  }
  for (const g of map.values()) {
    g.rows.sort(compareArrivalAsc);
  }
  return map;
}

export function sortOwnerGroupKeys(keys: OwnerGroupKey[], labels: Map<OwnerGroupKey, string>): OwnerGroupKey[] {
  return [...keys].sort((a, b) => {
    const la = labels.get(a) ?? a;
    const lb = labels.get(b) ?? b;
    const aUn = la === UNASSIGNED_LABEL;
    const bUn = lb === UNASSIGNED_LABEL;
    if (aUn && !bUn) return 1;
    if (!aUn && bUn) return -1;
    return la.localeCompare(lb);
  });
}

/** Build table body rows for current page (paginate bookings first, then inject group headers). */
export function buildPageDisplayRows(
  sortedBookings: BookingMirrorFullRow[],
  jobByMirrorId: Map<number, BookingJobEnriched>,
  groupByOwner: boolean,
  collapsedKeys: Set<OwnerGroupKey>,
  page: number,
  perPage: number,
): {
  pageRows: CsBookingsDisplayRow[];
  totalBookings: number;
  totalPages: number;
  safePage: number;
} {
  const totalBookings = sortedBookings.length;
  const totalPages = Math.max(1, Math.ceil(totalBookings / perPage));
  const safePage = Math.min(page, totalPages - 1);
  const start = safePage * perPage;
  const pageBookings = sortedBookings.slice(start, start + perPage);

  if (!groupByOwner) {
    return {
      pageRows: pageBookings.map((row, i) => ({
        kind: 'booking' as const,
        row,
        globalBookingIndex: start + i,
      })),
      totalBookings,
      totalPages,
      safePage,
    };
  }

  const fullGroups = groupBookingsByOwner(sortedBookings, jobByMirrorId);
  const labels = new Map<OwnerGroupKey, string>();
  for (const [k, g] of fullGroups) labels.set(k, g.label);
  const keys = sortOwnerGroupKeys([...fullGroups.keys()], labels);
  const pageIds = new Set(pageBookings.map((r) => r.id));
  const out: CsBookingsDisplayRow[] = [];
  let globalIdx = start;

  for (const key of keys) {
    const g = fullGroups.get(key)!;
    const onPage = g.rows.filter((r) => pageIds.has(r.id));
    if (onPage.length === 0) continue;
    const collapsed = collapsedKeys.has(key);
    out.push({
      kind: 'group',
      key,
      label: g.label,
      count: g.rows.length,
      collapsed,
    });
    if (!collapsed) {
      for (const row of onPage) {
        out.push({ kind: 'booking', row, globalBookingIndex: globalIdx });
        globalIdx += 1;
      }
    } else {
      globalIdx += onPage.length;
    }
  }

  return { pageRows: out, totalBookings, totalPages, safePage };
}

export const OWNER_COLLAPSED_STORAGE_KEY = 'confserv_cs_bookings_owner_collapsed_v1';

export function loadCollapsedOwnerGroups(): Set<OwnerGroupKey> {
  try {
    const raw = sessionStorage.getItem(OWNER_COLLAPSED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    return new Set(Array.isArray(parsed) ? parsed.filter((k) => typeof k === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveCollapsedOwnerGroups(keys: Set<OwnerGroupKey>): void {
  sessionStorage.setItem(OWNER_COLLAPSED_STORAGE_KEY, JSON.stringify([...keys]));
}

/** All owner group keys for current row set (collapse-all). */
export function allOwnerGroupKeys(
  rows: BookingMirrorFullRow[],
  jobByMirrorId: Map<number, BookingJobEnriched>,
): OwnerGroupKey[] {
  const groups = groupBookingsByOwner(rows, jobByMirrorId);
  const labels = new Map<OwnerGroupKey, string>();
  for (const [k, g] of groups) labels.set(k, g.label);
  return sortOwnerGroupKeys([...groups.keys()], labels);
}

export const CS_BOOKINGS_SORT_STORAGE_KEY = 'confserv_cs_bookings_sort_v1';

export const BOOKINGS_SORT_OPTIONS: { key: string; label: string }[] = [
  { key: 'arrival_date', label: 'Arrival' },
  { key: 'departure_date', label: 'Departure' },
  { key: 'booking_name', label: 'Booking' },
  { key: 'account_name', label: 'Account' },
  { key: 'owning_user_name', label: 'Owner' },
  { key: 'custom_booking_status_name', label: 'Status' },
  { key: 'portal_initiated', label: 'Initiated' },
  { key: 'forecast_revenue_total', label: 'Revenue' },
  { key: 'event_count', label: 'Events' },
];
