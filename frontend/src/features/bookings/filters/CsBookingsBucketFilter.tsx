import React from 'react';
import { Archive } from 'lucide-react';
import { HEADER_TOOLBAR_CONTROL_HEIGHT } from '@/components/shell/staffPanelLayout';
import {
  CS_BOOKING_BUCKET_OPTIONS,
  type BookingBucket,
} from './csBookingsFilterConstants';

type Props = {
  bucket: BookingBucket;
  onChange: (bucket: BookingBucket) => void;
  onArchivePastCheck?: () => void;
  archiveCheckBusy?: boolean;
};

const CsBookingsBucketFilter: React.FC<Props> = ({
  bucket,
  onChange,
  onArchivePastCheck,
  archiveCheckBusy = false,
}) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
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
      }}
    >
      {CS_BOOKING_BUCKET_OPTIONS.map((o) => {
        const on = bucket === o.key;
        return (
          <button
            key={o.key}
            type="button"
            onClick={() => onChange(o.key)}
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
    {onArchivePastCheck ? (
      <button
        type="button"
        title="Archive past and inactive bookings"
        aria-label="Archive past and inactive bookings"
        onClick={onArchivePastCheck}
        disabled={archiveCheckBusy}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: HEADER_TOOLBAR_CONTROL_HEIGHT,
          height: HEADER_TOOLBAR_CONTROL_HEIGHT,
          boxSizing: 'border-box',
          padding: 0,
          borderRadius: 6,
          border: '1px solid var(--admin-border)',
          background: 'var(--admin-bg)',
          color: 'var(--admin-muted)',
          cursor: archiveCheckBusy ? 'wait' : 'pointer',
          opacity: archiveCheckBusy ? 0.6 : 1,
        }}
      >
        <Archive size={13} />
      </button>
    ) : null}
  </div>
);

export default CsBookingsBucketFilter;
