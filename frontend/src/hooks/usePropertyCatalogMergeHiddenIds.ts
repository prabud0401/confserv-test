import { useMemo } from 'react';
import { useGetPropertyCatalogMergesQuery } from '@/services/bookingEventsApi';

/** Item IDs hidden in the line item picker because they were merged into a canonical item. */
export function usePropertyCatalogMergeHiddenIds(propertyId: number): Set<number> {
  const { data } = useGetPropertyCatalogMergesQuery(propertyId, { skip: !propertyId });
  return useMemo(() => new Set(data?.hidden_item_ids ?? []), [data?.hidden_item_ids]);
}
