import { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { bookingEventsApi } from '@/services/bookingEventsApi';
import type { AppDispatch } from '@/store';

type PropertyEndpoint =
  | 'listPropertyItemsForProperty'
  | 'listDocumentSectionsForProperty'
  | 'listDocumentTemplatesForProperty'
  | 'listSectionRevClassesForProperty';

async function fetchPropertyEndpoint(
  dispatch: AppDispatch,
  endpoint: PropertyEndpoint,
  propertyId: number,
): Promise<unknown[]> {
  switch (endpoint) {
    case 'listPropertyItemsForProperty':
      return dispatch(
        bookingEventsApi.endpoints.listPropertyItemsForProperty.initiate(propertyId),
      ).unwrap();
    case 'listDocumentSectionsForProperty':
      return dispatch(
        bookingEventsApi.endpoints.listDocumentSectionsForProperty.initiate(propertyId),
      ).unwrap();
    case 'listDocumentTemplatesForProperty':
      return dispatch(
        bookingEventsApi.endpoints.listDocumentTemplatesForProperty.initiate(propertyId),
      ).unwrap();
    case 'listSectionRevClassesForProperty':
      return dispatch(
        bookingEventsApi.endpoints.listSectionRevClassesForProperty.initiate(propertyId),
      ).unwrap();
    default:
      return [];
  }
}

/** Fetch the same property endpoint for many hotels (sidebar "All properties"). */
export function useMultiPropertyEndpointQuery<T>(
  endpoint: PropertyEndpoint,
  propertyIds: number[],
): { rows: T[]; isLoading: boolean; isFetching: boolean } {
  const dispatch = useDispatch<AppDispatch>();
  const [rows, setRows] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const idsKey = propertyIds.join(',');

  useEffect(() => {
    if (propertyIds.length === 0) {
      setRows([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void Promise.all(propertyIds.map((id) => fetchPropertyEndpoint(dispatch, endpoint, id)))
      .then((chunks) => {
        if (cancelled) return;
        setRows(chunks.flat() as T[]);
      })
      .catch(() => {
        if (!cancelled) setRows([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, endpoint, idsKey]);

  return useMemo(
    () => ({ rows, isLoading, isFetching: isLoading }),
    [rows, isLoading],
  );
}
