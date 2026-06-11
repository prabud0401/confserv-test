/** Portal RBAC helpers — keys from `permission_keys` on logged-in user profile. */

export function hasPortalPermission(
  keys: string[] | undefined,
  required: string,
  altKeys: string[] = [],
): boolean {
  const set = new Set(keys ?? []);
  if (set.has(required)) return true;
  return altKeys.some((k) => set.has(k));
}

export function canViewNotifications(keys: string[] | undefined): boolean {
  return hasPortalPermission(keys, 'cs.notifications.view', [
    'workspace.cs',
    'manage.notifications',
  ]);
}

export function canActOnNotifications(keys: string[] | undefined): boolean {
  return hasPortalPermission(keys, 'cs.notifications.act', ['manage.notifications']);
}

export function canManageNotificationTypes(keys: string[] | undefined): boolean {
  return hasPortalPermission(keys, 'manage.notifications', ['manage.users']);
}

/** Review / approve Delphi external users — prefix-agnostic. */
export function canReviewExternalUsers(keys: string[] | undefined): boolean {
  return hasPortalPermission(keys, 'cs.user_approvals', [
    'manage.user_approvals',
    'manage.users',
    'workspace.cs',
  ]);
}

/** CS property settings — catalog visibility, sections, property details. */
export function canAccessPropertySettings(keys: string[] | undefined): boolean {
  return hasPortalPermission(keys, 'cs.settings.property', ['cs.settings', 'workspace.cs', 'manage.users']);
}

/** Delphi sync control plane settings. */
export function canAccessDelphiSyncSettings(keys: string[] | undefined): boolean {
  return hasPortalPermission(keys, 'cs.settings.delphi_sync', ['cs.settings', 'workspace.cs', 'manage.users']);
}

/** Main table column settings. */
export function canAccessTableColumnSettings(keys: string[] | undefined): boolean {
  return hasPortalPermission(keys, 'cs.settings', ['workspace.cs', 'manage.users']);
}

/** Read client contacts list (approve still requires canReviewExternalUsers). */
export function canViewClients(keys: string[] | undefined): boolean {
  return hasPortalPermission(keys, 'cs.clients', [
    'cs.user_approvals',
    'manage.user_approvals',
    'manage.users',
    'workspace.cs',
  ]);
}
