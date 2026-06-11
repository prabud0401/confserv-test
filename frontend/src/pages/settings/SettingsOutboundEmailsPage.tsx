import React from 'react';
import EmailTemplatesSettingsPanel from '@/features/internal/users/EmailTemplatesSettingsPanel';
import StaffSettingsLayout from '@/features/settings/StaffSettingsLayout';

const SettingsOutboundEmailsPage: React.FC = () => (
  <StaffSettingsLayout>
    <EmailTemplatesSettingsPanel />
  </StaffSettingsLayout>
);

export default SettingsOutboundEmailsPage;
