import React from 'react';
import ProfileSettingsPanel from '@/features/settings/ProfileSettingsPanel';
import StaffSettingsLayout from '@/features/settings/StaffSettingsLayout';

const ProfileSettingsPage: React.FC = () => (
  <StaffSettingsLayout>
    <ProfileSettingsPanel />
  </StaffSettingsLayout>
);

export default ProfileSettingsPage;
