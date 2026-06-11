import React from 'react';
import { addDays, ymdLocal } from '@/lib/dateFormat';
import {
  BOOKING_STATUS_SLUGS,
  type BookingsParamsState,
  type BookingsPresetId,
  applyBookingsPreset,
} from '../presets';
import {
  delphiPresetButtonStyle,
  delphiSettingsInputStyle,
  delphiSettingsLabelStyle,
} from '../settingsStyles';

type Props = {
  state: BookingsParamsState;
  onChange: (next: BookingsParamsState) => void;
  readOnly?: boolean;
};

const STATUS_LABELS: Record<string, string> = {
  prospect: 'Prospect',
  definite: 'Definite',
  lost: 'Lost',
  turn_down: 'Turn down',
};

const fieldRow: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 12,
};

/** Controlled bookings pull parameters — settings form layout. */
const DelphiSyncBookingsParamsForm: React.FC<Props> = ({ state, onChange, readOnly = false }) => {
  const nameMode = state.bookingNameSearch.trim().length > 0;
  const custom = state.preset === 'custom';

  const setPreset = (preset: BookingsPresetId) => {
    if (preset === 'custom') {
      onChange({ ...state, preset });
      return;
    }
    onChange(applyBookingsPreset(preset));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <span style={delphiSettingsLabelStyle}>Preset</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button type="button" style={delphiPresetButtonStyle(state.preset === 'all_property_bookings')} disabled={readOnly} onClick={() => setPreset('all_property_bookings')}>
            All bookings (from today)
          </button>
          <button type="button" style={delphiPresetButtonStyle(state.preset === 'future_definites')} disabled={readOnly} onClick={() => setPreset('future_definites')}>
            Future definites
          </button>
          <button type="button" style={delphiPresetButtonStyle(state.preset === 'header_parity')} disabled={readOnly} onClick={() => setPreset('header_parity')}>
            Next 7 days
          </button>
          <button type="button" style={delphiPresetButtonStyle(state.preset === 'custom')} disabled={readOnly} onClick={() => setPreset('custom')}>
            Custom
          </button>
        </div>
      </div>

      <p style={{ font: '400 11px/1.45 var(--font-sans)', color: 'var(--admin-dim)', margin: 0 }}>
        Filters by booking arrival date in Delphi. Leave &lsquo;Arrival to&rsquo; empty to pull all
        future bookings. Settings apply to every pull — header sync, bookings list, and detail pages.
      </p>

      <div>
        <span style={delphiSettingsLabelStyle}>Booking stages</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {BOOKING_STATUS_SLUGS.map((slug) => (
            <label
              key={slug}
              style={{ display: 'flex', alignItems: 'center', gap: 6, font: '400 12px/1 var(--font-sans)', color: 'var(--admin-text)' }}
            >
              <input
                type="checkbox"
                checked={state.statusOn[slug]}
                disabled={readOnly || !custom}
                onChange={(e) =>
                  onChange({
                    ...state,
                    preset: 'custom',
                    statusOn: { ...state.statusOn, [slug]: e.target.checked },
                  })
                }
              />
              {STATUS_LABELS[slug] ?? slug}
            </label>
          ))}
        </div>
      </div>

      <div style={fieldRow}>
        <label>
          <span style={delphiSettingsLabelStyle}>Arrival from</span>
          <input
            type="date"
            style={{ ...delphiSettingsInputStyle, width: '100%' }}
            value={state.arrivalStart}
            disabled={readOnly || nameMode || !custom}
            onChange={(e) => onChange({ ...state, preset: 'custom', arrivalStart: e.target.value })}
          />
        </label>
        <label>
          <span style={delphiSettingsLabelStyle}>Arrival to</span>
          <input
            type="date"
            style={{ ...delphiSettingsInputStyle, width: '100%' }}
            value={state.arrivalEnd}
            placeholder="No limit"
            disabled={readOnly || nameMode || !custom}
            onChange={(e) => onChange({ ...state, preset: 'custom', arrivalEnd: e.target.value })}
          />
        </label>
        <label>
          <span style={delphiSettingsLabelStyle}>Booking name</span>
          <input
            type="text"
            style={{ ...delphiSettingsInputStyle, width: '100%' }}
            placeholder="Search by name (max 200)"
            value={state.bookingNameSearch}
            disabled={readOnly || !custom}
            onChange={(e) => onChange({ ...state, preset: 'custom', bookingNameSearch: e.target.value })}
          />
        </label>
      </div>

      {custom && !nameMode ? (
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            style={delphiPresetButtonStyle(false)}
            disabled={readOnly}
            onClick={() => {
              const t = new Date();
              onChange({
                ...state,
                arrivalStart: ymdLocal(t),
                arrivalEnd: ymdLocal(addDays(t, 90)),
              });
            }}
          >
            Next 90 days
          </button>
          <button
            type="button"
            style={delphiPresetButtonStyle(false)}
            disabled={readOnly}
            onClick={() => {
              const t = new Date();
              onChange({
                ...state,
                arrivalStart: ymdLocal(t),
                arrivalEnd: '',
              });
            }}
          >
            All future
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default DelphiSyncBookingsParamsForm;
