import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { resolvePrefixedSettingsPath } from '@/lib/staffContext';
import type { RootState } from '@/store';

/**
 * Maps neutral staff settings URLs (`/settings/...`) to the user's workspace
 * (`/cs/settings/...` or `/manage/settings/...`). Layout shells stay unchanged.
 */
const StaffSettingsRedirect: React.FC = () => {
  const { pathname, search, hash } = useLocation();
  const profile = useSelector((s: RootState) => s.user.profile);
  const target = resolvePrefixedSettingsPath(profile, pathname) + search + hash;
  return <Navigate to={target} replace />;
};

export default StaffSettingsRedirect;
