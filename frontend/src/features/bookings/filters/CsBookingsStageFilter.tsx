import React from 'react';
import { FilterPopover } from '@/components/internal/ui/FilterPopover';
import { Icon } from '@/components/ui/Icon';
import { CS_BOOKING_STAGE_OPTIONS } from './csBookingsFilterConstants';

type Props = {
  stageOn: Record<string, boolean>;
  onToggle: (key: string) => void;
  activeCount: number;
};

const CsBookingsStageFilter: React.FC<Props> = ({ stageOn, onToggle, activeCount }) => {
  const label =
    activeCount === 0
      ? 'Status'
      : activeCount === CS_BOOKING_STAGE_OPTIONS.length
        ? 'Status: All'
        : `Status: ${activeCount}`;

  return (
    <FilterPopover
      trigger={
        <button
          type="button"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 10px',
            borderRadius: 6,
            border: '1px solid var(--admin-border)',
            background: activeCount > 0 && activeCount < CS_BOOKING_STAGE_OPTIONS.length
              ? 'rgba(74,158,255,.08)'
              : 'var(--admin-bg)',
            color: 'var(--admin-text)',
            font: '500 11px/1 var(--font-sans)',
            cursor: 'pointer',
          }}
        >
          <Icon.Filter s={12} c="var(--admin-muted)" />
          {label}
        </button>
      }
      width={320}
      align="left"
    >
      <div>
        <div
          style={{
            font: '600 10px/1 var(--font-mono)',
            letterSpacing: '.1em',
            color: 'var(--admin-dim)',
            marginBottom: 10,
          }}
        >
          BOOKING STATUS
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {CS_BOOKING_STAGE_OPTIONS.map((o) => (
            <label
              key={o.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                font: '400 12px/1 var(--font-sans)',
                color: 'var(--admin-text)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={!!stageOn[o.key]}
                onChange={() => onToggle(o.key)}
                style={{ accentColor: 'var(--accent-blue)' }}
              />
              {o.label}
            </label>
          ))}
        </div>
        <p style={{ font: '400 10px/1.4 var(--font-sans)', color: 'var(--admin-muted)', margin: '12px 0 0' }}>
          Matches Prospect, Tentative, Definite, and related Delphi labels.
        </p>
      </div>
    </FilterPopover>
  );
};

export default CsBookingsStageFilter;
