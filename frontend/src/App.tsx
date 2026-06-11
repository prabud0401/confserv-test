import React, { Suspense, lazy, useEffect } from 'react';

const PORTAL_TITLE = 'ConfServ — Conference Services Portal';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './features/auth/PrivateRoute';
import LoginPage from './features/auth/LoginPage';
import PostAuthPage from './features/auth/PostAuthPage';
import LoginFailedPage from './features/auth/LoginFailedPage';

const ConfServHubPage = lazy(() => import('./pages/ConfServHubPage'));
const StaffLayout = lazy(() => import('./components/shell/StaffLayout'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const DashboardPlannedPage = lazy(() =>
  import('./pages/admin/plannedStaffPages').then((m) => ({ default: m.DashboardPlannedPage })),
);
const CalendarPlannedPage = lazy(() =>
  import('./pages/admin/plannedStaffPages').then((m) => ({ default: m.CalendarPlannedPage })),
);
const ReportsPlannedPage = lazy(() =>
  import('./pages/admin/plannedStaffPages').then((m) => ({ default: m.ReportsPlannedPage })),
);
const ClientsPage = lazy(() => import('./pages/admin/ClientsPage'));
const AdminBookingsPage = lazy(() => import('./pages/admin/AdminBookingsPage'));
const TableColumnsSettingsPage = lazy(() => import('./pages/admin/TableColumnsSettingsPage'));
const PropertySettingsPage = lazy(() => import('./pages/admin/PropertySettingsPage'));
const LegacyPropertySettingsRedirect = lazy(() => import('./pages/admin/LegacyPropertySettingsRedirect'));
const DelphiSyncSettingsPage = lazy(() => import('./pages/admin/DelphiSyncSettingsPage'));
const UserApprovalsPage = lazy(() => import('./pages/admin/UserApprovalsPage'));
const LegacyUserApprovalsRedirect = lazy(() => import('./pages/admin/LegacyUserApprovalsRedirect'));
const ProfileSettingsPage = lazy(() => import('./pages/settings/ProfileSettingsPage'));
const AdminBookingDetailPage = lazy(() => import('./pages/admin/AdminBookingDetailPage'));
const AdminBookingEventsPage = lazy(() => import('./pages/admin/AdminBookingEventsPage'));
const AdminBookingEventDetailPage = lazy(() => import('./pages/admin/AdminBookingEventDetailPage'));
const ClientLayout = lazy(() => import('./pages/client/ClientLayout'));
const ClientLanding = lazy(() => import('./pages/client/ClientPortalPage'));
const InternalEventDetailPage = lazy(() => import('./pages/InternalEventDetailPage'));
const SettingsUsersPage = lazy(() => import('./pages/settings/SettingsUsersPage'));
const SettingsPropertiesPage = lazy(() => import('./pages/settings/SettingsPropertiesPage'));
const SettingsPropertyDetailPage = lazy(() => import('./pages/settings/SettingsPropertyDetailPage'));
const SettingsDelphiMappingPage = lazy(() => import('./pages/settings/SettingsDelphiMappingPage'));
const SettingsDbTablesPage = lazy(() => import('./pages/settings/SettingsDbTablesPage'));
const SettingsDefaultRedirect = lazy(() => import('./pages/settings/SettingsDefaultRedirect'));
const SettingsNotificationsPage = lazy(() => import('./pages/settings/SettingsNotificationsPage'));
const SettingsOutboundEmailsPage = lazy(() => import('./pages/settings/SettingsOutboundEmailsPage'));
const StaffSettingsRedirect = lazy(() => import('./pages/settings/StaffSettingsRedirect'));

const LoadingFallback: React.FC = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="text-center">
      <div
        className="animate-spin rounded-full h-10 w-10 mx-auto"
        style={{ borderBottom: '2px solid var(--accent-blue)' }}
      />
      <p className="mt-3 text-sm" style={{ color: 'var(--admin-muted)' }}>
        Loading…
      </p>
    </div>
  </div>
);

function App() {
  useEffect(() => {
    document.title = PORTAL_TITLE;
  }, []);

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/post-auth" element={<PostAuthPage />} />
        <Route path="/login-failed" element={<LoginFailedPage />} />

        {/* Public client portal (magic link — no staff login) */}
        <Route path="/client/:sessionToken" element={<ClientLayout />}>
          <Route index element={<ClientLanding />} />
          <Route path="events" element={<Navigate to=".." replace />} />
          <Route path="changes" element={<Navigate to=".." replace />} />
          <Route path="esign" element={<Navigate to=".." replace />} />
          <Route path="signed" element={<Navigate to=".." replace />} />
          <Route path="done" element={<Navigate to=".." replace />} />
        </Route>

        <Route element={<PrivateRoute />}>
          <Route path="/confserv" element={<ConfServHubPage />} />
          <Route path="/settings/*" element={<StaffSettingsRedirect />} />
        </Route>

        {/* Dynamic staff layout — all roles share the same route tree */}
        <Route element={<PrivateRoute />}>
          <Route path="/:prefix" element={<StaffLayout />}>
            <Route index element={<Navigate to="bookings" replace />} />
            <Route path="bookings" element={<AdminBookingsPage />} />
            <Route path="bookings/events/:bookingId/events/:eventId" element={<AdminBookingEventDetailPage />} />
            <Route path="bookings/events/:bookingId" element={<AdminBookingEventsPage />} />
            <Route path="bookings/:bookingId/events/:eventId" element={<InternalEventDetailPage />} />
            <Route path="bookings/:bookingId" element={<AdminBookingDetailPage />} />
            <Route path="inbox" element={<DashboardPage />} />
            <Route path="dashboard" element={<DashboardPlannedPage />} />
            <Route path="clients/:externalUserId" element={<ClientsPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="user-approvals/:externalUserId" element={<UserApprovalsPage />} />
            <Route path="user-approvals" element={<UserApprovalsPage />} />
            <Route path="calendar" element={<CalendarPlannedPage />} />
            <Route path="reports" element={<ReportsPlannedPage />} />
            <Route path="jobs" element={<Navigate to="bookings" replace />} />
            {/* Legacy top-level paths (same settings-wrapped pages) */}
            <Route path="users" element={<SettingsUsersPage />} />
            <Route path="properties/:propertyId" element={<SettingsPropertyDetailPage />} />
            <Route path="properties" element={<SettingsPropertiesPage />} />
            <Route path="rlm_delphi_field_mapping" element={<SettingsDelphiMappingPage />} />
            <Route path="tables/:slug" element={<SettingsDbTablesPage />} />
            <Route path="tables" element={<SettingsDbTablesPage />} />
            <Route path="settings/table-columns" element={<TableColumnsSettingsPage />} />
            <Route path="property/*" element={<PropertySettingsPage />} />
            <Route path="settings/property/*" element={<LegacyPropertySettingsRedirect />} />
            <Route path="settings/delphi-sync" element={<DelphiSyncSettingsPage />} />
            <Route path="settings/user-approvals/:externalUserId" element={<LegacyUserApprovalsRedirect />} />
            <Route path="settings/user-approvals" element={<LegacyUserApprovalsRedirect />} />
            <Route path="settings/profile" element={<ProfileSettingsPage />} />
            <Route path="settings/users" element={<SettingsUsersPage />} />
            <Route path="settings/properties/:propertyId" element={<SettingsPropertyDetailPage />} />
            <Route path="settings/properties" element={<SettingsPropertiesPage />} />
            <Route path="settings/delphi-mapping" element={<SettingsDelphiMappingPage />} />
            <Route path="settings/tables/:slug" element={<SettingsDbTablesPage />} />
            <Route path="settings/tables" element={<SettingsDbTablesPage />} />
            <Route path="settings/notifications" element={<SettingsNotificationsPage />} />
            <Route path="settings/outbound-emails" element={<SettingsOutboundEmailsPage />} />
            <Route path="settings" element={<SettingsDefaultRedirect />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/confserv" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
