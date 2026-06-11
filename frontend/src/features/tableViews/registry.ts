import type { Column } from '@/components/internal/ui';
import { getAdminBookingColumnDefs } from '@/features/bookings/bookingMirrorColumns';
import {
  getBookingDetailBookingColumnDefs,
  getBookingDetailEventColumnDefs,
  getBookingDetailJobColumnDefs,
} from '@/features/bookings/bookingDetailSectionColumns';
import {
  getEventDetailEventColumnDefs,
  getEventDetailItemsColumnDefs,
} from '@/features/bookings/eventDetailSectionColumns';
import { getAdminInboxColumnDefs } from '@/features/inbox/inboxColumns';
import { getAdminClientsColumnDefs } from '@/features/externalUsers/externalUserColumns';

export type TableViewRegistryEntry<T = unknown> = Record<string, Column<T>>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const REGISTRY: Record<string, TableViewRegistryEntry<any>> = {
  'admin.bookings': getAdminBookingColumnDefs(),
  'admin.booking_detail.job': getBookingDetailJobColumnDefs(),
  'admin.booking_detail.booking': getBookingDetailBookingColumnDefs(),
  'admin.booking_detail.events': getBookingDetailEventColumnDefs(),
  'admin.event_detail.event': getEventDetailEventColumnDefs(),
  'admin.event_detail.items': getEventDetailItemsColumnDefs(),
  'admin.inbox': getAdminInboxColumnDefs(),
  'admin.clients': getAdminClientsColumnDefs(),
};

export function getTableViewColumnRegistry<T = unknown>(viewKey: string): TableViewRegistryEntry<T> | null {
  const reg = REGISTRY[viewKey];
  return reg ? (reg as TableViewRegistryEntry<T>) : null;
}

export function buildColumnsFromOrder<T>(
  viewKey: string,
  effectiveOrder: string[],
): Column<T>[] {
  const reg = getTableViewColumnRegistry<T>(viewKey);
  if (!reg) return [];
  const cols: Column<T>[] = [];
  for (const key of effectiveOrder) {
    const col = reg[key];
    if (col) cols.push(col);
  }
  return cols;
}

export const REGISTERED_TABLE_VIEW_KEYS = Object.keys(REGISTRY);
