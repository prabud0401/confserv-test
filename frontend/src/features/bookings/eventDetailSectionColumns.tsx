import { formatUSDate } from '@/lib/dateFormat';
import { StatusBadge } from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import type { TableViewRegistryEntry } from '@/features/tableViews/registry';
import type { BookingEventRow, BookingEventItemFullRow } from '@/types/bookingMirror';

export const EVENT_DETAIL_EVENT_VIEW_KEY = 'admin.event_detail.event';
export const EVENT_DETAIL_ITEMS_VIEW_KEY = 'admin.event_detail.items';

/** Keys shown inline in the header row (always visible, not in collapse section). */
export const EVENT_DETAIL_CS_HEADER_KEYS = [
  'start_date',
  'start_time_12_hour',
  'end_time_12_hour',
  'function_room_name',
  'event_set',
] as const;

/** Keys already shown in breadcrumb/status — omit from both header and grid. */
export const EVENT_DETAIL_CS_REDUNDANT_KEYS = new Set([
  'event_name',
  'event_status',
  'booking_name',
  'property_name',
]);

export function eventDetailValue(ev: BookingEventRow, key: string): string | null {
  switch (key) {
    case 'id': return ev.id.toString();
    case 'salesforce_id': return ev.salesforce_id;
    case 'booking_name': return ev.booking_name;
    case 'property_name': return ev.property_name;
    case 'event_name': return ev.event_name;
    case 'start_date': return formatUSDate(ev.start_date);
    case 'start_day_of_week': return ev.start_day_of_week;
    case 'start_time_12_hour': return ev.start_time_12_hour;
    case 'end_time_12_hour': return ev.end_time_12_hour;
    case 'end_date': return ev.end_date ? formatUSDate(ev.end_date) : null;
    case 'event_status': return ev.event_status;
    case 'event_status_code': return ev.event_status_code;
    case 'custom_event_status_name': return ev.custom_event_status_name;
    case 'custom_event_status': return ev.custom_event_status;
    case 'function_room_name': return ev.function_room_name;
    case 'function_room_salesforce_id': return ev.function_room_salesforce_id;
    case 'function_room_setup_name': return ev.function_room_setup_name;
    case 'function_room_setup_salesforce_id': return ev.function_room_setup_salesforce_id;
    case 'event_set': return ev.event_set;
    case 'function_room_rental':
      return ev.function_room_rental != null ? `$${ev.function_room_rental.toFixed(2)}` : null;
    case 'event_classification_name': return ev.event_classification_name;
    case 'event_description': return ev.event_description;
    case 'expected_attendance': return ev.expected_attendance?.toString() ?? null;
    case 'guaranteed_attendance': return ev.guaranteed_attendance?.toString() ?? null;
    case 'forecast_max_attendance': return ev.forecast_max_attendance?.toString() ?? null;
    case 'booked_quantity': return ev.booked_quantity?.toString() ?? null;
    case 'beo_number_text': return ev.beo_number_text ?? ev.beo_number?.toString() ?? null;
    case 'is_beo_revised': return ev.is_beo_revised == null ? null : ev.is_beo_revised ? 'Yes' : 'No';
    case 'last_beo_revised_date': return ev.last_beo_revised_date;
    case 'beo_document_salesforce_id': return ev.beo_document_salesforce_id;
    case 'item_count': return ev.item_count.toString();
    case 'synced_at': return ev.synced_at;
    default: return null;
  }
}

const eventDetailLabels: Record<string, string> = {
  id: 'ID',
  salesforce_id: 'SF ID',
  booking_name: 'Booking',
  property_name: 'Property',
  event_name: 'Event',
  start_date: 'Start date',
  start_day_of_week: 'Day',
  start_time_12_hour: 'Start time',
  end_time_12_hour: 'End time',
  end_date: 'End date',
  event_status: 'Status',
  event_status_code: 'Status code',
  custom_event_status_name: 'Custom status',
  custom_event_status: 'Custom status ID',
  function_room_name: 'Room',
  function_room_salesforce_id: 'Room SF ID',
  function_room_setup_name: 'Room setup',
  function_room_setup_salesforce_id: 'Setup SF ID',
  event_set: 'Set',
  function_room_rental: 'Room rental',
  event_classification_name: 'Classification',
  event_description: 'Description',
  expected_attendance: 'Expected',
  guaranteed_attendance: 'Guaranteed',
  forecast_max_attendance: 'Max attendance',
  booked_quantity: 'Booked qty',
  beo_number_text: 'BEO #',
  is_beo_revised: 'BEO revised',
  last_beo_revised_date: 'BEO revised date',
  beo_document_salesforce_id: 'BEO doc SF ID',
  item_count: 'Items',
  synced_at: 'Synced',
};

const EVENT_DETAIL_KEYS = Object.keys(eventDetailLabels);

export const EVENT_DETAIL_EVENT_DEFS: TableViewRegistryEntry<BookingEventRow> =
  Object.fromEntries(
    EVENT_DETAIL_KEYS.map((key) => [
      key,
      {
        key,
        label: eventDetailLabels[key],
        sortable: false,
        render: (r: BookingEventRow) => {
          if (key === 'event_status') return <StatusBadge status={r.event_status} />;
          return eventDetailValue(r, key) ?? '—';
        },
      },
    ]),
  ) as TableViewRegistryEntry<BookingEventRow>;

export const EVENT_DETAIL_ITEMS_DEFS: TableViewRegistryEntry<BookingEventItemFullRow> = {
  id: { key: 'id', label: 'ID', width: 40, align: 'center' },
  salesforce_id: { key: 'salesforce_id', label: 'SF ID', className: 'font-mono text-[10px]' },
  beo_section: {
    key: 'beo_section',
    label: 'Section',
    render: (it) => (
      <span
        className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
        style={{ background: '#f0f4f8', color: '#475569' }}
      >
        {it.beo_section ?? '—'}
      </span>
    ),
  },
  item_name: {
    key: 'item_name',
    label: 'Item',
    render: (it) => (
      <div className="truncate max-w-[200px]" title={it.item_name}>
        {it.item_name}
      </div>
    ),
  },
  rich_description: {
    key: 'rich_description',
    label: 'Description',
    render: (it) =>
      it.rich_description ? (
        <div
          className="text-[10px] leading-snug max-w-[200px] truncate"
          title={it.rich_description}
          style={{ color: 'var(--admin-muted)' }}
        >
          {it.rich_description.length > 100 ? it.rich_description.slice(0, 100) + '…' : it.rich_description}
        </div>
      ) : (
        <span style={{ color: 'var(--admin-dim)' }}>—</span>
      ),
  },
  description: {
    key: 'description',
    label: 'Description',
    render: (it) =>
      it.description ? (
        <div
          className="text-[10px] leading-snug max-w-[200px] truncate"
          title={it.description}
          style={{ color: 'var(--admin-muted)' }}
        >
          {it.description.length > 80 ? it.description.slice(0, 80) + '…' : it.description}
        </div>
      ) : (
        <span style={{ color: 'var(--admin-dim)' }}>—</span>
      ),
  },
  item_type: { key: 'item_type', label: 'Type' },
  actual_quantity: { key: 'actual_quantity', label: 'Actual qty', align: 'center' },
  actual_quantity_breakdown: { key: 'actual_quantity_breakdown', label: 'Qty breakdown' },
  booked_quantity: { key: 'booked_quantity', label: 'Booked qty', align: 'center' },
  serving_unit: { key: 'serving_unit', label: 'Unit' },
  unit_price: {
    key: 'unit_price',
    label: 'Price',
    align: 'center',
    render: (it) => (it.unit_price != null ? `$${it.unit_price.toFixed(2)}` : '—'),
  },
  sold_by_unit: { key: 'sold_by_unit', label: 'Sold by' },
  revenue_classification: { key: 'revenue_classification', label: 'Revenue class' },
  service_start_time: { key: 'service_start_time', label: 'Start', align: 'center' },
  service_end_time: { key: 'service_end_time', label: 'End', align: 'center' },
  hide_quantity_on_beo: {
    key: 'hide_quantity_on_beo',
    label: 'Hide qty',
    render: (it) => (it.hide_quantity_on_beo == null ? '—' : it.hide_quantity_on_beo ? 'Yes' : 'No'),
  },
  hide_price_on_beo: {
    key: 'hide_price_on_beo',
    label: 'Hide price',
    render: (it) => (it.hide_price_on_beo == null ? '—' : it.hide_price_on_beo ? 'Yes' : 'No'),
  },
  do_not_print_on_beo: {
    key: 'do_not_print_on_beo',
    label: 'No print',
    render: (it) => (it.do_not_print_on_beo == null ? '—' : it.do_not_print_on_beo ? 'Yes' : 'No'),
  },
  sort_order: { key: 'sort_order', label: 'Sort', align: 'center' },
  booked_ext_price: {
    key: 'booked_ext_price',
    label: 'Ext price',
    align: 'center',
    render: (it) => (it.booked_ext_price != null ? `$${it.booked_ext_price.toFixed(2)}` : '—'),
  },
  actual_ext_price: {
    key: 'actual_ext_price',
    label: 'Actual ext',
    align: 'center',
    render: (it) => (it.actual_ext_price != null ? `$${it.actual_ext_price.toFixed(2)}` : '—'),
  },
  admin_charge: {
    key: 'admin_charge',
    label: 'Admin %',
    align: 'center',
    render: (it) => (it.admin_charge != null ? `${it.admin_charge}%` : '—'),
  },
  gratuity: {
    key: 'gratuity',
    label: 'Gratuity %',
    align: 'center',
    render: (it) => (it.gratuity != null ? `${it.gratuity}%` : '—'),
  },
  sales_discount: {
    key: 'sales_discount',
    label: 'Discount %',
    align: 'center',
    render: (it) => (it.sales_discount != null ? `${it.sales_discount}%` : '—'),
  },
  display_on_beo: {
    key: 'display_on_beo',
    label: 'On BEO',
    render: (it) => (it.display_on_beo == null ? '—' : it.display_on_beo ? 'Yes' : 'No'),
  },
  synced_at: { key: 'synced_at', label: 'Synced', align: 'center', className: 'font-mono text-[10px]' },
};

const eventCol = (k: keyof typeof EVENT_DETAIL_EVENT_DEFS) => EVENT_DETAIL_EVENT_DEFS[k];
const itemCol = (k: keyof typeof EVENT_DETAIL_ITEMS_DEFS) => EVENT_DETAIL_ITEMS_DEFS[k];

export const EVENT_DETAIL_EVENT_FALLBACK: Column<BookingEventRow>[] = [
  eventCol('start_date'),
  eventCol('start_time_12_hour'),
  eventCol('end_time_12_hour'),
  eventCol('function_room_name'),
  eventCol('event_set'),
  eventCol('function_room_setup_name'),
  eventCol('expected_attendance'),
  eventCol('guaranteed_attendance'),
  eventCol('event_classification_name'),
  eventCol('item_count'),
];

export const EVENT_DETAIL_ITEMS_FALLBACK: Column<BookingEventItemFullRow>[] = [
  itemCol('beo_section'),
  itemCol('item_name'),
  itemCol('description'),
  itemCol('item_type'),
  itemCol('actual_quantity'),
  itemCol('booked_quantity'),
  itemCol('unit_price'),
  itemCol('service_start_time'),
  itemCol('service_end_time'),
  itemCol('synced_at'),
];

export function getEventDetailEventColumnDefs(): TableViewRegistryEntry<BookingEventRow> {
  return EVENT_DETAIL_EVENT_DEFS;
}

export function getEventDetailItemsColumnDefs(): TableViewRegistryEntry<BookingEventItemFullRow> {
  return EVENT_DETAIL_ITEMS_DEFS;
}
