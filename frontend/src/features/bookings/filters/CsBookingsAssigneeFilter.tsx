import React from 'react';
import { HEADER_TOOLBAR_CONTROL_HEIGHT } from '@/components/shell/staffPanelLayout';
import type { AssigneeFilterValue } from './csBookingsFilterUtils';

export type AssigneeFilterOption = { value: AssigneeFilterValue; label: string };

type Props = {
  options: AssigneeFilterOption[];
  value: AssigneeFilterValue | null;
  onChange: (value: AssigneeFilterValue | null) => void;
};

const CsBookingsAssigneeFilter: React.FC<Props> = ({ options, value, onChange }) => {
  const active = value != null && value !== '';

  return (
    <select
      aria-label="Filter by assignee"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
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
        maxWidth: 120,
        flexShrink: 0,
      }}
    >
      <option value="">All assignees</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
};

export default CsBookingsAssigneeFilter;
