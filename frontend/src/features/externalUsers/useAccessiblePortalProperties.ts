import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { useGetPortalPropertiesCatalogueQuery } from '@/services/api';
import type { PortalPropertyBrief } from '@/types';
import type { RootState } from '@/store';

/** Properties the signed-in user may assign or filter on (RBAC + sidebar scope). */
export function useAccessiblePortalProperties(): PortalPropertyBrief[] {
  const profile = useSelector((s: RootState) => s.user.profile);
  const { allowedPropertyNames, isPropertyScoped } = useAdminPropertyFilter();
  const { data: catalogue = [] } = useGetPortalPropertiesCatalogueQuery();

  return useMemo(() => {
    const safeCatalogue = Array.isArray(catalogue) ? catalogue : [];
    if (profile?.portfolio_wide) {
      if (isPropertyScoped && allowedPropertyNames.length > 0) {
        const names = new Set(allowedPropertyNames);
        return safeCatalogue.filter((p) => names.has(p.name));
      }
      return safeCatalogue;
    }

    const allowedIds = new Set((profile?.properties ?? []).map((p) => p.id));
    if (allowedIds.size === 0) return [];

    let scoped = safeCatalogue.filter((p) => allowedIds.has(p.id));
    if (allowedPropertyNames.length > 0) {
      const names = new Set(allowedPropertyNames);
      scoped = scoped.filter((p) => names.has(p.name));
    }
    return scoped;
  }, [catalogue, profile, allowedPropertyNames, isPropertyScoped]);
}
