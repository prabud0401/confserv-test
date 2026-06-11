import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { useAccessiblePortalProperties } from '@/features/externalUsers/useAccessiblePortalProperties';
import type { RootState } from '@/store';

/** Property id sent to external-users API (undefined = all properties in user's access). */
export function useExternalUserPropertyScope(): number | undefined {
  const profile = useSelector((s: RootState) => s.user.profile);
  const { selectedPropertyNames } = useAdminPropertyFilter();
  const accessible = useAccessiblePortalProperties();

  return useMemo(() => {
    if (!profile) return undefined;

    if (selectedPropertyNames.length === 1) {
      const row = accessible.find((p) => p.name === selectedPropertyNames[0]);
      return row?.id;
    }
    if (selectedPropertyNames.length > 1) return undefined;

    if (profile.portfolio_wide) return undefined;

    const allowedIds = accessible.map((p) => p.id);
    if (allowedIds.length === 0) return undefined;
    return allowedIds.length === 1 ? allowedIds[0] : undefined;
  }, [profile, selectedPropertyNames, accessible]);
}
