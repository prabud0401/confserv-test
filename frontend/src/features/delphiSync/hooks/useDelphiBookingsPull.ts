import { useCallback } from 'react';
import { useSyncMirrorBookingsTodayFromDelphiMutation } from '@/services/bookingEventsApi';
import { apiErrorMessage, notifyError, notifySuccess } from '@/lib/notify';
import {
  buildBookingsSyncBody,
  bookingsParamsSummary,
  selectedStatusSlugs,
} from '../presets';
import { formatBookingsResult } from '../resultFormatters';
import { writeDelphiSyncLastRun } from '../sessionStorage';
import {
  resolveBookingsParamsForPull,
  sanitizeBookingNameSearch,
} from '../settingsStorage';

const LAST_SYNC_TS_KEY = 'confserv_last_delphi_sync';

import type { BookingsSyncResult } from '../resultFormatters';

export type DelphiBookingsPullOutcome = {
  result: BookingsSyncResult;
  finishedAt: number;
};

/** Run sync-today using the fixed Settings → Delphi sync → Bookings configuration. */
export function useDelphiBookingsPull(options?: { propertySalesforceIds?: string[]; propertyLabel?: string }) {
  const [syncToday, { isLoading }] = useSyncMirrorBookingsTodayFromDelphiMutation();
  const propertySalesforceIds = options?.propertySalesforceIds;
  const propertyLabel = options?.propertyLabel;

  const paramsForPull = resolveBookingsParamsForPull();
  const paramsSummary = bookingsParamsSummary(paramsForPull, propertyLabel);

  const pull = useCallback(async (): Promise<DelphiBookingsPullOutcome | null> => {
    const params = resolveBookingsParamsForPull();
    const slugs = selectedStatusSlugs(params.statusOn);
    if (slugs.length === 0) {
      notifyError('Select at least one booking status in Settings → Delphi sync → Bookings.');
      return null;
    }
    const nameTrim = params.bookingNameSearch.trim();
    if (nameTrim && !sanitizeBookingNameSearch(nameTrim)) {
      notifyError('Booking name search needs at least one letter, digit, or space.');
      return null;
    }
    try {
      const r = await syncToday(buildBookingsSyncBody(params, propertySalesforceIds)).unwrap();
      const summary = formatBookingsResult(r);
      const finishedAt = Date.now();
      writeDelphiSyncLastRun({
        operationId: 'sync-today',
        finishedAt: new Date(finishedAt).toISOString(),
        summary,
      });
      try {
        localStorage.setItem(LAST_SYNC_TS_KEY, String(finishedAt));
      } catch {
        /* ignore */
      }
      notifySuccess(summary);
      return { result: r, finishedAt };
    } catch (e) {
      notifyError(apiErrorMessage(e, 'Booking pull failed'));
      return null;
    }
  }, [syncToday, propertySalesforceIds]);

  return { pull, isLoading, paramsSummary, paramsForPull };
}

export function readDelphiLastSyncTimestamp(): number | null {
  try {
    const stored = localStorage.getItem(LAST_SYNC_TS_KEY);
    return stored ? Number(stored) : null;
  } catch {
    return null;
  }
}
