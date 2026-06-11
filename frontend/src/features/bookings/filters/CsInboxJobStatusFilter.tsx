import React from 'react';
import { HEADER_TOOLBAR_CONTROL_HEIGHT } from '@/components/shell/staffPanelLayout';
import { INBOX_JOB_STATUS_OPTIONS } from '@/lib/bookingJobWorkflow';

type Props = {
  value: string | null;
  onChange: (status: string | null) => void;
};

const CsInboxJobStatusFilter: React.FC<Props> = ({ value, onChange }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 2,
      height: HEADER_TOOLBAR_CONTROL_HEIGHT,
      boxSizing: 'border-box',
      padding: 2,
      borderRadius: 6,
      border: '1px solid var(--admin-border)',
      background: 'var(--admin-bg)',
      flexShrink: 0,
    }}
  >
    {INBOX_JOB_STATUS_OPTIONS.map((o) => {
      const filterVal = o.key === 'ALL' ? null : o.key;
      const on = value === filterVal;
      return (
        <button
          key={o.key}
          type="button"
          onClick={() => onChange(filterVal)}
          style={{
            font: '500 11px/1 var(--font-sans)',
            height: HEADER_TOOLBAR_CONTROL_HEIGHT - 4,
            boxSizing: 'border-box',
            padding: '0 10px',
            borderRadius: 5,
            border: 'none',
            background: on ? 'rgba(74,158,255,.12)' : 'transparent',
            color: on ? 'var(--accent-blue)' : 'var(--admin-text)',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {o.label}
        </button>
      );
    })}
  </div>
);

export default CsInboxJobStatusFilter;
