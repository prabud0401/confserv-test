import React from 'react';
import UserManager from '@/features/internal/UserManager';
import StaffSettingsLayout from '@/features/settings/StaffSettingsLayout';

const SettingsUsersPage: React.FC = () => (
  <StaffSettingsLayout>
    <UserManager />
  </StaffSettingsLayout>
);

export default SettingsUsersPage;
