import { filterPropertyCatalogKeys } from '@/lib/propertyColumnVisibility';
import type { TableViewColumnMeta } from '@/services/tableViewsApi';

/** Full catalog order for the editor; new columns append unchecked unless default_visible. */
export function buildColumnEditorState(
  catalog: TableViewColumnMeta[],
  preference: { column_order?: string[]; hidden?: string[] } | null | undefined,
  hidePropertyColumn: boolean,
): { order: string[]; hidden: Set<string> } {
  const sorted = [...catalog].sort(
    (a, b) => a.default_order - b.default_order || a.column_key.localeCompare(b.column_key),
  );
  const allKeys = sorted.map((c) => c.column_key);
  const byKey = new Map(sorted.map((c) => [c.column_key, c]));

  let order: string[];
  const hidden = new Set<string>();

  const prefOrder = preference?.column_order?.filter((k) => allKeys.includes(k)) ?? [];
  const prefHidden = new Set(preference?.hidden?.filter((k) => allKeys.includes(k)) ?? []);

  if (prefOrder.length > 0) {
    order = [...prefOrder];
    for (const k of allKeys) {
      if (!order.includes(k)) order.push(k);
    }
    for (const k of prefHidden) hidden.add(k);
    for (const k of allKeys) {
      if (!prefOrder.includes(k)) {
        const col = byKey.get(k);
        if (col && !col.default_visible) hidden.add(k);
      }
    }
  } else {
    order = [...allKeys];
    for (const c of sorted) {
      if (!c.default_visible) hidden.add(c.column_key);
    }
  }

  order = filterPropertyCatalogKeys(order, hidePropertyColumn);
  if (hidePropertyColumn) hidden.add('property_name');

  return { order, hidden };
}
