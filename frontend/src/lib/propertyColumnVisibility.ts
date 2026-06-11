import type { Column } from '@/components/internal/ui';

/** Table column keys that duplicate the sidebar when the user has one property. */
export const PROPERTY_TABLE_COLUMN_KEYS = new Set(['property_name', 'mirror_property_id']);

const PROPERTY_NAME_KEY = 'property_name';
const BOOKING_NAME_KEY = 'booking_name';

/** Hide property in list tables when RBAC is single-property or exactly one property is selected. */
export function hidePropertyColumnInList(
  rbacHide: boolean,
  selectedPropertyNames: string[],
): boolean {
  return rbacHide || selectedPropertyNames.length === 1;
}

export function withoutPropertyTableColumns<T>(
  columns: Column<T>[],
  hide: boolean,
): Column<T>[] {
  if (!hide) return columns;
  return columns.filter((c) => !PROPERTY_TABLE_COLUMN_KEYS.has(String(c.key)));
}

/** Keep property_name visible and immediately after booking_name (multi-property list view). */
export function placePropertyColumnAfterBooking<T>(
  columns: Column<T>[],
  propertyColumn?: Column<T>,
): Column<T>[] {
  let propCol = columns.find((c) => c.key === PROPERTY_NAME_KEY);
  if (!propCol) {
    if (!propertyColumn) return columns;
    propCol = propertyColumn;
  }

  const rest = columns.filter((c) => c.key !== PROPERTY_NAME_KEY);
  const bookingIdx = rest.findIndex((c) => c.key === BOOKING_NAME_KEY);
  if (bookingIdx === -1) return [...rest, propCol];

  const next = [...rest];
  next.splice(bookingIdx + 1, 0, propCol);
  return next;
}

export function withoutPropertyInfoRows<T extends { label: string }>(
  items: T[],
  hide: boolean,
): T[] {
  if (!hide) return items;
  return items.filter((i) => i.label !== 'Property' && i.label !== 'Property ID');
}

export function filterPropertyCatalogKeys(keys: string[], hide: boolean): string[] {
  if (!hide) return keys;
  return keys.filter((k) => k !== 'property_name');
}
