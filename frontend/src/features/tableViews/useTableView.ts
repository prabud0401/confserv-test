import { useMemo } from 'react';
import type { Column } from '@/components/internal/ui';
import {
  useGetTableViewQuery,
  useResetTableViewPreferenceMutation,
  useSaveTableViewPreferenceMutation,
  type TableViewPreferencePayload,
} from '@/services/tableViewsApi';
import { ADMIN_BOOKING_COLUMNS } from '@/features/bookings/bookingMirrorColumns';
import {
  BOOKING_DETAIL_BOOKING_FALLBACK,
  BOOKING_DETAIL_EVENTS_FALLBACK,
  BOOKING_DETAIL_JOB_FALLBACK,
} from '@/features/bookings/bookingDetailSectionColumns';
import {
  EVENT_DETAIL_EVENT_FALLBACK,
  EVENT_DETAIL_ITEMS_FALLBACK,
} from '@/features/bookings/eventDetailSectionColumns';
import { buildColumnsFromOrder } from './registry';
import { mergeTablePreference } from './mergeTablePreference';

const FALLBACK_COLUMNS: Record<string, Column<unknown>[]> = {
  'admin.bookings': ADMIN_BOOKING_COLUMNS as Column<unknown>[],
  'admin.booking_detail.job': BOOKING_DETAIL_JOB_FALLBACK as Column<unknown>[],
  'admin.booking_detail.booking': BOOKING_DETAIL_BOOKING_FALLBACK as Column<unknown>[],
  'admin.booking_detail.events': BOOKING_DETAIL_EVENTS_FALLBACK as Column<unknown>[],
  'admin.event_detail.event': EVENT_DETAIL_EVENT_FALLBACK as Column<unknown>[],
  'admin.event_detail.items': EVENT_DETAIL_ITEMS_FALLBACK as Column<unknown>[],
};

export function useTableView<T = unknown>(viewKey: string, options?: { enabled?: boolean }) {
  const enabled = options?.enabled !== false;
  const { data, isLoading, isError, refetch } = useGetTableViewQuery(viewKey, {
    skip: !enabled,
    refetchOnMountOrArgChange: true,
  });
  const [savePreference, saveState] = useSaveTableViewPreferenceMutation();
  const [resetPreference, resetState] = useResetTableViewPreferenceMutation();

  const effectiveOrder = useMemo(() => {
    if (!data?.columns?.length) return data?.effective_order ?? [];
    const merged = mergeTablePreference(data.columns, data.preference ?? undefined);
    if (merged.length) return merged;
    return data.effective_order ?? [];
  }, [data]);

  const columns = useMemo((): Column<T>[] => {
    if (effectiveOrder.length) {
      const built = buildColumnsFromOrder<T>(viewKey, effectiveOrder);
      if (built.length) return built;
    }
    return (FALLBACK_COLUMNS[viewKey] ?? []) as Column<T>[];
  }, [effectiveOrder, viewKey]);

  const pageSize = data?.preference?.page_size;

  const save = async (body: TableViewPreferencePayload) => {
    await savePreference({ viewKey, body }).unwrap();
  };

  const reset = async () => {
    await resetPreference(viewKey).unwrap();
  };

  return {
    columns,
    catalog: data?.columns ?? [],
    preference: data?.preference ?? null,
    effectiveOrder,
    pageSize,
    isLoading,
    isError,
    refetch,
    save,
    saveState,
    reset,
    resetState,
    viewLabel: data?.label ?? viewKey,
  };
}
