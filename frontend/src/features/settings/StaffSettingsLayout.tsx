import React from 'react';
import { useStaffContext } from '@/hooks/useStaffContext';
import SettingsSidebar from './SettingsSidebar';

type Props = {
  children: React.ReactNode;
};

/** Shared settings chrome: left nav only; page title in AppHeader breadcrumb. */
const StaffSettingsLayout: React.FC<Props> = ({ children }) => {
  const { settingsNav } = useStaffContext();

  return (
    <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <SettingsSidebar items={settingsNav} />
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {children}
      </div>
    </div>
  );
};

export default StaffSettingsLayout;
