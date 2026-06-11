export type BookingEventsViewMode = 'event-list' | 'workspace';

export const BOOKING_EVENTS_VIEW_MODE_KEY = 'confserv_booking_events_view_mode_v1';

export const BOOKING_EVENTS_VIEW_MODES: {
  id: BookingEventsViewMode;
  label: string;
  title: string;
}[] = [
  {
    id: 'event-list',
    label: 'Table',
    title: 'Table view — events list with drill-down detail',
  },
  {
    id: 'workspace',
    label: 'Workspace',
    title: 'Workspace view — agenda, BEO fields, and source context',
  },
];

export function loadBookingEventsViewMode(): BookingEventsViewMode {
  try {
    const raw = localStorage.getItem(BOOKING_EVENTS_VIEW_MODE_KEY);
    if (raw === 'workspace' || raw === 'event-list') return raw;
  } catch {
    /* ignore */
  }
  return 'event-list';
}

export function saveBookingEventsViewMode(mode: BookingEventsViewMode): void {
  localStorage.setItem(BOOKING_EVENTS_VIEW_MODE_KEY, mode);
}
