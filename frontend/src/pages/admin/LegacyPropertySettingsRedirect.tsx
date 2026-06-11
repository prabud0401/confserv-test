import React from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';

/** Redirect /settings/property/* → /property/* */
const LegacyPropertySettingsRedirect: React.FC = () => {
  const { basePath } = useStaffPrefix();
  const [params] = useSearchParams();
  const { pathname } = useLocation();

  if (params.get('tab') === 'delphi-sync') {
    return <Navigate to={`${basePath}/settings/delphi-sync`} replace />;
  }
  const marker = '/settings/property';
  const idx = pathname.indexOf(marker);
  const tail = idx >= 0 ? pathname.slice(idx + marker.length).replace(/^\//, '') : '';
  const dest = tail ? `${basePath}/property/${tail}` : `${basePath}/property`;
  return <Navigate to={dest} replace />;
};

export default LegacyPropertySettingsRedirect;
