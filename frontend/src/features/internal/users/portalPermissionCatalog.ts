/**
 * Canonical portal permission catalogue — mirrors CS + Manage nav sections.
 * DB keys must match `python manage.py seed_portal_permissions`.
 *
 * `pageSlug` is the relative path segment under `/:prefix/`.
 * `navIcon` is a lucide-react icon name for sidebar rendering.
 * `navSection` groups items into sidebar sections.
 */
export type PortalPermissionDef = {
  key: string;
  label: string;
  description: string;
  category: 'Workspaces' | 'Conference Services' | 'Notifications' | 'Management';
  sort_order: number;
  /** Relative page slug under /:prefix/ (e.g. 'bookings', 'settings/table-columns'). Omit for non-navigable. */
  pageSlug?: string;
  /** Sidebar icon name from lucide-react. */
  navIcon?: string;
  /** Sidebar section label. */
  navSection?: string;
};

/** Stable component id shown in Role Manager (one permission = one component). */
export function permissionComponentId(key: string): string {
  return key;
}

/**
 * Resolve the absolute route for a permission key given a role prefix.
 * Returns undefined for non-navigable permissions.
 */
export function permissionRoute(key: string, prefix: string): string | undefined {
  const def = PORTAL_PERMISSION_CATALOG.find((c) => c.key === key);
  if (!def?.pageSlug) return undefined;
  if (key === 'workspace.client') return '/client';
  return `/${prefix}/${def.pageSlug}`;
}

export const PORTAL_PERMISSION_CATALOG: PortalPermissionDef[] = [
  // Workspaces (hub visibility — not sidebar nav)
  { key: 'workspace.client', label: 'Client Portal', description: 'Customer-facing BEO workspace', category: 'Workspaces', sort_order: 1, pageSlug: 'client' },
  { key: 'workspace.cs', label: 'Conference Services', description: 'CS operator workspace', category: 'Workspaces', sort_order: 2 },
  { key: 'workspace.manage', label: 'Management', description: 'Delphi mirror and admin tools', category: 'Workspaces', sort_order: 3 },

  // Conference Services pages — sidebar order: MAIN → INSIGHTS → MANAGE → ADMIN
  { key: 'cs.bookings', label: 'Bookings', description: 'Booking list and detail workspace', category: 'Conference Services', sort_order: 10, pageSlug: 'bookings', navIcon: 'Table', navSection: 'MAIN' },
  { key: 'cs.inbox', label: 'Inbox', description: 'Job queue and BEO workflow', category: 'Conference Services', sort_order: 20, pageSlug: 'inbox', navIcon: 'Inbox', navSection: 'MAIN' },
  { key: 'cs.calendar', label: 'Calendar', description: 'Calendar view (planned)', category: 'Conference Services', sort_order: 30, pageSlug: 'calendar', navIcon: 'Calendar', navSection: 'MAIN' },
  { key: 'cs.dashboard', label: 'Dashboard', description: 'Overview dashboard', category: 'Conference Services', sort_order: 40, pageSlug: 'dashboard', navIcon: 'LayoutDashboard', navSection: 'INSIGHTS' },
  { key: 'cs.reports', label: 'Reports', description: 'Reports (planned)', category: 'Conference Services', sort_order: 50, pageSlug: 'reports', navIcon: 'FileText', navSection: 'INSIGHTS' },
  { key: 'cs.clients', label: 'Clients', description: 'Client contacts from Delphi bookings', category: 'Conference Services', sort_order: 60, pageSlug: 'clients', navIcon: 'Users', navSection: 'MANAGE' },
  { key: 'cs.user_approvals', label: 'CS', description: 'Review and approve Delphi staff users pending portal access', category: 'Conference Services', sort_order: 61, pageSlug: 'user-approvals', navIcon: 'UserCheck', navSection: 'MANAGE' },
  { key: 'cs.settings', label: 'Settings', description: 'Main table columns and settings hub', category: 'Conference Services', sort_order: 70, pageSlug: 'settings/table-columns', navIcon: 'Settings', navSection: 'ADMIN' },
  { key: 'cs.settings.property', label: 'Property', description: 'Property details, catalog items, and document sections', category: 'Conference Services', sort_order: 71, pageSlug: 'property', navIcon: 'Building2', navSection: 'ADMIN' },
  { key: 'cs.settings.delphi_sync', label: 'Delphi sync', description: 'Delphi mirror pulls and booking sync parameters', category: 'Conference Services', sort_order: 72, pageSlug: 'settings/delphi-sync' },

  // Notifications (bell + templates — not sidebar pages)
  { key: 'cs.notifications.view', label: 'View notifications', description: 'See bell inbox and open alerts', category: 'Notifications', sort_order: 80 },
  { key: 'cs.notifications.act', label: 'Act on notifications', description: 'Resolve, dismiss, and create alerts', category: 'Notifications', sort_order: 81 },
  { key: 'manage.notifications', label: 'Notification settings', description: 'Edit notification types, titles, and message templates', category: 'Notifications', sort_order: 170 },

  // Management pages
  { key: 'manage.bookings', label: 'Bookings (manage)', description: 'Full mirror bookings table — same route as cs.bookings', category: 'Management', sort_order: 120, pageSlug: 'bookings' },
  { key: 'manage.properties', label: 'Properties', description: 'Property catalogue and templates', category: 'Management', sort_order: 130, pageSlug: 'properties' },
  { key: 'manage.delphi_mapping', label: 'Delphi Mapping', description: 'RLM Delphi field mapping', category: 'Management', sort_order: 140, pageSlug: 'delphi-mapping' },
  { key: 'manage.users', label: 'User Access', description: 'Users, properties, page permissions', category: 'Management', sort_order: 150, pageSlug: 'users' },
  { key: 'manage.user_approvals', label: 'CS', description: 'Review and approve Delphi staff users pending portal access', category: 'Management', sort_order: 151, pageSlug: 'user-approvals', navIcon: 'UserCheck', navSection: 'MANAGE' },
  { key: 'manage.tables', label: 'DB Tables', description: 'Database table browser', category: 'Management', sort_order: 160, pageSlug: 'tables' },
];
