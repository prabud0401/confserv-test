import React from 'react';
import { internalSectionTitle } from './internalSectionTitle';
import AppShell, { type NavSection } from '@/components/shell/AppShell';
import SidebarPropertyFilter, { useAutoSelectSingleProperty } from '@/components/shell/SidebarPropertyFilter';
import { useTheme } from '@/contexts/ThemeContext';

const MANAGE_SECTIONS: NavSection[] = [
  { label: 'DATA', items: [
    { k: 'jobs', label: 'CS Jobs', ic: 'Inbox' },
    { k: 'bookings', label: 'Bookings', ic: 'Calendar' },
    { k: 'properties', label: 'Properties', ic: 'FileText' },
    { k: 'rlm_delphi_field_mapping', label: 'Delphi Mapping', ic: 'FileText' },
    { k: 'users', label: 'User Access', ic: 'Users' },
  ]},
  { label: 'DATABASE', items: [
    { k: 'tables', label: 'DB Tables', ic: 'Database' },
  ]},
  { label: 'ADMIN', items: [
    { k: 'settings', label: 'Settings', ic: 'Settings' },
  ]},
];

function manageNavKey(pathname: string): string {
  if (pathname.startsWith('/manage/settings')) return 'settings';
  if (pathname.startsWith('/manage/tables')) return 'tables';
  if (pathname.startsWith('/manage/properties')) return 'properties';
  if (pathname.startsWith('/manage/rlm_delphi_field_mapping')) return 'rlm_delphi_field_mapping';
  if (pathname.startsWith('/manage/users')) return 'users';
  if (pathname.startsWith('/manage/bookings')) return 'bookings';
  if (pathname.startsWith('/manage/jobs')) return 'jobs';
  return 'jobs';
}

function manageNavPath(itemKey: string): string {
  if (itemKey === 'settings') return '/settings/user-approvals';
  return `/manage/${itemKey}`;
}

function manageHeaderTitle(pathname: string): string {
  if (pathname.startsWith('/manage/settings')) return 'Settings';
  return internalSectionTitle(pathname);
}

function ManagePropertyFooter() {
  const { sidebarCollapsed: collapsed } = useTheme();
  useAutoSelectSingleProperty();
  if (collapsed) return null;
  return <SidebarPropertyFilter />;
}

const InternalLayout: React.FC = () => (
      <AppShell
        basePath="/manage"
        sidebar={{
          sections: MANAGE_SECTIONS,
          activeKeyFn: manageNavKey,
          navPathFn: manageNavPath,
          footer: <ManagePropertyFooter />,
        }}
        header={{
          titleFn: manageHeaderTitle,
          detailRegex: /^\/manage\/(bookings\/\d+|properties\/\d+)/,
          backPath: '/manage/bookings',
          showSync: true,
        }}
      />
);

export default InternalLayout;
