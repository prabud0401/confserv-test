import React from 'react';
import type { ConfservPropertyRow } from '@/types/bookingMirror';
import { delphiSettingsInputStyle, delphiSettingsLabelStyle } from '../settingsStyles';

type Props = {
  properties: ConfservPropertyRow[];
  value: number | null;
  onChange: (propertyId: number) => void;
  disabled?: boolean;
  compact?: boolean;
};

/** Property picker for catalog pull — pass pre-filtered eligible rows. */
const DelphiSyncPropertySelect: React.FC<Props> = ({
  properties,
  value,
  onChange,
  disabled = false,
  compact = false,
}) => (
  <label style={{ display: 'flex', flexDirection: compact ? 'row' : 'column', gap: 6, alignItems: compact ? 'center' : 'flex-start' }}>
    <span style={delphiSettingsLabelStyle}>Property</span>
    <select
      style={{ ...delphiSettingsInputStyle, minWidth: 240, width: compact ? 'auto' : '100%', maxWidth: 420 }}
      value={value ?? ''}
      disabled={disabled || properties.length === 0}
      onChange={(e) => onChange(Number(e.target.value))}
    >
      {properties.length === 0 ? (
        <option value="">No eligible properties</option>
      ) : (
        properties.map((p) => (
          <option key={p.id} value={p.id}>
            {p.property_name}
          </option>
        ))
      )}
    </select>
  </label>
);

export default DelphiSyncPropertySelect;
