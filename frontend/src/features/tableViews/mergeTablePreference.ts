import type { TableViewColumnMeta } from '@/services/tableViewsApi';

export type TableViewPreferenceJson = {
  column_order?: string[];
  hidden?: string[];
  page_size?: number;
};

/** Mirror backend merge.py — visible column keys in display order. */
export function mergeTablePreference(
  catalog: TableViewColumnMeta[],
  preference: TableViewPreferenceJson | null | undefined,
): string[] {
  if (!catalog.length) return [];

  const byKey = new Map(catalog.map((c) => [c.column_key, c]));
  const defaultOrder = [...catalog].sort(
    (a, b) => a.default_order - b.default_order || a.column_key.localeCompare(b.column_key),
  );

  let order: string[];
  let hidden: Set<string>;

  if (preference) {
    order = (preference.column_order ?? []).filter((k) => byKey.has(k));
    hidden = new Set((preference.hidden ?? []).filter((k) => byKey.has(k)));
  } else {
    order = defaultOrder.filter((c) => c.default_visible).map((c) => c.column_key);
    hidden = new Set(catalog.filter((c) => !c.default_visible).map((c) => c.column_key));
  }

  for (const c of catalog) {
    if (!order.includes(c.column_key)) order.push(c.column_key);
  }

  const locked = new Set(catalog.filter((c) => c.is_locked).map((c) => c.column_key));
  const effective: string[] = [];
  const seen = new Set<string>();

  for (const key of order) {
    if (seen.has(key)) continue;
    const col = byKey.get(key);
    if (!col) continue;
    if (hidden.has(key) && !locked.has(key)) continue;
    effective.push(key);
    seen.add(key);
  }

  const lockedSorted = [...locked].sort((a, b) => {
    const ao = byKey.get(a)?.default_order ?? 0;
    const bo = byKey.get(b)?.default_order ?? 0;
    return ao - bo;
  });
  for (const key of lockedSorted) {
    if (!seen.has(key)) {
      effective.unshift(key);
      seen.add(key);
    }
  }

  if (byKey.has('_row_num') && !effective.includes('_row_num')) {
    effective.unshift('_row_num');
  }

  return effective;
}
