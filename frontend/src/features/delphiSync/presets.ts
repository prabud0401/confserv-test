import { addDays, ymdLocal, formatUSDate } from '@/lib/dateFormat';

export const BOOKING_STATUS_SLUGS = ['prospect', 'definite', 'lost', 'turn_down'] as const;
export type BookingStatusSlug = (typeof BOOKING_STATUS_SLUGS)[number];

export type BookingsPresetId = 'all_property_bookings' | 'future_definites' | 'header_parity' | 'custom';

export type BookingsSyncBody = {
  status_filters: string[];
  arrival_start?: string;
  arrival_end?: string;
  booking_name_search?: string;
  property_salesforce_ids?: string[];
};

export type BookingsParamsState = {
  preset: BookingsPresetId;
  statusOn: Record<BookingStatusSlug, boolean>;
  arrivalStart: string;
  arrivalEnd: string;
  bookingNameSearch: string;
};

export function defaultBookingsParamsState(): BookingsParamsState {
  const today = new Date();
  return {
    preset: 'all_property_bookings',
    statusOn: { prospect: true, definite: true, lost: false, turn_down: false },
    arrivalStart: ymdLocal(today),
    arrivalEnd: '',
    bookingNameSearch: '',
  };
}

export function applyBookingsPreset(preset: BookingsPresetId, base?: Partial<BookingsParamsState>): BookingsParamsState {
  const today = new Date();
  if (preset === 'all_property_bookings') {
    return {
      ...defaultBookingsParamsState(),
      ...base,
      preset,
      statusOn: { prospect: true, definite: true, lost: false, turn_down: false },
      arrivalStart: ymdLocal(today),
      arrivalEnd: '',
      bookingNameSearch: '',
    };
  }
  if (preset === 'future_definites') {
    return {
      ...defaultBookingsParamsState(),
      ...base,
      preset,
      statusOn: { prospect: false, definite: true, lost: false, turn_down: false },
      arrivalStart: ymdLocal(today),
      arrivalEnd: ymdLocal(addDays(today, 365)),
      bookingNameSearch: '',
    };
  }
  if (preset === 'header_parity') {
    return {
      ...defaultBookingsParamsState(),
      ...base,
      preset,
      statusOn: { prospect: true, definite: true, lost: false, turn_down: false },
      arrivalStart: ymdLocal(today),
      arrivalEnd: ymdLocal(addDays(today, 7)),
      bookingNameSearch: '',
    };
  }
  return { ...defaultBookingsParamsState(), ...base, preset };
}

export function selectedStatusSlugs(statusOn: Record<BookingStatusSlug, boolean>): string[] {
  return BOOKING_STATUS_SLUGS.filter((k) => statusOn[k]);
}

/** Build POST body for sync-today. Omits arrival_end if empty (unbounded pull). */
export function buildBookingsSyncBody(
  state: BookingsParamsState,
  propertySalesforceIds?: string[],
): BookingsSyncBody {
  const slugs = selectedStatusSlugs(state.statusOn);
  const nameTrim = state.bookingNameSearch.trim();
  const propIds = (propertySalesforceIds ?? [])
    .map((id) => id.trim())
    .filter(Boolean);
  if (nameTrim) {
    const body: BookingsSyncBody = { status_filters: slugs, booking_name_search: nameTrim };
    if (propIds.length) body.property_salesforce_ids = propIds;
    return body;
  }
  const body: BookingsSyncBody = {
    status_filters: slugs,
    arrival_start: state.arrivalStart,
  };
  if (state.arrivalEnd) {
    body.arrival_end = state.arrivalEnd;
  }
  if (propIds.length) {
    body.property_salesforce_ids = propIds;
  }
  return body;
}

export function bookingsParamsSummary(
  state: BookingsParamsState,
  propertyLabel?: string,
): string {
  const slugs = selectedStatusSlugs(state.statusOn).join(', ') || '(none)';
  const nameTrim = state.bookingNameSearch.trim();
  const scope = propertyLabel ? ` · Property: ${propertyLabel}` : '';
  if (nameTrim) return `Status: ${slugs} · Name: ${nameTrim}${scope}`;
  const from = formatUSDate(state.arrivalStart);
  if (!state.arrivalEnd) return `Status: ${slugs} · Arrival from ${from} onward${scope}`;
  const to = formatUSDate(state.arrivalEnd);
  return `Status: ${slugs} · Arrival ${from} – ${to}${scope}`;
}
