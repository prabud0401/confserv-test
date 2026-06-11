import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { defaultStaffSettingsPath } from '@/features/settings/settingsNav';
import type { RootState } from '@/store';

const SettingsDefaultRedirect: React.FC = () => {
  const profile = useSelector((s: RootState) => s.user.profile);
  const { basePath } = useStaffPrefix();
  const target = defaultStaffSettingsPath(basePath, profile?.permission_keys);
  return <Navigate to={target} replace />;
};

export default SettingsDefaultRedirect;
