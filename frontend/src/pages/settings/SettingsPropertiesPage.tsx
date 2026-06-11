import React from 'react';
import PropertiesManager from '@/features/internal/properties/PropertiesManager';
import StaffSettingsLayout from '@/features/settings/StaffSettingsLayout';

const SettingsPropertiesPage: React.FC = () => (
  <StaffSettingsLayout>
    <PropertiesManager />
  </StaffSettingsLayout>
);

export default SettingsPropertiesPage;
