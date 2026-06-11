import { formatUSDate, formatUSDateTime } from '@/lib/dateFormat';
import { CountPill, StatusBadge } from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import type { TableViewRegistryEntry } from '@/features/tableViews/registry';
import type { BookingMirrorFullRow, BookingEventRow } from '@/types/bookingMirror';
import type { BookingJobRow } from '@/types/bookingJob';
import BookingJobStatusBadge from '@/features/internal/jobs/BookingJobStatusBadge';

export const BOOKING_DETAIL_JOB_VIEW_KEY = 'admin.booking_detail.job';
export const BOOKING_DETAIL_BOOKING_VIEW_KEY = 'admin.booking_detail.booking';
export const BOOKING_DETAIL_EVENTS_VIEW_KEY = 'admin.booking_detail.events';

/** ConfServ job panel fields */
export const BOOKING_DETAIL_JOB_DEFS: TableViewRegistryEntry<BookingJobRow> = {
  status: {
    key: 'status',
    label: 'Status',
    sortable: false,
    render: (j) => <BookingJobStatusBadge status={j.status} />,
  },
  id: {
    key: 'id',
    label: 'Job #',
    sortable: false,
    render: (j) => <span className="font-mono text-[10px]">job #{j.id}</span>,
  },
  session_link: {
    key: 'session_link',
    label: 'Session link',
    sortable: false,
    render: (j) =>
      j.session_link ? (
        <a
          href={j.session_link}
          target="_blank"
          rel="noreferrer"
          className="underline break-all"
          style={{ color: 'var(--accent-blue)' }}
        >
          {j.session_link}
        </a>
      ) : (
        <span style={{ color: 'var(--admin-dim)' }}>Not set</span>
      ),
  },
  updated_at: {
    key: 'updated_at',
    label: 'Updated',
    sortable: false,
    render: (j) => (
      <span className="text-[10px]" style={{ color: 'var(--admin-dim)' }}>
        {j.updated_at ? formatUSDateTime(j.updated_at) : '—'}
      </span>
    ),
  },
};

export function bookingDetailBookingValue(
  booking: BookingMirrorFullRow,
  key: string,
): string | null {
  switch (key) {
    case 'id':
      return booking.id.toString();
    case 'salesforce_id':
      return booking.salesforce_id;
    case 'booking_name':
      return booking.booking_name;
    case 'property_name':
      return booking.property_name;
    case 'mirror_property_id':
      return booking.mirror_property_id.toString();
    case 'account_name':
      return booking.account_name;
    case 'account_salesforce_id':
      return booking.account_salesforce_id;
    case 'custom_booking_status_name':
      return booking.custom_booking_status_name;
    case 'status_reason_name':
      return booking.status_reason_name;
    case 'booking_description':
      return booking.booking_description;
    case 'arrival_date':
      return formatUSDate(booking.arrival_date);
    case 'departure_date':
      return formatUSDate(booking.departure_date);
    case 'revenue_type':
      return booking.revenue_type;
    case 'is_tax_exempt':
      return booking.is_tax_exempt === null ? null : booking.is_tax_exempt ? 'Yes' : 'No';
    case 'nisc_master_acct':
      return booking.nisc_master_acct;
    case 'nisc_billing_method':
      return booking.nisc_billing_method;
    case 'forecast_roomnights_total':
      return booking.forecast_roomnights_total?.toString() ?? null;
    case 'forecast_revenue_total':
      return booking.forecast_revenue_total != null
        ? `$${booking.forecast_revenue_total.toLocaleString()}`
        : null;
    case 'guaranteed_max_attendance':
      return booking.guaranteed_max_attendance?.toString() ?? null;
    case 'booking_contact_name':
      return booking.booking_contact_name;
    case 'booking_contact_email':
      return booking.booking_contact_email;
    case 'booking_contact_phone':
      return booking.booking_contact_phone;
    case 'booking_contact_street':
      return booking.booking_contact_street;
    case 'booking_contact_city':
      return booking.booking_contact_city;
    case 'booking_contact_state':
      return booking.booking_contact_state;
    case 'booking_contact_postal_code':
      return booking.booking_contact_postal_code;
    case 'booking_contact_country':
      return booking.booking_contact_country;
    case 'onsite_contact_name':
      return booking.onsite_contact_name;
    case 'onsite_contact_mobile':
      return booking.onsite_contact_mobile;
    case 'owning_user_name':
      return booking.owning_user_name;
    case 'service_manager_name':
      return booking.service_manager_name;
    case 'event_count':
      return booking.event_count.toString();
    case 'created_at':
      return booking.created_at;
    case 'updated_at':
      return booking.updated_at;
    default:
      return null;
  }
}

const bookingDetailBookingLabels: Record<string, string> = {
  id: 'ID',
  salesforce_id: 'SF ID',
  booking_name: 'Booking',
  property_name: 'Property',
  mirror_property_id: 'Property ID',
  account_name: 'Account',
  account_salesforce_id: 'Acct SF ID',
  custom_booking_status_name: 'Status',
  status_reason_name: 'Status reason',
  booking_description: 'Description',
  arrival_date: 'Arrival',
  departure_date: 'Departure',
  revenue_type: 'Revenue type',
  is_tax_exempt: 'Tax exempt',
  nisc_master_acct: 'Master acct',
  nisc_billing_method: 'Billing method',
  forecast_roomnights_total: 'Room nights',
  forecast_revenue_total: 'Revenue',
  guaranteed_max_attendance: 'Max attendance',
  booking_contact_name: 'Contact',
  booking_contact_email: 'Contact email',
  booking_contact_phone: 'Contact phone',
  booking_contact_street: 'Contact street',
  booking_contact_city: 'Contact city',
  booking_contact_state: 'Contact state',
  booking_contact_postal_code: 'Contact zip',
  booking_contact_country: 'Contact country',
  onsite_contact_name: 'Onsite contact',
  onsite_contact_mobile: 'Onsite mobile',
  owning_user_name: 'Owner',
  service_manager_name: 'Svc manager',
  event_count: 'Events',
  created_at: 'Created',
  updated_at: 'Updated',
};

const BOOKING_DETAIL_BOOKING_KEYS = Object.keys(bookingDetailBookingLabels);

export const BOOKING_DETAIL_BOOKING_DEFS: TableViewRegistryEntry<BookingMirrorFullRow> =
  Object.fromEntries(
    BOOKING_DETAIL_BOOKING_KEYS.map((key) => [
      key,
      {
        key,
        label: bookingDetailBookingLabels[key],
        sortable: false,
        render: (r) => bookingDetailBookingValue(r, key) ?? '—',
      },
    ]),
  ) as TableViewRegistryEntry<BookingMirrorFullRow>;

/** Events table on booking detail */
export const BOOKING_DETAIL_EVENT_DEFS: TableViewRegistryEntry<BookingEventRow> = {
  _expand: {
    key: '_expand',
    label: '',
    width: 28,
    sortable: false,
    filterable: false,
    reorderable: false,
  },
  id: { key: 'id', label: 'ID', width: 40, align: 'center' },
  salesforce_id: { key: 'salesforce_id', label: 'SF ID', className: 'font-mono text-[10px]' },
  event_name: {
    key: 'event_name',
    label: 'Event',
    render: (ev) => (
      <span className="font-medium" style={{ color: 'var(--accent-blue)' }}>
        {ev.event_name}
      </span>
    ),
  },
  start_date: {
    key: 'start_date',
    label: 'Start date',
    align: 'center',
    render: (ev) => formatUSDate(ev.start_date),
  },
  start_day_of_week: { key: 'start_day_of_week', label: 'Day', align: 'center' },
  start_time_12_hour: { key: 'start_time_12_hour', label: 'Start time', align: 'center' },
  end_time_12_hour: { key: 'end_time_12_hour', label: 'End time', align: 'center' },
  end_date: { key: 'end_date', label: 'End date', align: 'center', render: (ev) => formatUSDate(ev.end_date) },
  event_status: {
    key: 'event_status',
    label: 'Status',
    render: (ev) => <StatusBadge status={ev.event_status} />,
  },
  event_status_code: { key: 'event_status_code', label: 'Status code' },
  custom_event_status_name: { key: 'custom_event_status_name', label: 'Custom status' },
  custom_event_status: { key: 'custom_event_status', label: 'Custom status ID' },
  function_room_name: { key: 'function_room_name', label: 'Room' },
  function_room_setup_name: { key: 'function_room_setup_name', label: 'Room setup' },
  event_set: { key: 'event_set', label: 'Set' },
  function_room_rental: {
    key: 'function_room_rental',
    label: 'Rental',
    align: 'center',
    render: (ev) =>
      ev.function_room_rental != null ? `$${ev.function_room_rental.toFixed(2)}` : '—',
  },
  event_classification_name: { key: 'event_classification_name', label: 'Classification' },
  event_description: {
    key: 'event_description',
    label: 'Description',
    className: 'max-w-[200px] truncate',
  },
  expected_attendance: { key: 'expected_attendance', label: 'Expected', align: 'center' },
  guaranteed_attendance: { key: 'guaranteed_attendance', label: 'Guaranteed', align: 'center' },
  forecast_max_attendance: { key: 'forecast_max_attendance', label: 'Max attend.', align: 'center' },
  booked_quantity: { key: 'booked_quantity', label: 'Booked qty', align: 'center' },
  beo_number_text: {
    key: 'beo_number_text',
    label: 'BEO #',
    render: (ev) => ev.beo_number_text ?? (ev.beo_number != null ? String(ev.beo_number) : '—'),
  },
  is_beo_revised: {
    key: 'is_beo_revised',
    label: 'BEO revised',
    render: (ev) => (ev.is_beo_revised == null ? '—' : ev.is_beo_revised ? 'Yes' : 'No'),
  },
  item_count: {
    key: 'item_count',
    label: 'Items',
    align: 'center',
    render: (ev) => <CountPill count={ev.item_count} />,
  },
  synced_at: { key: 'synced_at', label: 'Synced', align: 'center', className: 'font-mono text-[10px]' },
};

const jobCol = (k: keyof typeof BOOKING_DETAIL_JOB_DEFS) => BOOKING_DETAIL_JOB_DEFS[k];
const bookingCol = (k: keyof typeof BOOKING_DETAIL_BOOKING_DEFS) => BOOKING_DETAIL_BOOKING_DEFS[k];
const eventCol = (k: keyof typeof BOOKING_DETAIL_EVENT_DEFS) => BOOKING_DETAIL_EVENT_DEFS[k];

export const BOOKING_DETAIL_JOB_FALLBACK: Column<BookingJobRow>[] = [
  jobCol('status'),
  jobCol('session_link'),
];

/** Shown in breadcrumb / stage bar — omit from booking detail panels on CS events page. */
export const BOOKING_DETAIL_CS_REDUNDANT_KEYS = new Set([
  'booking_name',
  'custom_booking_status_name',
]);

/** Always-visible inline summary on CS booking events detail (header row). */
export const BOOKING_DETAIL_CS_HEADER_KEYS = [
  'account_name',
  'arrival_date',
  'departure_date',
  'booking_contact_email',
] as const;

export const BOOKING_DETAIL_BOOKING_FALLBACK: Column<BookingMirrorFullRow>[] = [
  bookingCol('account_name'),
  bookingCol('arrival_date'),
  bookingCol('departure_date'),
  bookingCol('forecast_roomnights_total'),
  bookingCol('forecast_revenue_total'),
  bookingCol('guaranteed_max_attendance'),
  bookingCol('booking_contact_name'),
  bookingCol('booking_contact_email'),
  bookingCol('booking_contact_phone'),
  bookingCol('owning_user_name'),
];

export const BOOKING_DETAIL_EVENTS_FALLBACK: Column<BookingEventRow>[] = [
  eventCol('_expand'),
  eventCol('event_name'),
  eventCol('start_date'),
  eventCol('start_time_12_hour'),
  eventCol('end_time_12_hour'),
  eventCol('event_status'),
  eventCol('function_room_name'),
  eventCol('event_set'),
  eventCol('expected_attendance'),
  eventCol('item_count'),
];

export function getBookingDetailJobColumnDefs(): TableViewRegistryEntry<BookingJobRow> {
  return BOOKING_DETAIL_JOB_DEFS;
}

export function getBookingDetailBookingColumnDefs(): TableViewRegistryEntry<BookingMirrorFullRow> {
  return BOOKING_DETAIL_BOOKING_DEFS;
}

export function getBookingDetailEventColumnDefs(): TableViewRegistryEntry<BookingEventRow> {
  return BOOKING_DETAIL_EVENT_DEFS;
}
