import React from 'react';
import DelphiSyncPanel from '@/features/settings/DelphiSyncPanel';
import StaffSettingsLayout from '@/features/settings/StaffSettingsLayout';

const DelphiSyncSettingsPage: React.FC = () => (
  <StaffSettingsLayout>
    <DelphiSyncPanel />
  </StaffSettingsLayout>
);

export default DelphiSyncSettingsPage;
