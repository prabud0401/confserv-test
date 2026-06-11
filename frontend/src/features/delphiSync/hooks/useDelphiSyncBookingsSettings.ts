import { useCallback, useEffect, useState } from 'react';
import {
  DELPHI_BOOKINGS_SETTINGS_EVENT,
  readDelphiBookingsSettings,
  writeDelphiBookingsSettings,
} from '../settingsStorage';
import type { BookingsParamsState } from '../presets';

/** Shared bookings pull settings — persisted; used by Delphi sync page and all pull triggers. */
export function useDelphiSyncBookingsSettings() {
  const [params, setParamsState] = useState<BookingsParamsState>(() => readDelphiBookingsSettings());

  useEffect(() => {
    const sync = () => setParamsState(readDelphiBookingsSettings());
    window.addEventListener(DELPHI_BOOKINGS_SETTINGS_EVENT, sync);
    return () => window.removeEventListener(DELPHI_BOOKINGS_SETTINGS_EVENT, sync);
  }, []);

  const setParams = useCallback((next: BookingsParamsState | ((prev: BookingsParamsState) => BookingsParamsState)) => {
    setParamsState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next;
      writeDelphiBookingsSettings(resolved);
      return resolved;
    });
  }, []);

  return { params, setParams };
}
