import React from 'react';
import RlmDelphiFieldMappingManager from '@/features/internal/rlmDelphiFieldMapping/RlmDelphiFieldMappingManager';
import StaffSettingsLayout from '@/features/settings/StaffSettingsLayout';

const SettingsDelphiMappingPage: React.FC = () => (
  <StaffSettingsLayout>
    <RlmDelphiFieldMappingManager />
  </StaffSettingsLayout>
);

export default SettingsDelphiMappingPage;
