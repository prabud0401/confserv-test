import type { StaffBreadcrumbItem } from '@/lib/staffBreadcrumb';

/** Main table column settings tabs (CS Settings → Main tables). */
export type MainTableTabId = 'bookings' | 'events-list' | 'event-detail' | 'inbox' | 'clients';

export type BookingDetailSection = {
  id: string;
  label: string;
  viewKey: string;
};

export type MainTableTab = {
  id: MainTableTabId;
  label: string;
  headerTitle: string;
  /** Single-table editor (Booking table, etc.) */
  viewKey?: string;
  /** Multi-section editor (Events list page) */
  sections?: BookingDetailSection[];
  /** No DB catalog yet — show placeholder in editor */
  comingSoon?: boolean;
};

export const BOOKING_DETAIL_SECTIONS: BookingDetailSection[] = [
  { id: 'job', label: 'ConfServ job', viewKey: 'admin.booking_detail.job' },
  { id: 'booking', label: 'Booking details', viewKey: 'admin.booking_detail.booking' },
  { id: 'events', label: 'Events', viewKey: 'admin.booking_detail.events' },
];

export const EVENT_DETAIL_SECTIONS: BookingDetailSection[] = [
  { id: 'event', label: 'Event details', viewKey: 'admin.event_detail.event' },
  { id: 'items', label: 'Line items', viewKey: 'admin.event_detail.items' },
];

export const MAIN_TABLE_TABS: MainTableTab[] = [
  {
    id: 'bookings',
    label: 'Booking table',
    viewKey: 'admin.bookings',
    headerTitle: 'Booking Table',
  },
  {
    id: 'events-list',
    label: 'Events list',
    sections: BOOKING_DETAIL_SECTIONS,
    headerTitle: 'Events List',
  },
  {
    id: 'event-detail',
    label: 'Event detail',
    sections: EVENT_DETAIL_SECTIONS,
    headerTitle: 'Event Detail',
  },
  {
    id: 'inbox',
    label: 'Inbox table',
    viewKey: 'admin.inbox',
    headerTitle: 'Inbox Table',
  },
  {
    id: 'clients',
    label: 'Clients table',
    viewKey: 'admin.clients',
    headerTitle: 'Clients Table',
  },
];

export function mainTableTabFromParam(raw: string | null): MainTableTab {
  const found = MAIN_TABLE_TABS.find((t) => t.id === raw);
  return found ?? MAIN_TABLE_TABS[0];
}

/** @deprecated Use StaffBreadcrumbItem */
export type HeaderBreadcrumbSegment = StaffBreadcrumbItem & { scale?: number };

/** Settings → Main tables → {active tab}. */
export function settingsMainTablesBreadcrumb(search: string, basePath = ''): StaffBreadcrumbItem[] {
  const path = `${basePath}/settings/table-columns`;
  const tab = mainTableTabFromParam(new URLSearchParams(search).get('table'));
  const tableQs = search || '?table=bookings';
  return [
    { label: 'Settings', to: `${basePath}/settings` },
    { label: 'Main tables', to: `${path}${tableQs}` },
    { label: tab.label },
  ];
}
