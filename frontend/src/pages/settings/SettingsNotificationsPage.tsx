import React from 'react';
import NotificationTypesSettingsPanel from '@/features/internal/users/NotificationTypesSettingsPanel';
import StaffSettingsLayout from '@/features/settings/StaffSettingsLayout';

const SettingsNotificationsPage: React.FC = () => (
  <StaffSettingsLayout>
    <NotificationTypesSettingsPanel />
  </StaffSettingsLayout>
);

export default SettingsNotificationsPage;
