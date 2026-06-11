import { formatUSDate, formatUSDateRange } from '@/lib/dateFormat';
import type { Column } from '@/components/internal/ui';
import type { TableViewRegistryEntry } from '@/features/tableViews/registry';
import type { BookingJobEnriched } from '@/types/bookingJob';

const rowNumCol: Column<BookingJobEnriched> = {
  key: '_row_num',
  label: '#',
  width: 44,
  sortable: false,
  filterable: false,
  reorderable: false,
  render: (_r, ctx) => (ctx ? String(ctx.page * ctx.perPage + ctx.rowIndex + 1) : '—'),
};

const INBOX_COLUMN_DEFS: TableViewRegistryEntry<BookingJobEnriched> = {
  _row_num: rowNumCol,
  action: {
    key: 'action',
    label: 'Action',
    sortable: false,
    width: 120,
    render: (row) => (row.status === 'PENDING' ? 'Initiate' : row.status === 'ENGAGED' ? 'Open' : row.status),
  },
  subject: {
    key: 'subject',
    label: 'Subject',
    sortable: true,
    sortValue: (row) => (row.booking_name || '').toLowerCase(),
    render: (row) => row.booking_name || `Job #${row.id}`,
  },
  booking: {
    key: 'booking',
    label: 'Booking',
    sortable: true,
    sortValue: (row) => (row.account_name || '').toLowerCase(),
    render: (row) => row.account_name || '—',
  },
  property: {
    key: 'property',
    label: 'Property',
    sortable: true,
    sortValue: (row) => (row.property_name || '').toLowerCase(),
    render: (row) => row.property_name || '—',
  },
  received: {
    key: 'received',
    label: 'Received',
    sortable: true,
    sortValue: (row) => row.created_at ?? '',
    render: (row) => formatUSDate(row.created_at) || '—',
  },
  arrival: {
    key: 'arrival',
    label: 'Arrival',
    sortable: true,
    sortValue: (row) => row.arrival_date ?? '',
    render: (row) => formatUSDateRange(row.arrival_date, row.departure_date) || '—',
  },
  status: {
    key: 'status',
    label: 'Status',
    sortable: true,
    sortValue: (row) => row.status,
    render: (row) => row.status,
  },
  assignee: {
    key: 'assignee',
    label: 'Assignee',
    sortable: true,
    sortValue: (row) => (row.assigned_display_name || '').toLowerCase(),
    render: (row) => row.assigned_display_name || '—',
  },
  event_count: {
    key: 'event_count',
    label: 'Events',
    sortable: true,
    width: 72,
    render: (row) => String(row.event_count ?? 0),
  },
};

export function getAdminInboxColumnDefs(): TableViewRegistryEntry<BookingJobEnriched> {
  return INBOX_COLUMN_DEFS;
}
