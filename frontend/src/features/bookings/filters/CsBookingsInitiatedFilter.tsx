import React from 'react';
import { HEADER_TOOLBAR_CONTROL_HEIGHT } from '@/components/shell/staffPanelLayout';
import type { InitiatedFilter } from './csBookingsFilterUtils';

const OPTIONS: { value: InitiatedFilter; label: string }[] = [
  { value: 'all', label: 'All initiation' },
  { value: 'not_initiated', label: 'Not initiated' },
  { value: 'initiated', label: 'Initiated' },
];

type Props = {
  value: InitiatedFilter;
  onChange: (value: InitiatedFilter) => void;
};

const CsBookingsInitiatedFilter: React.FC<Props> = ({ value, onChange }) => {
  const active = value !== 'all';

  return (
    <select
      aria-label="Filter by initiation status"
      value={value}
      onChange={(e) => onChange(e.target.value as InitiatedFilter)}
      style={{
        font: '500 11px/1 var(--font-sans)',
        height: HEADER_TOOLBAR_CONTROL_HEIGHT,
        boxSizing: 'border-box',
        padding: '0 22px 0 8px',
        borderRadius: 6,
        border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
        background: active ? 'rgba(74,158,255,.08)' : 'var(--admin-bg)',
        color: 'var(--admin-text)',
        cursor: 'pointer',
        minWidth: 108,
        maxWidth: 130,
        flexShrink: 0,
      }}
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
};

export default CsBookingsInitiatedFilter;
