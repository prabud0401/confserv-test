import {
  Columns3,
  User,
  Bell,
  Mail,
  Building2,
  FileText,
  Users,
  Database,
  RefreshCw,
} from 'lucide-react';
import type { SettingsNavItem } from './SettingsSidebar';
import { canManageNotificationTypes, canAccessDelphiSyncSettings, canAccessTableColumnSettings } from '@/lib/hasPortalPermission';
import { staffSettingsPath } from '@/lib/staffContext';

function hasKey(keys: string[], key: string): boolean {
  return keys.includes(key);
}

/** Build settings sidebar nav for any role prefix (single list — no separate manage tabs). */
export function buildStaffSettingsNav(
  basePath: string,
  permissionKeys?: string[],
): SettingsNavItem[] {
  const keys = permissionKeys ?? [];
  const items: SettingsNavItem[] = [];

  if (canAccessTableColumnSettings(keys)) {
    items.push({
      key: 'main-tables',
      label: 'Main tables',
      icon: Columns3,
      to: staffSettingsPath(basePath, 'table-columns'),
    });
  }
  if (canAccessDelphiSyncSettings(keys)) {
    items.push({
      key: 'delphi-sync',
      label: 'Delphi sync',
      icon: RefreshCw,
      to: staffSettingsPath(basePath, 'delphi-sync'),
    });
  }

  items.push({
    key: 'profile',
    label: 'Profile',
    icon: User,
    to: staffSettingsPath(basePath, 'profile'),
  });

  if (hasKey(keys, 'manage.properties')) {
    items.push({
      key: 'properties',
      label: 'Properties',
      icon: Building2,
      to: staffSettingsPath(basePath, 'properties'),
    });
  }
  if (hasKey(keys, 'manage.delphi_mapping')) {
    items.push({
      key: 'delphi-mapping',
      label: 'Delphi Mapping',
      icon: FileText,
      to: staffSettingsPath(basePath, 'delphi-mapping'),
    });
  }
  if (hasKey(keys, 'manage.users')) {
    items.push({
      key: 'users',
      label: 'User Access',
      icon: Users,
      to: staffSettingsPath(basePath, 'users'),
    });
  }
  if (hasKey(keys, 'manage.tables')) {
    items.push({
      key: 'db-tables',
      label: 'DB Tables',
      icon: Database,
      to: staffSettingsPath(basePath, 'tables'),
    });
  }

  if (canManageNotificationTypes(keys)) {
    items.push({
      key: 'notifications',
      label: 'Notifications',
      icon: Bell,
      to: staffSettingsPath(basePath, 'notifications'),
    });
    items.push({
      key: 'outbound-emails',
      label: 'Outbound emails',
      icon: Mail,
      to: staffSettingsPath(basePath, 'outbound-emails'),
    });
  }

  return items;
}

/** First settings path for a role (post-login settings landing). */
export function defaultStaffSettingsPath(
  basePath: string,
  permissionKeys?: string[],
): string {
  const nav = buildStaffSettingsNav(basePath, permissionKeys);
  return nav.find((i) => !i.soon)?.to ?? staffSettingsPath(basePath, 'profile');
}

export function isManageSettingsPath(pathname: string, basePath: string): boolean {
  const rel = pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
  return (
    rel.startsWith('/settings/properties') ||
    rel.startsWith('/settings/delphi-mapping') ||
    rel.startsWith('/settings/users') ||
    rel.startsWith('/settings/tables')
  );
}
