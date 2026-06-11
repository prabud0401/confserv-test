/** Staff portal header breadcrumb item (shared across CS / Manage). */
export type StaffBreadcrumbItem = {
  label: string;
  to?: string;
};

/** Prefix crumbs with selected property name(s). */
export function withPropertyBreadcrumb(
  propertyLabel: string,
  crumbs: StaffBreadcrumbItem[],
): StaffBreadcrumbItem[] {
  if (!propertyLabel || propertyLabel === '—') return crumbs;
  return [{ label: propertyLabel }, ...crumbs];
}
