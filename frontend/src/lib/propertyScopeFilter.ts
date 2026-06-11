/** Filter rows by sidebar property selection (empty selection = all within scope). */
export function filterByPropertySelection<T>(
  items: T[],
  getPropertyName: (item: T) => string | null | undefined,
  selectedPropertyNames: string[],
  allowedPropertyNames: string[],
  isPropertyScoped: boolean,
): T[] {
  let list = items;
  if (isPropertyScoped && allowedPropertyNames.length > 0) {
    const allowed = new Set(allowedPropertyNames);
    list = list.filter((r) => {
      const n = getPropertyName(r);
      return n && allowed.has(n);
    });
  }
  if (selectedPropertyNames.length > 0) {
    const sel = new Set(selectedPropertyNames);
    list = list.filter((r) => {
      const n = getPropertyName(r);
      return n && sel.has(n);
    });
  }
  return list;
}

/** Top-bar label: selected names, or summary when none selected. */
export function propertyHeaderLabel(
  properties: { name: string }[],
  selectedPropertyNames: string[],
): string {
  if (selectedPropertyNames.length === 1) return selectedPropertyNames[0];
  if (selectedPropertyNames.length > 1) {
    return `${selectedPropertyNames.length} properties`;
  }
  if (properties.length === 0) return '—';
  if (properties.length === 1) return properties[0].name;
  return 'All properties';
}
