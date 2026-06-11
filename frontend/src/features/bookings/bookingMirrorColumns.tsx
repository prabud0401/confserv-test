import { formatUSDate, formatUSDateTime } from '@/lib/dateFormat';
import { formatUSCurrencySuffix } from '@/lib/numberFormat';
import { CountPill, StatusBadge } from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import type { TableViewRegistryEntry } from '@/features/tableViews/registry';
import type { BookingMirrorFullRow } from '@/types/bookingMirror';

const bookingLink = (r: BookingMirrorFullRow) => (
  <span style={{ font: '500 12px/1.35 var(--font-sans)', color: 'var(--accent-blue)' }}>
    {r.booking_name}
  </span>
);

const boolCell = (v: boolean | null) => (v == null ? '—' : v ? 'Yes' : 'No');

const rowNumCol: Column<BookingMirrorFullRow> = {
  key: '_row_num',
  label: '#',
  width: 44,
  sortable: false,
  filterable: false,
  reorderable: false,
  render: (_r, ctx) => (ctx ? String(ctx.page * ctx.perPage + ctx.rowIndex + 1) : '—'),
};

/** Every column from `[confserv].[booking_mirror_booking]` (+ property_name, event_count). */
export const BOOKING_MIRROR_COLUMN_DEFS: TableViewRegistryEntry<BookingMirrorFullRow> = {
  _row_num: rowNumCol,
  id: { key: 'id', label: 'ID', sortable: true, width: 56 },
  salesforce_id: { key: 'salesforce_id', label: 'SF ID', sortable: true, className: 'font-mono text-[10px]' },
  booking_name: { key: 'booking_name', label: 'Booking', sortable: true, render: bookingLink },
  property_name: { key: 'property_name', label: 'Property', sortable: true },
  mirror_property_id: { key: 'mirror_property_id', label: 'Property ID', sortable: true, width: 72 },
  account_name: { key: 'account_name', label: 'Account', sortable: true },
  account_salesforce_id: {
    key: 'account_salesforce_id',
    label: 'Acct SF ID',
    sortable: true,
    className: 'font-mono text-[10px]',
  },
  custom_booking_status_name: {
    key: 'custom_booking_status_name',
    label: 'Status',
    sortable: true,
    render: (r) => <StatusBadge status={r.custom_booking_status_name} />,
  },
  status_reason_name: { key: 'status_reason_name', label: 'Status reason', sortable: true },
  revenue_type: { key: 'revenue_type', label: 'Revenue type', sortable: true },
  nisc_master_acct: { key: 'nisc_master_acct', label: 'NISC acct', sortable: true },
  nisc_billing_method: { key: 'nisc_billing_method', label: 'Billing method', sortable: true },
  is_tax_exempt: {
    key: 'is_tax_exempt',
    label: 'Tax exempt',
    sortable: true,
    render: (r) => boolCell(r.is_tax_exempt),
    sortValue: (r) => (r.is_tax_exempt == null ? -1 : r.is_tax_exempt ? 1 : 0),
  },
  arrival_date: {
    key: 'arrival_date',
    label: 'Arrival',
    sortable: true,
    align: 'center',
    render: (r) => formatUSDate(r.arrival_date),
  },
  departure_date: {
    key: 'departure_date',
    label: 'Departure',
    sortable: true,
    align: 'center',
    render: (r) => formatUSDate(r.departure_date),
  },
  booking_description: {
    key: 'booking_description',
    label: 'Description',
    className: 'max-w-[200px] truncate',
  },
  forecast_roomnights_total: {
    key: 'forecast_roomnights_total',
    label: 'Room nights',
    sortable: true,
    align: 'center',
    render: (r) => r.forecast_roomnights_total?.toLocaleString('en-US') ?? '—',
  },
  forecast_revenue_total: {
    key: 'forecast_revenue_total',
    label: 'Revenue',
    sortable: true,
    align: 'center',
    render: (r) =>
      r.forecast_revenue_total != null ? formatUSCurrencySuffix(r.forecast_revenue_total) : '—',
  },
  guaranteed_max_attendance: {
    key: 'guaranteed_max_attendance',
    label: 'Max attend.',
    sortable: true,
    align: 'center',
    render: (r) => r.guaranteed_max_attendance?.toLocaleString('en-US') ?? '—',
  },
  event_count: {
    key: 'event_count',
    label: 'Events',
    sortable: true,
    align: 'center',
    render: (r) => <CountPill count={r.event_count} />,
  },
  booking_contact_name: { key: 'booking_contact_name', label: 'Contact', sortable: true },
  booking_contact_street: { key: 'booking_contact_street', label: 'Contact street' },
  booking_contact_city: { key: 'booking_contact_city', label: 'Contact city', sortable: true },
  booking_contact_state: { key: 'booking_contact_state', label: 'Contact state', sortable: true },
  booking_contact_postal_code: { key: 'booking_contact_postal_code', label: 'Contact zip' },
  booking_contact_country: { key: 'booking_contact_country', label: 'Contact country', sortable: true },
  booking_contact_phone: { key: 'booking_contact_phone', label: 'Contact phone' },
  booking_contact_email: { key: 'booking_contact_email', label: 'Contact email', sortable: true },
  onsite_contact_name: { key: 'onsite_contact_name', label: 'Onsite contact', sortable: true },
  onsite_contact_mobile: { key: 'onsite_contact_mobile', label: 'Onsite mobile' },
  owning_user_name: { key: 'owning_user_name', label: 'Owner', sortable: true },
  service_manager_name: { key: 'service_manager_name', label: 'Svc manager', sortable: true },
  created_at: {
    key: 'created_at',
    label: 'Created',
    sortable: true,
    align: 'center',
    className: 'font-mono text-[10px]',
    render: (r) => formatUSDateTime(r.created_at),
  },
  updated_at: {
    key: 'updated_at',
    label: 'Updated',
    sortable: true,
    align: 'center',
    className: 'font-mono text-[10px]',
    render: (r) => formatUSDateTime(r.updated_at),
  },
};

const col = (key: keyof typeof BOOKING_MIRROR_COLUMN_DEFS) => BOOKING_MIRROR_COLUMN_DEFS[key];

/** Default visible order for CS admin bookings table (Barath 2026-06-01: arrival first). */
const ADMIN_DEFAULT_KEYS: (keyof typeof BOOKING_MIRROR_COLUMN_DEFS)[] = [
  '_row_num',
  'arrival_date',
  'departure_date',
  'booking_name',
  'account_name',
  'custom_booking_status_name',
  'event_count',
  'forecast_roomnights_total',
  'forecast_revenue_total',
  'guaranteed_max_attendance',
  'booking_contact_name',
  'booking_contact_email',
  'booking_contact_phone',
  'owning_user_name',
  'service_manager_name',
];

/** Full column set for internal / manage bookings view (all mirror columns). */
export const INTERNAL_BOOKING_COLUMNS: Column<BookingMirrorFullRow>[] = [
  col('id'),
  col('salesforce_id'),
  col('booking_name'),
  col('property_name'),
  col('mirror_property_id'),
  col('account_name'),
  col('account_salesforce_id'),
  col('custom_booking_status_name'),
  col('status_reason_name'),
  col('revenue_type'),
  col('nisc_master_acct'),
  col('nisc_billing_method'),
  col('is_tax_exempt'),
  col('arrival_date'),
  col('departure_date'),
  col('booking_description'),
  col('forecast_roomnights_total'),
  col('forecast_revenue_total'),
  col('guaranteed_max_attendance'),
  col('event_count'),
  col('booking_contact_name'),
  col('booking_contact_street'),
  col('booking_contact_city'),
  col('booking_contact_state'),
  col('booking_contact_postal_code'),
  col('booking_contact_country'),
  col('booking_contact_phone'),
  col('booking_contact_email'),
  col('onsite_contact_name'),
  col('onsite_contact_mobile'),
  col('owning_user_name'),
  col('service_manager_name'),
  col('created_at'),
  col('updated_at'),
];

/** Column defs keyed for table-view registry (admin.bookings). */
export function getAdminBookingColumnDefs(): TableViewRegistryEntry<BookingMirrorFullRow> {
  return BOOKING_MIRROR_COLUMN_DEFS;
}

/** CS admin fallback when table-view API unavailable. */
export const ADMIN_BOOKING_COLUMNS: Column<BookingMirrorFullRow>[] = ADMIN_DEFAULT_KEYS.map((k) =>
  col(k),
);
