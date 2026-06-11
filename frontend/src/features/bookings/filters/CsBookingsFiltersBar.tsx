import React from 'react';
import CsBookingsBucketFilter from './CsBookingsBucketFilter';
import CsBookingsAssigneeFilter, { type AssigneeFilterOption } from './CsBookingsAssigneeFilter';
import CsBookingsDateRangeFilter from './CsBookingsDateRangeFilter';
import CsBookingsInitiatedFilter from './CsBookingsInitiatedFilter';
import CsInboxJobStatusFilter from './CsInboxJobStatusFilter';
import type {
  AssigneeFilterValue,
  ArrivalDateRange,
  BookingBucket,
  InitiatedFilter,
} from './csBookingsFilterUtils';
import type { CsBookingsTableVariant } from '../CsBookingsTable';

type Props = {
  variant?: CsBookingsTableVariant;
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
  /** Render in AppHeader (no border / extra padding). */
  inHeader?: boolean;
};

const CsBookingsFiltersBar: React.FC<Props> = ({
  variant = 'bookings',
  bucket,
  onBucketChange,
  assigneeOptions,
  assignee,
  onAssigneeChange,
  arrivalRange,
  onArrivalRangeChange,
  initiatedFilter,
  onInitiatedFilterChange,
  inboxJobStatus,
  onInboxJobStatusChange,
  onArchivePastCheck,
  archiveCheckBusy = false,
  inHeader = false,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'nowrap',
      flexShrink: 0,
      ...(inHeader
        ? {}
        : {
            padding: '10px 0 8px',
            borderBottom: '1px solid var(--admin-border)',
            marginBottom: 4,
          }),
    }}
  >
    {variant === 'inbox' ? (
      <CsInboxJobStatusFilter value={inboxJobStatus} onChange={onInboxJobStatusChange} />
    ) : (
      <CsBookingsBucketFilter
        bucket={bucket}
        onChange={onBucketChange}
        onArchivePastCheck={onArchivePastCheck}
        archiveCheckBusy={archiveCheckBusy}
      />
    )}
    <CsBookingsDateRangeFilter range={arrivalRange} onChange={onArrivalRangeChange} />
    {variant !== 'inbox' ? (
      <CsBookingsInitiatedFilter value={initiatedFilter} onChange={onInitiatedFilterChange} />
    ) : null}
    <CsBookingsAssigneeFilter
      options={assigneeOptions}
      value={assignee}
      onChange={onAssigneeChange}
    />
  </div>
);

export default CsBookingsFiltersBar;
