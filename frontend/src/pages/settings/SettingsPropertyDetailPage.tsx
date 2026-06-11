import React from 'react';
import PropertyDetailView from '@/features/internal/properties/PropertyDetailView';
import StaffSettingsLayout from '@/features/settings/StaffSettingsLayout';

const SettingsPropertyDetailPage: React.FC = () => (
  <StaffSettingsLayout>
    <PropertyDetailView />
  </StaffSettingsLayout>
);

export default SettingsPropertyDetailPage;
