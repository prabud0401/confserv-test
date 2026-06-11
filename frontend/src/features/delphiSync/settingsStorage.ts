import {
  applyBookingsPreset,
  defaultBookingsParamsState,
  type BookingsParamsState,
  type BookingsPresetId,
} from './presets';

export const DELPHI_BOOKINGS_SETTINGS_KEY = 'confserv_delphi_sync_bookings_settings';
export const DELPHI_BOOKINGS_SETTINGS_EVENT = 'confserv_delphi_sync_bookings_settings_changed';

const VALID_PRESETS: BookingsPresetId[] = [
  'all_property_bookings',
  'future_definites',
  'header_parity',
  'custom',
];

function isValidStatusOn(v: unknown): v is BookingsParamsState['statusOn'] {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.prospect === 'boolean' &&
    typeof o.definite === 'boolean' &&
    typeof o.lost === 'boolean' &&
    typeof o.turn_down === 'boolean'
  );
}

function migrateLegacyKeys(p: Record<string, unknown>): Record<string, unknown> {
  if ('createdStart' in p && !('arrivalStart' in p)) {
    p.arrivalStart = p.createdStart ?? '';
    p.arrivalEnd = p.createdEnd ?? '';
    delete p.createdStart;
    delete p.createdEnd;
    if (p.preset === 'future_definites' || !p.preset) {
      p.preset = 'all_property_bookings';
    }
  }
  return p;
}

function parseStoredSettings(raw: string): BookingsParamsState | null {
  try {
    const parsed = migrateLegacyKeys(JSON.parse(raw) as Record<string, unknown>);
    const preset = parsed.preset as BookingsPresetId;
    if (!VALID_PRESETS.includes(preset)) return null;
    if (!isValidStatusOn(parsed.statusOn)) return null;
    const arrivalStart = typeof parsed.arrivalStart === 'string' ? parsed.arrivalStart : '';
    const arrivalEnd = typeof parsed.arrivalEnd === 'string' ? parsed.arrivalEnd : '';
    if (typeof parsed.bookingNameSearch !== 'string') return null;
    return {
      preset,
      statusOn: parsed.statusOn as BookingsParamsState['statusOn'],
      arrivalStart,
      arrivalEnd,
      bookingNameSearch: parsed.bookingNameSearch,
    };
  } catch {
    return null;
  }
}

export function readDelphiBookingsSettings(): BookingsParamsState {
  try {
    const raw = localStorage.getItem(DELPHI_BOOKINGS_SETTINGS_KEY);
    if (raw) {
      const parsed = parseStoredSettings(raw);
      if (parsed) {
        if (raw.includes('createdStart')) {
          writeDelphiBookingsSettings(parsed);
        }
        return parsed;
      }
    }
  } catch {
    /* private mode */
  }
  return defaultBookingsParamsState();
}

export function writeDelphiBookingsSettings(state: BookingsParamsState): void {
  try {
    localStorage.setItem(DELPHI_BOOKINGS_SETTINGS_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(DELPHI_BOOKINGS_SETTINGS_EVENT));
  } catch {
    /* quota / private mode */
  }
}

/** Presets refresh date window relative to today; custom uses stored values as-is. */
export function resolveBookingsParamsForPull(stored?: BookingsParamsState): BookingsParamsState {
  const base = stored ?? readDelphiBookingsSettings();
  if (base.preset === 'custom') return base;
  return applyBookingsPreset(base.preset);
}

export function sanitizeBookingNameSearch(raw: string): string {
  return [...raw.trim()].filter((c) => c !== '%' && c !== '_' && c !== '\\').join('');
}
