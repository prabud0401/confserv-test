import { PORTAL_PERMISSION_CATALOG } from '@/features/internal/users/portalPermissionCatalog';
import type { LoggedInUser } from '@/store/userSlice';

export type WorkspaceId = 'client' | 'cs' | 'manage';

export type WorkspaceAccess = Record<WorkspaceId, boolean>;

/** Top-level workspaces shown on `/confserv` hub. */
export const WORKSPACE_META: Record<
  WorkspaceId,
  { permissionKey: string; prefix: string; label: string }
> = {
  client: { permissionKey: 'workspace.client', prefix: 'client.', label: 'Client Portal' },
  cs: { permissionKey: 'workspace.cs', prefix: 'cs.', label: 'Conference Services' },
  manage: { permissionKey: 'workspace.manage', prefix: 'manage.', label: 'Management' },
};

export function getPermissionKeys(profile: LoggedInUser | null | undefined): string[] {
  return profile?.permission_keys ?? [];
}

/** Workspace access from explicit `workspace.*` or any page key in that area. */
export function getWorkspaceAccess(keys: string[]): WorkspaceAccess {
  const set = new Set(keys);
  const has = (id: WorkspaceId) => {
    const m = WORKSPACE_META[id];
    if (set.has(m.permissionKey)) return true;
    return keys.some((k) => k.startsWith(m.prefix));
  };
  return {
    client: has('client'),
    cs: has('cs'),
    manage: has('manage'),
  };
}

export function accessibleWorkspaceCount(access: WorkspaceAccess): number {
  return (['client', 'cs', 'manage'] as WorkspaceId[]).filter((w) => access[w]).length;
}

/** Hub only when user has all three workspaces and no role landing page is configured. */
export function shouldShowWorkspaceHub(profile: LoggedInUser | null | undefined): boolean {
  const keys = getPermissionKeys(profile);
  if (keys.length === 0) return true;
  if (profile?.url_prefix && profile?.landing_permission_key) return false;
  const access = getWorkspaceAccess(keys);
  return accessibleWorkspaceCount(access) === 3;
}

/**
 * After login: role landing page under the user's url_prefix.
 * Falls back to /<prefix>/bookings, then /confserv hub.
 */
export function resolvePostLoginPath(profile: LoggedInUser | null | undefined): string {
  const keys = getPermissionKeys(profile);
  if (keys.length === 0) return '/confserv';

  const prefix = profile?.url_prefix;
  if (!prefix) return '/confserv';

  const landingKey = profile?.landing_permission_key;
  if (landingKey) {
    const slug = PORTAL_PERMISSION_CATALOG.find((c) => c.key === landingKey)?.pageSlug;
    if (slug) return `/${prefix}/${slug}`;
  }

  const firstNav = PORTAL_PERMISSION_CATALOG.find((c) => c.pageSlug && c.navIcon && keys.includes(c.key));
  if (firstNav?.pageSlug) return `/${prefix}/${firstNav.pageSlug}`;

  return '/confserv';
}
