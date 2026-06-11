import type { Column } from './AdminTable';

export type ColumnFiltersState = Record<string, Set<string>>;

export function getDefaultFilterText<T>(row: T, col: Column<T>): string {
  const v = (row as Record<string, unknown>)[col.key];
  if (v == null || v === '') return '(Blank)';
  return String(v).trim();
}

/** Unique display values for a column (from full dataset). */
export function buildColumnUniqueValues<T>(
  rows: T[],
  col: Column<T>,
  getFilterText: (row: T, col: Column<T>) => string,
  limit = 200,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const row of rows) {
    const t = getFilterText(row, col);
    if (seen.has(t)) continue;
    seen.add(t);
    out.push(t);
    if (out.length >= limit) break;
  }
  return out.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function isColumnFilterActive(filters: ColumnFiltersState, key: string): boolean {
  const s = filters[key];
  return s != null && s.size > 0;
}

export function applyColumnFilters<T>(
  rows: T[],
  columns: Column<T>[],
  filters: ColumnFiltersState,
  getFilterText: (row: T, col: Column<T>) => string,
): T[] {
  const active = columns.filter((c) => isColumnFilterActive(filters, c.key));
  if (active.length === 0) return rows;
  return rows.filter((row) =>
    active.every((col) => {
      const allowed = filters[col.key]!;
      return allowed.has(getFilterText(row, col));
    }),
  );
}

/** Reorder only unlocked middle columns; locked/pinned/fixed keys stay in place. */
export function reorderColumnKeysRespectingLocks(
  currentKeys: string[],
  activeId: string,
  overId: string,
  lockedKeys: Set<string>,
  pinnedKeys: Set<string>,
  fixedStartKeys: Set<string>,
): string[] {
  const movable = currentKeys.filter(
    (k) => !pinnedKeys.has(k) && !fixedStartKeys.has(k) && !lockedKeys.has(k),
  );
  if (!movable.includes(activeId) || !movable.includes(overId)) return currentKeys;
  const reordered = reorderColumnKeys(movable, activeId, overId, new Set(), new Set());
  let mi = 0;
  return currentKeys.map((k) => {
    if (pinnedKeys.has(k) || fixedStartKeys.has(k) || lockedKeys.has(k)) return k;
    return reordered[mi++] ?? k;
  });
}

export function reorderColumnKeys(
  keys: string[],
  activeId: string,
  overId: string,
  pinnedKeys: Set<string>,
  fixedStartKeys: Set<string> = new Set(),
): string[] {
  if (
    activeId === overId ||
    pinnedKeys.has(activeId) ||
    pinnedKeys.has(overId) ||
    fixedStartKeys.has(activeId) ||
    fixedStartKeys.has(overId)
  ) {
    return keys;
  }
  const movable = keys.filter((k) => !pinnedKeys.has(k) && !fixedStartKeys.has(k));
  const oldIdx = movable.indexOf(activeId);
  const newIdx = movable.indexOf(overId);
  if (oldIdx < 0 || newIdx < 0) return keys;
  const next = [...movable];
  const [removed] = next.splice(oldIdx, 1);
  next.splice(newIdx, 0, removed);
  const fixed = keys.filter((k) => fixedStartKeys.has(k));
  const pinned = keys.filter((k) => pinnedKeys.has(k));
  return [
    ...fixed,
    ...next,
    ...pinned.filter((k) => !fixed.includes(k) && !next.includes(k)),
  ];
}
