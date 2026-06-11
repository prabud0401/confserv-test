import { useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { CsBookingsListProvider } from '@/contexts/CsBookingsListContext';
import AppShell, { type NavSection } from '@/components/shell/AppShell';
import SidebarPropertyFilter from '@/components/shell/SidebarPropertyFilter';
import { useRefreshPortalProfile } from '@/hooks/useRefreshPortalProfile';
import { settingsMainTablesBreadcrumb } from '@/features/settings/mainTablesConfig';

const CS_SECTIONS: NavSection[] = [
  { label: 'MAIN', items: [
    { k: 'bookings', label: 'Bookings', ic: 'Calendar' },
    { k: 'inbox', label: 'Inbox', ic: 'Inbox', badge: 16 },
    { k: 'dashboard', label: 'Dashboard', ic: 'Table' },
  ]},
  { label: 'MANAGE', items: [
    { k: 'clients', label: 'Clients', ic: 'Users' },
    { k: 'calendar', label: 'Calendar', ic: 'Calendar' },
  ]},
  { label: 'TOOLS', items: [
    { k: 'reports', label: 'Reports', ic: 'FileText' },
  ]},
  { label: 'ADMIN', items: [
    { k: 'settings', label: 'Settings', ic: 'Settings' },
  ]},
];

function csNavKey(pathname: string): string {
  if (pathname.startsWith('/cs/settings')) return 'settings';
  if (pathname.startsWith('/cs/bookings')) return 'bookings';
  if (pathname.startsWith('/cs/inbox') || pathname === '/cs') return 'inbox';
  if (pathname.startsWith('/cs/dashboard')) return 'dashboard';
  if (pathname.startsWith('/cs/clients')) return 'clients';
  if (pathname.startsWith('/cs/calendar')) return 'calendar';
  if (pathname.startsWith('/cs/reports')) return 'reports';
  return 'bookings';
}

function csNavPath(itemKey: string): string {
  if (itemKey === 'bookings') return '/cs/bookings';
  if (itemKey === 'inbox') return '/cs/inbox';
  if (itemKey === 'settings') return '/settings/table-columns';
  return `/cs/${itemKey}`;
}

function csHeaderBreadcrumb(pathname: string, search = '') {
  if (pathname.startsWith('/cs/settings/table-columns')) {
    return settingsMainTablesBreadcrumb(search);
  }
  if (pathname.startsWith('/cs/settings/property')) {
    const merge = pathname.includes('/merge-items');
    const catalog = pathname.includes('/catalog-items');
    const sections = pathname.includes('/sections');
    const subLabel = merge
      ? 'Merge items'
      : catalog
        ? 'Catalog items'
        : sections
          ? 'Document sections'
          : null;
    return [
      { label: 'Settings', to: '/cs/settings/table-columns', scale: 1 },
      { label: 'Property', to: '/cs/settings/property', scale: 0.8 },
      ...(subLabel ? [{ label: subLabel, scale: 0.65 }] : []),
    ];
  }
  if (pathname.startsWith('/cs/settings/delphi-sync')) {
    return [
      { label: 'Settings', to: '/cs/settings/table-columns', scale: 1 },
      { label: 'Delphi sync', scale: 0.8 },
    ];
  }
  if (pathname.startsWith('/cs/settings/profile')) {
    return [
      { label: 'Settings', to: '/cs/settings/table-columns', scale: 1 },
      { label: 'Profile', to: '/cs/settings/profile', scale: 0.8 },
    ];
  }
  if (pathname.startsWith('/cs/settings/user-approvals')) {
    const detail = pathname.match(/\/user-approvals\/(\d+)/);
    return [
      { label: 'Settings', to: '/cs/settings/table-columns', scale: 1 },
      { label: 'User approvals', to: '/cs/settings/user-approvals', scale: 0.8 },
      ...(detail ? [{ label: 'Review', scale: 0.65 }] : []),
    ];
  }
  return null;
}

function csHeaderTitle(pathname: string, _search = ''): string {
  if (pathname.startsWith('/cs/settings')) return 'Settings';
  if (pathname.match(/^\/cs\/bookings\/\d+/)) return 'Bookings';
  if (pathname.startsWith('/cs/bookings')) return 'Bookings';
  if (pathname.startsWith('/cs/inbox')) return 'Inbox';
  if (pathname.startsWith('/cs/dashboard')) return 'Dashboard';
  if (pathname.startsWith('/cs/clients')) return 'Clients';
  if (pathname.startsWith('/cs/calendar')) return 'Calendar';
  if (pathname.startsWith('/cs/reports')) return 'Reports';
  return 'Bookings';
}

function CSPropertyFooter() {
  const { sidebarCollapsed: collapsed } = useTheme();
  if (collapsed) return null;
  return <SidebarPropertyFilter />;
}

export default function AdminLayout() {
  const refreshProfile = useRefreshPortalProfile();
  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  return (
    <CsBookingsListProvider>
      <AppShell
        basePath="/cs"
        sidebar={{
          sections: CS_SECTIONS,
          activeKeyFn: csNavKey,
          navPathFn: csNavPath,
          footer: <CSPropertyFooter />,
        }}
        header={{
          titleFn: csHeaderTitle,
          breadcrumbFn: csHeaderBreadcrumb,
          backPath: '/cs/bookings',
          detailRegex: /^\/cs\/bookings\/(?:events\/\d+(?:\/events\/\d+)?|\d+)/,
          showSync: true,
        }}
      />
    </CsBookingsListProvider>
  );
}
