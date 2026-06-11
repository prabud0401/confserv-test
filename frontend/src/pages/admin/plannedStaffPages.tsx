import ComingSoonPage from './ComingSoonPage';
import { PORTAL_PERMISSION_CATALOG } from '@/features/internal/users/portalPermissionCatalog';

function plannedStaffPage(pageSlug: string) {
  const def = PORTAL_PERMISSION_CATALOG.find((p) => p.pageSlug === pageSlug && p.navIcon);
  const title = def?.label ?? pageSlug;
  const description = def?.description;
  const icon = def?.navIcon;

  return function PlannedStaffPage() {
    return <ComingSoonPage title={title} description={description} icon={icon} />;
  };
}

export const DashboardPlannedPage = plannedStaffPage('dashboard');
export const CalendarPlannedPage = plannedStaffPage('calendar');
export const ReportsPlannedPage = plannedStaffPage('reports');
export const ClientsPlannedPage = plannedStaffPage('clients');
