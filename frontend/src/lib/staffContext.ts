import {
  canActOnNotifications,
  canManageNotificationTypes,
  canReviewExternalUsers,
  canViewClients,
  canViewNotifications,
} from '@/lib/hasPortalPermission';
import type { LoggedInUser } from '@/store/userSlice';

/** @deprecated — use useStaffPrefix() from StaffPrefixContext instead. */
export type StaffWorkspace = 'cs' | 'manage';

/** @deprecated — use basePath from StaffPrefixContext instead. */
export type StaffPrefix = string;

/** Extract url_prefix from profile, fallback to path detection. */
export function resolvePrefix(profile: LoggedInUser | null | undefined, pathname?: string): string {
  if (profile?.url_prefix) return profile.url_prefix;
  if (pathname) {
    const m = pathname.match(/^\/([a-z0-9-]+)\//);
    if (m) return m[1];
  }
  return 'cs';
}

export function staffSettingsPath(basePath: string, section: string, subPath?: string): string {
  const base = `${basePath}/settings/${section}`;
  return subPath ? `${base}/${subPath}` : base;
}

export function staffUserApprovalDetailPath(basePath: string, externalUserId: number): string {
  return `${basePath}/user-approvals/${externalUserId}`;
}

export function staffUserApprovalsPath(basePath: string): string {
  return `${basePath}/user-approvals`;
}

/** Neutral `/settings/...` → prefix-based path (for redirects). */
export function resolvePrefixedSettingsPath(
  profile: LoggedInUser | null | undefined,
  neutralPath: string,
): string {
  const prefix = resolvePrefix(profile);
  if (neutralPath.startsWith('/settings')) {
    return `/${prefix}${neutralPath}`;
  }
  return neutralPath;
}

export type StaffCapabilities = {
  canViewNotifications: boolean;
  canActOnNotifications: boolean;
  canManageNotificationTypes: boolean;
  canReviewExternalUsers: boolean;
  canViewClients: boolean;
};

export function staffCapabilities(
  keys: string[] | undefined,
): StaffCapabilities {
  return {
    canViewNotifications: canViewNotifications(keys),
    canActOnNotifications: canActOnNotifications(keys),
    canManageNotificationTypes: canManageNotificationTypes(keys),
    canReviewExternalUsers: canReviewExternalUsers(keys),
    canViewClients: canViewClients(keys),
  };
}
