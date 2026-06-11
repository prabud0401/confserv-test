import { useEffect, useMemo } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTheme } from '@/contexts/ThemeContext';
import { CsBookingsListProvider } from '@/contexts/CsBookingsListContext';
import { PropertySettingsToolbarProvider } from '@/contexts/PropertySettingsToolbarContext';
import { ExternalUserPageProvider } from '@/contexts/ExternalUserPageContext';
import { StaffPrefixProvider } from '@/contexts/StaffPrefixContext';
import { InitiatePortalLinkProvider } from '@/contexts/InitiatePortalLinkContext';
import AppShell, { type NavSection } from '@/components/shell/AppShell';
import SidebarPropertyFilter, { useAutoSelectSingleProperty } from '@/components/shell/SidebarPropertyFilter';
import { useRefreshPortalProfile } from '@/hooks/useRefreshPortalProfile';
import { settingsMainTablesBreadcrumb } from '@/features/settings/mainTablesConfig';
import type { StaffBreadcrumbItem } from '@/lib/staffBreadcrumb';
import { PORTAL_PERMISSION_CATALOG } from '@/features/internal/users/portalPermissionCatalog';
import type { RootState } from '@/store';

const NAV_SECTION_ORDER = ['MAIN', 'INSIGHTS', 'MANAGE', 'ADMIN', 'DATA'];
const EMPTY_PERMISSION_KEYS: string[] = [];

function buildNavSections(permissionKeys: string[]): NavSection[] {
  const kSet = new Set(permissionKeys);
  const sectionMap = new Map<string, NavSection>();
  /** One sidebar item per route slug (cs.bookings + manage.bookings → single Bookings). */
  const seenPageKeys = new Set<string>();

  const navPerms = PORTAL_PERMISSION_CATALOG.filter(
    (p) => p.navIcon && p.navSection && p.pageSlug,
  ).sort((a, b) => a.sort_order - b.sort_order);

  for (const perm of navPerms) {
    if (!kSet.has(perm.key)) continue;

    const pageKey = perm.pageSlug!.split('/')[0];
    if (seenPageKeys.has(pageKey)) continue;
    seenPageKeys.add(pageKey);

    let sec = sectionMap.get(perm.navSection!);
    if (!sec) {
      sec = { label: perm.navSection!, items: [] };
      sectionMap.set(perm.navSection!, sec);
    }
    sec.items.push({ k: pageKey, label: perm.label, ic: perm.navIcon! });
  }

  return NAV_SECTION_ORDER.map((label) => sectionMap.get(label)).filter(
    (s): s is NavSection => s != null && s.items.length > 0,
  );
}

function staffNavKey(basePath: string, sections: NavSection[]) {
  return (pathname: string): string => {
    const rel = pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
    if (rel.startsWith('/property')) return 'property';
    if (rel.startsWith('/settings')) return 'settings';
    for (const sec of sections) {
      for (const item of sec.items) {
        if (rel.startsWith(`/${item.k}`)) return item.k;
      }
    }
    return sections[0]?.items[0]?.k ?? '';
  };
}

function staffNavPath(basePath: string) {
  return (itemKey: string): string => {
    if (itemKey === 'settings') return `${basePath}/settings`;
    return `${basePath}/${itemKey}`;
  };
}

function staffHeaderTitle(basePath: string) {
  return (pathname: string): string => {
    const rel = pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
    if (rel.startsWith('/property')) return 'Property';
    if (rel.startsWith('/settings')) return 'Settings';
    if (rel.match(/^\/bookings/)) return 'Bookings';
    if (rel.startsWith('/inbox')) return 'Inbox';
    if (rel.startsWith('/dashboard')) return 'Dashboard';
    if (rel.startsWith('/clients')) return 'Clients';
    if (rel.startsWith('/user-approvals')) return 'CS';
    if (rel.startsWith('/calendar')) return 'Calendar';
    if (rel.startsWith('/reports')) return 'Reports';
    if (rel.startsWith('/properties')) return 'Properties';
    if (rel.startsWith('/rlm_delphi_field_mapping')) return 'Delphi Mapping';
    if (rel.startsWith('/users')) return 'User Access';
    if (rel.startsWith('/tables')) return 'DB Tables';
    return 'Bookings';
  };
}

function staffBreadcrumbFn(basePath: string) {
  return (pathname: string, search = ''): StaffBreadcrumbItem[] | null => {
    const rel = pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;

    if (rel.startsWith('/settings/table-columns')) {
      return settingsMainTablesBreadcrumb(search, basePath);
    }
    if (rel.startsWith('/property')) {
      const catalog = rel.includes('/catalog') || rel.includes('/catalog-items') || rel.includes('/sections') || rel.includes('/merge-items');
      const sync = rel.includes('/sync');
      return [
        { label: 'Property', to: `${basePath}/property` },
        ...(sync ? [{ label: 'Delphi sync' }] : catalog ? [{ label: 'Catalog' }] : []),
      ];
    }
    if (rel.startsWith('/settings/property')) {
      const tail = rel.replace(/^\/settings\/property\/?/, '');
      const dest = tail ? `${basePath}/property/${tail}` : `${basePath}/property`;
      return [{ label: 'Property', to: dest }];
    }
    if (rel.startsWith('/settings/delphi-sync')) {
      return [
        { label: 'Settings', to: `${basePath}/settings` },
        { label: 'Delphi sync' },
      ];
    }
    if (rel.startsWith('/settings/profile')) {
      return [
        { label: 'Settings', to: `${basePath}/settings` },
        { label: 'Profile' },
      ];
    }
    if (rel.startsWith('/settings/user-approvals')) {
      return null;
    }
    if (rel.startsWith('/settings/users')) {
      return [
        { label: 'Settings', to: `${basePath}/settings` },
        { label: 'User Access' },
      ];
    }
    if (rel.startsWith('/settings/properties')) {
      const detail = rel.match(/\/properties\/(\d+)/);
      return [
        { label: 'Settings', to: `${basePath}/settings` },
        { label: 'Properties', to: `${basePath}/settings/properties` },
        ...(detail ? [{ label: 'Detail' }] : []),
      ];
    }
    if (rel.startsWith('/settings/delphi-mapping')) {
      return [
        { label: 'Settings', to: `${basePath}/settings` },
        { label: 'Delphi Mapping' },
      ];
    }
    if (rel.startsWith('/settings/tables')) {
      return [
        { label: 'Settings', to: `${basePath}/settings` },
        { label: 'DB Tables' },
      ];
    }
    if (rel.startsWith('/settings/notifications')) {
      return [
        { label: 'Settings', to: `${basePath}/settings` },
        { label: 'Notifications' },
      ];
    }
    if (rel.startsWith('/settings/outbound-emails')) {
      return [
        { label: 'Settings', to: `${basePath}/settings` },
        { label: 'Outbound emails' },
      ];
    }

    if (rel === '/bookings' || rel.startsWith('/bookings?')) {
      return [{ label: 'Bookings' }];
    }
    if (rel.startsWith('/inbox')) {
      return [{ label: 'Inbox' }];
    }
    if (rel.startsWith('/dashboard')) {
      return [{ label: 'Dashboard' }];
    }
    if (rel.startsWith('/clients')) {
      return [{ label: 'Clients' }];
    }
    if (rel.startsWith('/user-approvals')) {
      const detail = rel.match(/\/user-approvals\/(\d+)/);
      return [
        { label: 'CS', to: `${basePath}/user-approvals` },
        ...(detail ? [{ label: '…' }] : []),
      ];
    }
    if (rel.startsWith('/calendar')) {
      return [{ label: 'Calendar' }];
    }
    if (rel.startsWith('/reports')) {
      return [{ label: 'Reports' }];
    }

    return null;
  };
}

function PropertyFooter() {
  const { sidebarCollapsed: collapsed } = useTheme();
  useAutoSelectSingleProperty();
  if (collapsed) return null;
  return <SidebarPropertyFilter />;
}

export default function StaffLayout() {
  const { prefix } = useParams<{ prefix: string }>();
  const profile = useSelector((s: RootState) => s.user.profile);
  const refreshProfile = useRefreshPortalProfile();

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const basePath = `/${prefix || ''}`;
  const permissionKeys = profile?.permission_keys;

  const sections = useMemo(
    () => buildNavSections(permissionKeys ?? EMPTY_PERMISSION_KEYS),
    [permissionKeys],
  );
  const activeKeyFn = useMemo(() => staffNavKey(basePath, sections), [basePath, sections]);
  const navPathFn = useMemo(() => staffNavPath(basePath), [basePath]);
  const titleFn = useMemo(() => staffHeaderTitle(basePath), [basePath]);
  const breadcrumbFn = useMemo(() => staffBreadcrumbFn(basePath), [basePath]);

  if (profile?.url_prefix && prefix && prefix !== profile.url_prefix) {
    return <Navigate to={`/${profile.url_prefix}`} replace />;
  }

  return (
    <StaffPrefixProvider>
      <InitiatePortalLinkProvider>
        <CsBookingsListProvider>
          <PropertySettingsToolbarProvider>
          <ExternalUserPageProvider>
          <AppShell
          basePath={basePath}
          sidebar={{
            sections,
            activeKeyFn,
            navPathFn,
            footer: <PropertyFooter />,
          }}
          header={{
            titleFn,
            breadcrumbFn,
            backPath: `${basePath}/bookings`,
            detailRegex: new RegExp(`^${basePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/(bookings/(?:events/\\d+(?:/events/\\d+)?|\\d+)|properties/\\d+)`),
            showSync: true,
          }}
          />
          </ExternalUserPageProvider>
          </PropertySettingsToolbarProvider>
        </CsBookingsListProvider>
      </InitiatePortalLinkProvider>
    </StaffPrefixProvider>
  );
}
