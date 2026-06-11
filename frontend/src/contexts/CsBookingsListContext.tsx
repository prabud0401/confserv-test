import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const CS_BOOKINGS_COLUMN_ORDER_KEY = 'confserv_cs_bookings_column_order_v1';
export const CS_BOOKINGS_LOCKED_COLUMNS_KEY = 'confserv_cs_bookings_locked_columns_v1';

export function loadCsBookingsLockedColumns(): Set<string> {
  try {
    const raw = localStorage.getItem(CS_BOOKINGS_LOCKED_COLUMNS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    return new Set(
      Array.isArray(parsed) ? parsed.filter((k) => typeof k === 'string') : [],
    );
  } catch {
    return new Set();
  }
}

export function saveCsBookingsLockedColumns(keys: Iterable<string>): void {
  localStorage.setItem(CS_BOOKINGS_LOCKED_COLUMNS_KEY, JSON.stringify([...keys]));
}

export function loadCsBookingsColumnOrder(): string[] | null {
  try {
    const raw = localStorage.getItem(CS_BOOKINGS_COLUMN_ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((k) => typeof k === 'string') : null;
  } catch {
    return null;
  }
}

export function saveCsBookingsColumnOrder(keys: string[]): void {
  localStorage.setItem(CS_BOOKINGS_COLUMN_ORDER_KEY, JSON.stringify(keys));
}

export function clearCsBookingsColumnOrder(): void {
  localStorage.removeItem(CS_BOOKINGS_COLUMN_ORDER_KEY);
}

import type { AssigneeFilterOption } from '@/features/bookings/filters/CsBookingsAssigneeFilter';
import type {
  AssigneeFilterValue,
  ArrivalDateRange,
  BookingBucket,
  InitiatedFilter,
} from '@/features/bookings/filters/csBookingsFilterUtils';
import {
  loadBookingEventsViewMode,
  saveBookingEventsViewMode,
  type BookingEventsViewMode,
} from '@/lib/bookingEventsViewMode';

export type CsBookingsListFilters = {
  variant?: 'bookings' | 'inbox';
  bucket: BookingBucket;
  onBucketChange: (bucket: BookingBucket) => void;
  assigneeOptions: AssigneeFilterOption[];
  assignee: AssigneeFilterValue | null;
  onAssigneeChange: (value: AssigneeFilterValue | null) => void;
  arrivalRange: ArrivalDateRange;
  onArrivalRangeChange: (range: ArrivalDateRange) => void;
  initiatedFilter: InitiatedFilter;
  onInitiatedFilterChange: (value: InitiatedFilter) => void;
  inboxJobStatus: string | null;
  onInboxJobStatusChange: (status: string | null) => void;
  onArchivePastCheck?: () => void;
  archiveCheckBusy?: boolean;
  sortCol: string | null;
  sortDir: 'asc' | 'desc';
  onSortChange: (col: string | null, dir: 'asc' | 'desc') => void;
  groupByOwner: boolean;
  onGroupByOwnerChange: (on: boolean) => void;
  onExpandAllGroups: () => void;
  onCollapseAllGroups: () => void;
  columnFilterCount: number;
  onClearColumnFilters: () => void;
  onClearAllFilters: () => void;
};

export type CsBookingDetailHeader = {
  bookingName: string;
  /** Mirror booking status (Prospect / Tentative / Definite). */
  bookingStatus: string | null;
  /** confserv_booking_job.status */
  jobStatus: string | null;
  /** Event name (only set on event detail page). */
  eventName?: string | null;
  /** Path back to booking events page. */
  bookingEventsPath?: string;
};

type CsBookingsListContextValue = {
  isListPage: boolean;
  search: string;
  setSearch: (q: string) => void;
  rowCount: number;
  setRowCount: (n: number) => void;
  detailHeader: CsBookingDetailHeader | null;
  setDetailHeader: (h: CsBookingDetailHeader | null) => void;
  listFilters: CsBookingsListFilters | null;
  setListFilters: (f: CsBookingsListFilters | null) => void;
  bookingEventsViewMode: BookingEventsViewMode;
  setBookingEventsViewMode: (mode: BookingEventsViewMode) => void;
};

const CsBookingsListContext = createContext<CsBookingsListContextValue | null>(null);

export function CsBookingsListProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const isListPage =
    (pathname.endsWith('/bookings') && !pathname.includes('/bookings/')) ||
    pathname.endsWith('/inbox');
  const [search, setSearch] = useState('');
  const [rowCount, setRowCount] = useState(0);
  const [detailHeader, setDetailHeader] = useState<CsBookingDetailHeader | null>(null);
  const [listFilters, setListFilters] = useState<CsBookingsListFilters | null>(null);
  const [bookingEventsViewMode, setBookingEventsViewModeState] = useState<BookingEventsViewMode>(
    () => loadBookingEventsViewMode(),
  );

  const setBookingEventsViewMode = React.useCallback((mode: BookingEventsViewMode) => {
    setBookingEventsViewModeState(mode);
    saveBookingEventsViewMode(mode);
  }, []);

  useEffect(() => {
    const isEventsDetail = /\/bookings\/events\/\d+/.test(pathname);
    if (!isEventsDetail) setDetailHeader(null);
  }, [pathname]);

  useEffect(() => {
    if (!/\/bookings\/events\/\d+/.test(pathname)) return;
    setBookingEventsViewModeState(loadBookingEventsViewMode());
  }, [pathname]);

  const value = useMemo(
    () => ({
      isListPage,
      search,
      setSearch,
      rowCount,
      setRowCount,
      detailHeader,
      setDetailHeader,
      listFilters,
      setListFilters,
      bookingEventsViewMode,
      setBookingEventsViewMode,
    }),
    [isListPage, search, rowCount, detailHeader, listFilters, bookingEventsViewMode, setBookingEventsViewMode],
  );

  return (
    <CsBookingsListContext.Provider value={value}>{children}</CsBookingsListContext.Provider>
  );
}

export function useCsBookingsList(): CsBookingsListContextValue {
  const ctx = useContext(CsBookingsListContext);
  if (!ctx) {
    return {
      isListPage: false,
      search: '',
      setSearch: () => {},
      rowCount: 0,
      setRowCount: () => {},
      detailHeader: null,
      setDetailHeader: () => {},
      listFilters: null,
      setListFilters: () => {},
      bookingEventsViewMode: 'event-list',
      setBookingEventsViewMode: () => {},
    };
  }
  return ctx;
}
