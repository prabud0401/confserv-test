import { useMemo } from 'react';
import { useListConfservPropertiesFullQuery } from '@/services/bookingEventsApi';
import type { ConfservPropertyRow } from '@/types/bookingMirror';

export function filterEligibleDelphiProperties(rows: ConfservPropertyRow[]): ConfservPropertyRow[] {
  return rows.filter((p) => p.is_active && p.salesforce_id);
}

export function useEligibleDelphiProperties() {
  const query = useListConfservPropertiesFullQuery();
  const eligible = useMemo(
    () => filterEligibleDelphiProperties(query.data ?? []),
    [query.data],
  );
  return { ...query, eligible };
}
