import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronRight, ChevronUp, Columns3, GripVertical, Pin } from 'lucide-react';
import { useSelector } from 'react-redux';
import {
  useListMirrorBookingsFullQuery,
  useListBookingJobsQueueQuery,
  useListExtractionJobsByBookingQuery,
} from '@/services/bookingEventsApi';
import type { BookingJobEnriched } from '@/types/bookingJob';
import type { BookingMirrorFullRow } from '@/types/bookingMirror';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import {
  clearCsBookingsColumnOrder,
  loadCsBookingsColumnOrder,
  loadCsBookingsLockedColumns,
  saveCsBookingsColumnOrder,
  saveCsBookingsLockedColumns,
  useCsBookingsList,
} from '@/contexts/CsBookingsListContext';
import { withoutPropertyTableColumns, placePropertyColumnAfterBooking } from '@/lib/propertyColumnVisibility';
import { getAdminBookingColumnDefs } from '@/features/bookings/bookingMirrorColumns';
import { useTableView } from '@/features/tableViews/useTableView';
import type { Column } from '@/components/internal/ui';
import BookingJobActionCell from '@/features/bookings/BookingJobActionCell';
import BookingOwnerAssignCell from '@/features/bookings/BookingOwnerAssignCell';
import { ColumnHeaderFilter } from '@/components/internal/ui/ColumnHeaderFilter';
import {
  applyColumnFilters,
  buildColumnUniqueValues,
  isColumnFilterActive,
  reorderColumnKeysRespectingLocks,
  type ColumnFiltersState,
} from '@/components/internal/ui/columnTableUtils';
import { cs, CS_ACTION_COL_WIDTH, CS_COLUMN_MIN_WIDTH } from './csBookingsTableStyles';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import BookingTableColumnsDrawer from '@/features/bookings/BookingTableColumnsDrawer';
import { DEFAULT_BOOKING_BUCKET } from '@/features/bookings/filters/csBookingsFilterConstants';
import {
  buildAssigneeFilterOptions,
  defaultArrivalRange,
  filterOutDeferredBookings,
  filterRowsArchived,
  filterRowsByArrivalRange,
  filterRowsByAssignee,
  filterRowsByBucket,
  filterRowsByInitiated,
  filterRowsForInbox,
  isBookingInitiated,
  resolveMeExternalUserId,
  type AssigneeFilterValue,
  type ArrivalDateRange,
  type BookingBucket,
  type InitiatedFilter,
} from '@/features/bookings/filters/csBookingsFilterUtils';
import {
  allOwnerGroupKeys,
  buildPageDisplayRows,
  loadCollapsedOwnerGroups,
  saveCollapsedOwnerGroups,
  type OwnerGroupKey,
} from '@/features/bookings/csBookingsOwnerGroups';
import { profileDisplayName } from '@/lib/profileDisplay';
import type { RootState } from '@/store';
import { getDeferredBookingIds } from '@/lib/deferredBookings';
import { notifySuccess } from '@/lib/notify';
import {
  formatJobStatusLabel,
  INBOX_DEFAULT_JOB_STATUSES,
} from '@/lib/bookingJobWorkflow';
import { useGetAssignableUsersQuery } from '@/services/api';

export type CsBookingsTableVariant = 'bookings' | 'inbox';

/** Stable fallbacks while RTK Query has no data (avoid new [] each render → infinite loops). */
const EMPTY_MIRROR_ROWS: BookingMirrorFullRow[] = [];
const EMPTY_JOBS: BookingJobEnriched[] = [];
const EMPTY_ASSIGNABLE_USERS: Awaited<ReturnType<typeof useGetAssignableUsersQuery>>['data'] = [];

const ACTION_KEY = '_action';
const ROW_NUM_KEY = '_row_num';
const PAGE_OPTIONS = [25, 50, 100, 200];
const PINNED = new Set<string>([]);
const FIXED_START = new Set([ROW_NUM_KEY, ACTION_KEY]);

function columnAlign(col: Column<BookingMirrorFullRow>): 'left' | 'right' | 'center' {
  if (col.key === ROW_NUM_KEY || col.key === ACTION_KEY) return 'center';
  return (col.align as 'left' | 'right' | 'center') ?? 'left';
}

function getColumnWidthPx(col: Column<BookingMirrorFullRow>): number {
  if (col.key === ROW_NUM_KEY) return 32;
  if (col.key === ACTION_KEY) return CS_ACTION_COL_WIDTH;
  if (typeof col.width === 'number') return col.width;
  return CS_COLUMN_MIN_WIDTH[col.key] ?? 100;
}

type StickyLeftMeta = { left: number; zIndex: number };

/** Cumulative left offsets for pinned / fixed-start columns (horizontal scroll). */
function computeStickyLeftMap(
  columns: Column<BookingMirrorFullRow>[],
  lockedKeys: Set<string>,
): Map<string, StickyLeftMeta> {
  const map = new Map<string, StickyLeftMeta>();
  let left = 0;
  let zi = 2;
  for (const col of columns) {
    if (PINNED.has(col.key)) continue;
    if (FIXED_START.has(col.key) || lockedKeys.has(col.key)) {
      map.set(col.key, { left, zIndex: zi++ });
      left += getColumnWidthPx(col);
    }
  }
  return map;
}

function cellText(
  row: BookingMirrorFullRow,
  col: Column<BookingMirrorFullRow>,
  jobByMirrorId?: Map<number, BookingJobEnriched>,
): string {
  if (col.key === 'portal_initiated') {
    return isBookingInitiated(jobByMirrorId?.get(row.id)) ? 'Yes' : 'No';
  }
  const key = col.key as keyof BookingMirrorFullRow;
  const v = row[key];
  if (v == null || v === '') return '(Blank)';
  return String(v);
}

function renderCell(
  row: BookingMirrorFullRow,
  col: Column<BookingMirrorFullRow>,
  ctx: { rowIndex: number; page: number; perPage: number },
): React.ReactNode {
  if (col.render) return col.render(row, ctx);
  const v = (row as Record<string, unknown>)[col.key];
  return v == null || v === '' ? '—' : String(v);
}

function applyStoredColumnOrder(
  cols: Column<BookingMirrorFullRow>[],
  stored: string[] | null,
): Column<BookingMirrorFullRow>[] {
  if (!stored?.length) return cols;
  const byKey = new Map(cols.map((c) => [c.key, c]));
  const ordered = stored.filter((k) => byKey.has(k) && !PINNED.has(k) && !FIXED_START.has(k));
  for (const c of cols) {
    if (
      !PINNED.has(c.key) &&
      !FIXED_START.has(c.key) &&
      !ordered.includes(c.key)
    ) {
      ordered.push(c.key);
    }
  }
  const fixed = cols.filter((c) => FIXED_START.has(c.key));
  const middle = ordered.map((k) => byKey.get(k)!).filter(Boolean);
  const pinned = cols.filter((c) => PINNED.has(c.key));
  return [...fixed, ...middle, ...pinned];
}

type SortableThProps = {
  col: Column<BookingMirrorFullRow>;
  sortCol: string | null;
  sortDir: 'asc' | 'desc';
  onSort: (key: string) => void;
  canFilter: boolean;
  filterValues: string[];
  filterSelected: Set<string> | null;
  onFilterChange: (sel: Set<string> | null) => void;
  filterActive: boolean;
  canDrag: boolean;
  isLocked: boolean;
  canPin: boolean;
  onToggleLock: () => void;
  stickyLeft?: StickyLeftMeta;
  onOpenColumnsPanel?: () => void;
};

function CsSortableTh({
  col,
  sortCol,
  sortDir,
  onSort,
  canFilter,
  filterValues,
  filterSelected,
  onFilterChange,
  filterActive,
  canDrag,
  isLocked,
  canPin,
  onToggleLock,
  stickyLeft,
  onOpenColumnsPanel,
}: SortableThProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: col.key,
    disabled: !canDrag,
  });

  const pinBtn = (canPin || isLocked) && (
    <button
      type="button"
      aria-label={isLocked ? `Unpin ${col.label}` : `Pin ${col.label}`}
      title={isLocked ? 'Unpin column' : 'Pin column (fixed when scrolling)'}
      onClick={(e) => {
        e.stopPropagation();
        if (canPin) onToggleLock();
      }}
      style={{
        display: 'inline-flex',
        padding: 0,
        border: 'none',
        background: 'none',
        cursor: canPin ? 'pointer' : 'default',
        color: isLocked ? 'var(--accent-blue)' : 'var(--admin-dim)',
        flexShrink: 0,
      }}
    >
      <Pin size={10} fill={isLocked ? 'currentColor' : 'none'} />
    </button>
  );

  const isAction = col.key === ACTION_KEY;
  const isNum = col.key === ROW_NUM_KEY;
  const align = columnAlign(col);
  const minW = CS_COLUMN_MIN_WIDTH[col.key];

  return (
    <th
      ref={setNodeRef}
      className={[
        'cs-th-cell',
        canFilter ? 'cs-th-filterable' : '',
        filterActive ? 'cs-th-filter-active' : '',
        col.key === ACTION_KEY ? 'cs-bookings-action-col' : '',
        stickyLeft ? 'cs-bookings-sticky-left' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        ...cs.th,
        transform: isDragging ? CSS.Translate.toString(transform) : undefined,
        transition: isDragging ? transition : undefined,
        opacity: isDragging ? 0.9 : 1,
        ...(isNum
          ? { width: 32, padding: '0 4px', textAlign: 'center' }
          : isAction
            ? { width: CS_ACTION_COL_WIDTH, minWidth: CS_ACTION_COL_WIDTH, maxWidth: CS_ACTION_COL_WIDTH, padding: '0 2px', textAlign: 'center' }
            : { textAlign: align }),
        ...(minW && !isNum ? { minWidth: minW } : {}),
        ...(stickyLeft
          ? {
              position: 'sticky',
              left: stickyLeft.left,
              zIndex: 10 + stickyLeft.zIndex,
              width: getColumnWidthPx(col),
              minWidth: getColumnWidthPx(col),
            }
          : {}),
      }}
    >
      <div
        className="cs-th-inner"
        style={{
          justifyContent: isAction ? 'flex-end' : align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start',
          width: '100%',
        }}
      >
        <button
          type="button"
          onClick={() => onSort(col.key)}
          disabled={!col.sortable}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 3,
            padding: 0,
            border: 'none',
            background: 'none',
            cursor: col.sortable ? 'pointer' : 'default',
          }}
        >
          <span style={cs.thLabel}>{col.label}</span>
        </button>
        <span className="cs-th-icons">
          {col.sortable &&
            (sortCol === col.key ? (
              sortDir === 'asc' ? (
                <ChevronUp size={10} color="var(--admin-text)" />
              ) : (
                <ChevronDown size={10} color="var(--admin-text)" />
              )
            ) : (
              <ChevronDown size={10} color="var(--admin-border)" />
            ))}
          {pinBtn}
          {canDrag && (
            <button
              type="button"
              aria-label={`Drag ${col.label}`}
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'inline-flex',
                padding: 0,
                border: 'none',
                background: 'none',
                cursor: 'grab',
                color: 'var(--admin-dim)',
                flexShrink: 0,
              }}
            >
              <GripVertical size={11} />
            </button>
          )}
          {canFilter && (
            <span onClick={(e) => e.stopPropagation()}>
              <ColumnHeaderFilter
                label={col.label}
                values={filterValues}
                selected={filterSelected}
                onChange={onFilterChange}
              />
            </span>
          )}
          {isAction && onOpenColumnsPanel ? (
            <button
              type="button"
              aria-label="Configure columns"
              title="Configure columns"
              onClick={(e) => {
                e.stopPropagation();
                onOpenColumnsPanel();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 22,
                height: 22,
                padding: 0,
                flexShrink: 0,
                borderRadius: 5,
                border: '1px solid var(--admin-border)',
                background: 'var(--admin-bg)',
                cursor: 'pointer',
                color: 'var(--admin-muted)',
              }}
            >
              <Columns3 size={12} color="currentColor" />
            </button>
          ) : null}
        </span>
      </div>
    </th>
  );
}

type Props = {
  variant?: CsBookingsTableVariant;
};

const CsBookingsTable: React.FC<Props> = ({ variant = 'bookings' }) => {
  const navigate = useNavigate();
  const { basePath } = useStaffPrefix();
  const profile = useSelector((s: RootState) => s.user.profile);
  const { search, setRowCount, setListFilters } = useCsBookingsList();
  const [columnsDrawerOpen, setColumnsDrawerOpen] = useState(false);
  const tableView = useTableView<BookingMirrorFullRow>('admin.bookings');
  const {
    selectedPropertyNames,
    allowedPropertyNames,
    isPropertyScoped,
    hidePropertyColumnInList,
  } = useAdminPropertyFilter();

  const { data: rowsData, isFetching, isError, refetch } = useListMirrorBookingsFullQuery();
  const { data: jobsData } = useListBookingJobsQueueQuery();
  const { data: extractionSummaryData } = useListExtractionJobsByBookingQuery();
  const { data: assignableUsersData } = useGetAssignableUsersQuery();
  const rows = rowsData ?? EMPTY_MIRROR_ROWS;
  const jobs = jobsData ?? EMPTY_JOBS;
  const assignableUsers = assignableUsersData ?? EMPTY_ASSIGNABLE_USERS;
  const jobByMirrorId = useMemo(() => {
    const m = new Map<number, BookingJobEnriched>();
    for (const j of jobs) m.set(j.mirror_booking_id, j);
    return m;
  }, [jobs]);

  const extractionStatusByBookingId = useMemo(() => {
    const m = new Map<number, string>();
    for (const row of extractionSummaryData ?? []) {
      m.set(row.mirror_booking_id, row.status);
    }
    return m;
  }, [extractionSummaryData]);

  const [sortCol, setSortCol] = useState<string | null>('arrival_date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [groupByOwner, setGroupByOwner] = useState(variant === 'bookings');
  const [collapsedOwnerKeys, setCollapsedOwnerKeys] = useState<Set<OwnerGroupKey>>(() =>
    loadCollapsedOwnerGroups(),
  );

  const [storedOrder, setStoredOrder] = useState<string[] | null>(() =>
    loadCsBookingsColumnOrder(),
  );

  useEffect(() => {
    if (tableView.effectiveOrder.length > 0 && tableView.preference) {
      setStoredOrder(null);
    }
  }, [tableView.effectiveOrder, tableView.preference]);
  const [lockedKeys, setLockedKeys] = useState<Set<string>>(() => {
    const stored = loadCsBookingsLockedColumns();
    return new Set([ROW_NUM_KEY, ACTION_KEY, ...stored]);
  });

  const propertyColumnDef = useMemo(
    () => getAdminBookingColumnDefs().property_name as Column<BookingMirrorFullRow>,
    [],
  );

  const baseDataColumns = useMemo(() => {
    let cols = withoutPropertyTableColumns(tableView.columns, hidePropertyColumnInList).filter(
      (c) => c.key !== ACTION_KEY,
    );
    if (!hidePropertyColumnInList) {
      cols = placePropertyColumnAfterBooking(cols, propertyColumnDef);
    }
    return cols;
  }, [tableView.columns, hidePropertyColumnInList, propertyColumnDef]);

  const portalInitiatedCol: Column<BookingMirrorFullRow> = useMemo(
    () => ({
      key: 'portal_initiated',
      label: 'Initiated',
      sortable: true,
      width: 72,
      align: 'center',
      render: (row) => {
        const yes = isBookingInitiated(jobByMirrorId.get(row.id));
        return (
          <span
            style={{
              font: '500 11px/1 var(--font-sans)',
              color: yes ? 'var(--accent-blue)' : 'var(--admin-dim)',
            }}
          >
            {yes ? 'Yes' : 'No'}
          </span>
        );
      },
      sortValue: (row) => (isBookingInitiated(jobByMirrorId.get(row.id)) ? 1 : 0),
    }),
    [jobByMirrorId],
  );

  const dataColumns = useMemo(() => {
    let ordered = applyStoredColumnOrder(baseDataColumns, storedOrder);
    if (!hidePropertyColumnInList) {
      ordered = placePropertyColumnAfterBooking(ordered, propertyColumnDef);
    }
    const mapped = ordered.map((col) => {
      if (col.key === 'owning_user_name') {
        return {
          ...col,
          render: (row: BookingMirrorFullRow) => {
            const job = jobByMirrorId.get(row.id);
            const status = (job?.status || '').toUpperCase();
            const workflowActive = !job || status === 'PENDING' || status === 'FAILED';
            return (
              <BookingOwnerAssignCell
                job={job}
                mirrorBookingId={row.id}
                ownerName={row.owning_user_name}
                disabled={!workflowActive}
              />
            );
          },
        };
      }
      return col;
    });
    if (variant !== 'bookings') return mapped;
    let result = mapped;
    if (groupByOwner) {
      result = result.filter((c) => c.key !== 'owning_user_name');
    }
    const statusIdx = result.findIndex((c) => c.key === 'custom_booking_status_name');
    if (statusIdx < 0) return result;
    const withInitiated = [...result];
    if (!withInitiated.some((c) => c.key === 'portal_initiated')) {
      withInitiated.splice(statusIdx + 1, 0, portalInitiatedCol);
    }
    return withInitiated;
  }, [
    baseDataColumns,
    storedOrder,
    jobByMirrorId,
    hidePropertyColumnInList,
    propertyColumnDef,
    variant,
    portalInitiatedCol,
    groupByOwner,
  ]);

  const jobStatusCol: Column<BookingMirrorFullRow> = useMemo(
    () => ({
      key: 'job_status',
      label: 'Job',
      sortable: true,
      width: 88,
      render: (row) => {
        const job = jobByMirrorId.get(row.id);
        const label = formatJobStatusLabel(job?.status);
        return (
          <span style={{ font: '500 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
            {label}
          </span>
        );
      },
      sortValue: (row) => jobByMirrorId.get(row.id)?.status ?? '',
    }),
    [jobByMirrorId],
  );

  const actionCol: Column<BookingMirrorFullRow> = useMemo(
    () => ({
      key: ACTION_KEY,
      label: 'Action',
      sortable: false,
      filterable: false,
      reorderable: false,
      render: (row) => (
        <BookingJobActionCell
          job={jobByMirrorId.get(row.id)}
          mirrorBookingId={row.id}
          navigatePrefix={basePath}
          alwaysShowWorkflow
        />
      ),
    }),
    [jobByMirrorId, basePath],
  );

  const columns = useMemo((): Column<BookingMirrorFullRow>[] => {
    const rowNum = dataColumns.filter((c) => c.key === ROW_NUM_KEY);
    const rest = dataColumns.filter((c) => c.key !== ROW_NUM_KEY);
    const withJob = variant === 'inbox' ? [jobStatusCol, ...rest] : rest;
    const all = [...rowNum, actionCol, ...withJob];
    const fixed = all.filter((c) => FIXED_START.has(c.key));
    const locked = all.filter(
      (c) => !FIXED_START.has(c.key) && !PINNED.has(c.key) && lockedKeys.has(c.key),
    );
    const unlocked = all.filter(
      (c) => !FIXED_START.has(c.key) && !PINNED.has(c.key) && !lockedKeys.has(c.key),
    );
    const pinned = all.filter((c) => PINNED.has(c.key));
    return [...fixed, ...locked, ...unlocked, ...pinned];
  }, [dataColumns, actionCol, variant, jobStatusCol, lockedKeys]);

  const reorderableColumns = useMemo(
    () =>
      columns.filter(
        (c) => !PINNED.has(c.key) && !FIXED_START.has(c.key) && !lockedKeys.has(c.key),
      ),
    [columns, lockedKeys],
  );

  const stickyLeftByKey = useMemo(
    () => computeStickyLeftMap(columns, lockedKeys),
    [columns, lockedKeys],
  );

  const toggleColumnLock = useCallback((key: string) => {
    if (PINNED.has(key) || FIXED_START.has(key)) return;
    setLockedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      next.add(ROW_NUM_KEY);
      next.add(ACTION_KEY);
      saveCsBookingsLockedColumns(next);
      return next;
    });
  }, []);

  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(tableView.pageSize ?? 50);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>({});
  const [bucket, setBucket] = useState<BookingBucket>(DEFAULT_BOOKING_BUCKET);
  const [assigneeFilter, setAssigneeFilter] = useState<AssigneeFilterValue | null>(null);
  const [arrivalRange, setArrivalRange] = useState<ArrivalDateRange>(defaultArrivalRange);
  const [initiatedFilter, setInitiatedFilter] = useState<InitiatedFilter>('all');
  const [inboxJobStatus, setInboxJobStatus] = useState<string | null>(null);
  const [deferredTick, setDeferredTick] = useState(0);
  const deferredIds = useMemo(() => {
    void deferredTick;
    return getDeferredBookingIds();
  }, [deferredTick]);

  const propertyScopedRows = useMemo(() => {
    let list = rows;
    if (isPropertyScoped && allowedPropertyNames.length > 0) {
      const allowed = new Set(allowedPropertyNames);
      list = list.filter((r) => r.property_name && allowed.has(r.property_name));
    }
    if (selectedPropertyNames.length > 0) {
      const sel = new Set(selectedPropertyNames);
      list = list.filter((r) => r.property_name && sel.has(r.property_name));
    }
    return list;
  }, [rows, isPropertyScoped, allowedPropertyNames, selectedPropertyNames]);

  const meExternalUserId = useMemo(
    () =>
      resolveMeExternalUserId(
        assignableUsers,
        profile?.email,
        profile ? profileDisplayName(profile) : null,
      ),
    [assignableUsers, profile],
  );

  const assigneeOptions = useMemo(
    () => buildAssigneeFilterOptions(assignableUsers, propertyScopedRows),
    [assignableUsers, propertyScopedRows],
  );

  const scopedRows = useMemo(() => {
    let list = propertyScopedRows;
    if (variant === 'inbox') {
      list = filterRowsForInbox(list, jobByMirrorId, inboxJobStatus, INBOX_DEFAULT_JOB_STATUSES);
    } else {
      list = filterOutDeferredBookings(list, deferredIds);
      list = filterRowsByBucket(list, bucket, extractionStatusByBookingId);
      list = filterRowsByInitiated(list, initiatedFilter, jobByMirrorId);
    }
    list = filterRowsByArrivalRange(list, arrivalRange);
    list = filterRowsByAssignee(list, assigneeFilter, jobByMirrorId, meExternalUserId);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((row) =>
        dataColumns.some((col) => cellText(row, col, jobByMirrorId).toLowerCase().includes(q)),
      );
    }
    return list;
  }, [
    propertyScopedRows,
    variant,
    jobByMirrorId,
    inboxJobStatus,
    deferredIds,
    bucket,
    extractionStatusByBookingId,
    initiatedFilter,
    arrivalRange,
    assigneeFilter,
    meExternalUserId,
    search,
    dataColumns,
  ]);

  const onBucketChange = useCallback((next: BookingBucket) => {
    setBucket(next);
    setPage(0);
  }, []);

  const onAssigneeChange = useCallback((value: AssigneeFilterValue | null) => {
    setAssigneeFilter(value);
    setPage(0);
  }, []);

  useEffect(() => {
    const onDeferred = () => setDeferredTick((n) => n + 1);
    window.addEventListener('confserv-deferred-changed', onDeferred);
    return () => window.removeEventListener('confserv-deferred-changed', onDeferred);
  }, []);

  const onInboxJobStatusChange = useCallback((status: string | null) => {
    setInboxJobStatus(status);
    setPage(0);
  }, []);

  const onArrivalRangeChange = useCallback((range: ArrivalDateRange) => {
    setArrivalRange(range);
    setPage(0);
  }, []);

  const onInitiatedFilterChange = useCallback((value: InitiatedFilter) => {
    setInitiatedFilter(value);
    setPage(0);
  }, []);

  const onArchivePastCheck = useCallback(() => {
    const archived = filterRowsArchived(propertyScopedRows, extractionStatusByBookingId);
    if (archived.length === 0) {
      notifySuccess('No bookings to move to Archive.');
      return;
    }
    setBucket('archive');
    setArrivalRange({ start: null, end: null });
    setPage(0);
    notifySuccess(
      `${archived.length} booking${archived.length === 1 ? '' : 's'} moved to Archive.`,
    );
  }, [propertyScopedRows, extractionStatusByBookingId]);

  const filteredRows = useMemo(
    () =>
      applyColumnFilters(scopedRows, dataColumns, columnFilters, (row, col) =>
        cellText(row, col, jobByMirrorId),
      ),
    [scopedRows, dataColumns, columnFilters, jobByMirrorId],
  );

  useEffect(() => {
    setRowCount(filteredRows.length);
  }, [filteredRows.length, setRowCount]);

  useEffect(() => {
    setPage(0);
  }, [search, bucket, assigneeFilter, selectedPropertyNames, arrivalRange, initiatedFilter, inboxJobStatus, variant]);

  const sortedRows = useMemo(() => {
    if (!sortCol) return filteredRows;
    const col = columns.find((c) => c.key === sortCol);
    if (!col?.sortable) return filteredRows;
    const getVal =
      col.sortValue ??
      ((r: BookingMirrorFullRow) => {
        const v = (r as Record<string, unknown>)[col.key];
        if (v == null) return '';
        return typeof v === 'number' ? v : String(v);
      });
    return [...filteredRows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      const cmp =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filteredRows, sortCol, sortDir, columns]);

  const { pageRows, totalBookings, totalPages, safePage } = useMemo(
    () =>
      buildPageDisplayRows(
        sortedRows,
        jobByMirrorId,
        variant === 'bookings' && groupByOwner,
        collapsedOwnerKeys,
        page,
        perPage,
      ),
    [sortedRows, jobByMirrorId, variant, groupByOwner, collapsedOwnerKeys, page, perPage],
  );

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const onColumnsSaved = useCallback(
    (_order: string[]) => {
      clearCsBookingsColumnOrder();
      setStoredOrder(null);
      void tableView.refetch();
    },
    [tableView],
  );

  const columnFilterCount = useMemo(
    () => Object.keys(columnFilters).filter((k) => isColumnFilterActive(columnFilters, k)).length,
    [columnFilters],
  );

  const onSortChange = useCallback((col: string | null, dir: 'asc' | 'desc') => {
    setSortCol(col);
    setSortDir(dir);
    setPage(0);
  }, []);

  const toggleOwnerGroup = useCallback((key: OwnerGroupKey) => {
    setCollapsedOwnerKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      saveCollapsedOwnerGroups(next);
      return next;
    });
    setPage(0);
  }, []);

  const onExpandAllGroups = useCallback(() => {
    setCollapsedOwnerKeys(new Set());
    saveCollapsedOwnerGroups(new Set());
  }, []);

  const onCollapseAllGroups = useCallback(() => {
    const next = new Set(allOwnerGroupKeys(sortedRows, jobByMirrorId));
    setCollapsedOwnerKeys(next);
    saveCollapsedOwnerGroups(next);
  }, [sortedRows, jobByMirrorId]);

  const onClearColumnFilters = useCallback(() => {
    setColumnFilters({});
    setPage(0);
  }, []);

  const onClearAllFilters = useCallback(() => {
    setArrivalRange(defaultArrivalRange());
    setInitiatedFilter('all');
    setAssigneeFilter(null);
    setColumnFilters({});
    setPage(0);
  }, []);

  useEffect(() => {
    setListFilters({
      variant,
      bucket,
      onBucketChange,
      assigneeOptions,
      assignee: assigneeFilter,
      onAssigneeChange,
      arrivalRange,
      onArrivalRangeChange,
      initiatedFilter,
      onInitiatedFilterChange,
      inboxJobStatus,
      onInboxJobStatusChange,
      onArchivePastCheck: variant === 'bookings' ? onArchivePastCheck : undefined,
      sortCol,
      sortDir,
      onSortChange,
      groupByOwner: variant === 'bookings' && groupByOwner,
      onGroupByOwnerChange: setGroupByOwner,
      onExpandAllGroups,
      onCollapseAllGroups,
      columnFilterCount,
      onClearColumnFilters,
      onClearAllFilters,
    });
    return () => setListFilters(null);
  }, [
    variant,
    bucket,
    onBucketChange,
    assigneeOptions,
    assigneeFilter,
    onAssigneeChange,
    arrivalRange,
    onArrivalRangeChange,
    initiatedFilter,
    onInitiatedFilterChange,
    inboxJobStatus,
    onInboxJobStatusChange,
    onArchivePastCheck,
    sortCol,
    sortDir,
    onSortChange,
    groupByOwner,
    onExpandAllGroups,
    onCollapseAllGroups,
    columnFilterCount,
    onClearColumnFilters,
    onClearAllFilters,
    setListFilters,
  ]);

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const keys = columns.map((c) => c.key);
      const next = reorderColumnKeysRespectingLocks(
        keys,
        String(active.id),
        String(over.id),
        lockedKeys,
        PINNED,
        FIXED_START,
      );
      const middle = next.filter(
        (k) => !PINNED.has(k) && !FIXED_START.has(k),
      );
      saveCsBookingsColumnOrder(middle);
      setStoredOrder(middle);
    },
    [columns, lockedKeys],
  );

  const toggleSort = (key: string) => {
    const col = columns.find((c) => c.key === key);
    if (!col?.sortable) return;
    if (sortCol === key) onSortChange(key, sortDir === 'asc' ? 'desc' : 'asc');
    else onSortChange(key, 'asc');
  };

  const setColumnFilter = useCallback((key: string, selected: Set<string> | null) => {
    setColumnFilters((prev) => {
      const next = { ...prev };
      if (selected == null) delete next[key];
      else next[key] = selected;
      return next;
    });
    setPage(0);
  }, []);

  const loading = isFetching || tableView.isLoading;

  if (isError) {
    return (
      <div style={cs.root}>
        <div style={{ ...cs.loading, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
          <span>Could not load bookings.</span>
          <button
            type="button"
            onClick={() => void refetch()}
            style={{
              font: '500 11px/1 var(--font-sans)',
              padding: '8px 14px',
              borderRadius: 6,
              border: 'none',
              background: 'var(--accent-blue)',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={cs.root}>
        <div style={cs.loading}>Loading…</div>
      </div>
    );
  }

  const table = (
    <table style={cs.table}>
      <thead style={cs.thead}>
        <tr>
          <SortableContext
            items={reorderableColumns.map((c) => c.key)}
            strategy={horizontalListSortingStrategy}
          >
            {columns.map((col) => {
              const isAction = col.key === ACTION_KEY;
              const isNum = col.key === ROW_NUM_KEY;
              const canFilter = col.filterable !== false && !isAction && !isNum;
              const isLocked = lockedKeys.has(col.key);
              const canDrag =
                !isAction && !isNum && col.reorderable !== false && !isLocked;
              const canPin = !isAction && !isNum;
              const filterValues = canFilter
                ? buildColumnUniqueValues(scopedRows, col, (row, c) =>
                    cellText(row, c, jobByMirrorId),
                  )
                : [];

              return (
                <CsSortableTh
                  key={col.key}
                  col={col}
                  sortCol={sortCol}
                  sortDir={sortDir}
                  onSort={toggleSort}
                  canFilter={canFilter}
                  filterValues={filterValues}
                  filterSelected={columnFilters[col.key] ?? null}
                  onFilterChange={(sel) => setColumnFilter(col.key, sel)}
                  filterActive={isColumnFilterActive(columnFilters, col.key)}
                  canDrag={canDrag}
                  isLocked={isLocked}
                  canPin={canPin}
                  onToggleLock={() => toggleColumnLock(col.key)}
                  stickyLeft={stickyLeftByKey.get(col.key)}
                  onOpenColumnsPanel={
                    isAction ? () => setColumnsDrawerOpen(true) : undefined
                  }
                />
              );
            })}
          </SortableContext>
        </tr>
      </thead>
      <tbody>
        {pageRows.length === 0 ? (
          <tr>
            <td colSpan={columns.length} style={cs.empty}>
              {variant === 'inbox'
                ? 'No active workflow bookings.'
                : bucket === 'archive'
                  ? 'No archived bookings.'
                  : bucket === 'prospect'
                    ? 'No prospect bookings.'
                    : 'No definite bookings.'}
            </td>
          </tr>
        ) : (
          pageRows.map((displayRow) => {
            if (displayRow.kind === 'group') {
              return (
                <tr
                  key={`group-${displayRow.key}`}
                  style={{ background: 'var(--admin-bg)' }}
                >
                  <td
                    colSpan={columns.length}
                    style={{
                      padding: '6px 12px',
                      borderBottom: '1px solid var(--admin-border)',
                      font: '500 12px/1.35 var(--font-sans)',
                      color: 'var(--admin-muted)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleOwnerGroup(displayRow.key)}
                      aria-expanded={!displayRow.collapsed}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        color: 'var(--admin-text)',
                        font: 'inherit',
                      }}
                    >
                      {displayRow.collapsed ? (
                        <ChevronRight size={14} color="var(--admin-muted)" />
                      ) : (
                        <ChevronDown size={14} color="var(--admin-muted)" />
                      )}
                      <span>{displayRow.label}</span>
                      <span style={{ font: '400 11px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
                        {displayRow.count} booking{displayRow.count === 1 ? '' : 's'}
                      </span>
                    </button>
                  </td>
                </tr>
              );
            }
            const row = displayRow.row;
            const ctx = {
              rowIndex: displayRow.globalBookingIndex,
              page: 0,
              perPage: totalBookings,
            };
            return (
              <tr
                key={row.id}
                style={cs.trHover}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--admin-bg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '';
                }}
              >
                {columns.map((col) => {
                  const isAction = col.key === ACTION_KEY;
                  const isNum = col.key === ROW_NUM_KEY;
                  const align = columnAlign(col);
                  const stickyLeft = stickyLeftByKey.get(col.key);
                  return (
                    <td
                      key={col.key}
                      className={[
                        isAction ? 'cs-bookings-action-col' : '',
                        stickyLeft ? 'cs-bookings-sticky-left' : '',
                      ]
                        .filter(Boolean)
                        .join(' ') || undefined}
                      style={{
                        ...(isNum
                          ? cs.tdNum
                          : isAction
                            ? cs.tdAction
                            : align === 'right'
                              ? cs.tdRight
                              : align === 'center'
                                ? cs.tdCenter
                                : cs.td),
                        ...(stickyLeft
                          ? {
                              position: 'sticky',
                              left: stickyLeft.left,
                              zIndex: stickyLeft.zIndex,
                              width: getColumnWidthPx(col),
                              minWidth: getColumnWidthPx(col),
                            }
                          : {}),
                      }}
                      onClick={isAction ? (e) => e.stopPropagation() : undefined}
                    >
                      {col.key === 'booking_name' ? (
                        <button
                          type="button"
                          title="View booking events"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`${basePath}/bookings/events/${row.id}`);
                          }}
                          style={{
                            ...cs.bookingLink,
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          {row.booking_name}
                        </button>
                      ) : (
                        renderCell(row, col, ctx)
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );

  const totalRows = totalBookings;
  const rangeStart = totalRows === 0 ? 0 : safePage * perPage + 1;
  const rangeEnd = Math.min((safePage + 1) * perPage, totalRows);
  const rowLabel = 'bookings';

  return (
    <div style={cs.root} className="cs-bookings-table">
      <div style={cs.scroll}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          {table}
        </DndContext>
      </div>

      <div style={cs.footer}>
        <span style={cs.footerText}>
          {totalRows === 0
            ? 'No bookings'
            : `Showing ${rangeStart}\u2013${rangeEnd} of ${totalRows} ${rowLabel}`}
          {' · '}
          Page {safePage + 1} of {totalPages}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(0);
            }}
            style={{
              font: '400 11px/1 var(--font-sans)',
              height: 'var(--ui-control-h)',
              minHeight: 'var(--ui-control-h)',
              boxSizing: 'border-box',
              padding: '0 6px',
              borderRadius: 4,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              color: 'var(--admin-text)',
            }}
          >
            {PAGE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={safePage <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            style={{
              font: '500 11px/1 var(--font-sans)',
              height: 'var(--ui-control-h)',
              boxSizing: 'border-box',
              padding: '0 10px',
              borderRadius: 4,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              opacity: safePage <= 0 ? 0.4 : 1,
              cursor: safePage <= 0 ? 'default' : 'pointer',
            }}
          >
            Previous
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            style={{
              font: '500 11px/1 var(--font-sans)',
              height: 'var(--ui-control-h)',
              boxSizing: 'border-box',
              padding: '0 10px',
              borderRadius: 4,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              opacity: safePage >= totalPages - 1 ? 0.4 : 1,
              cursor: safePage >= totalPages - 1 ? 'default' : 'pointer',
            }}
          >
            Next
          </button>
        </div>
      </div>

      <BookingTableColumnsDrawer
        open={columnsDrawerOpen}
        onClose={() => setColumnsDrawerOpen(false)}
        onSaved={onColumnsSaved}
      />
    </div>
  );
};

export default CsBookingsTable;
