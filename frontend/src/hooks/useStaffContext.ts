import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import type { SettingsNavItem } from '@/features/settings/SettingsSidebar';
import { buildStaffSettingsNav } from '@/features/settings/settingsNav';
import {
  staffSettingsPath,
  staffUserApprovalDetailPath,
  staffCapabilities,
} from '@/lib/staffContext';
import type { RootState } from '@/store';

export function useStaffContext() {
  const profile = useSelector((s: RootState) => s.user.profile);
  const { basePath, permissionKeys } = useStaffPrefix();
  const keys = permissionKeys;

  const caps = useMemo(() => staffCapabilities(keys), [keys]);

  const settingsNav: SettingsNavItem[] = useMemo(
    () => buildStaffSettingsNav(basePath, keys),
    [basePath, keys],
  );

  const paths = useMemo(
    () => ({
      profile: staffSettingsPath(basePath, 'profile'),
      userApprovals: `${basePath}/user-approvals`,
      clients: `${basePath}/clients`,
      userApprovalDetail: (id: number) => staffUserApprovalDetailPath(basePath, id),
      tableColumns: staffSettingsPath(basePath, 'table-columns'),
      property: staffSettingsPath(basePath, 'property'),
      notifications: staffSettingsPath(basePath, 'notifications'),
      outboundEmails: staffSettingsPath(basePath, 'outbound-emails'),
    }),
    [basePath],
  );

  return {
    profile,
    keys,
    prefix: basePath,
    basePath,
    paths,
    settingsNav,
    ...caps,
  };
}

export type StaffContextValue = ReturnType<typeof useStaffContext>;
