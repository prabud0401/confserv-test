import React from 'react';
import {
  BOOKING_EVENTS_VIEW_MODES,
  type BookingEventsViewMode,
} from '@/lib/bookingEventsViewMode';
import { HEADER_TOOLBAR_CONTROL_HEIGHT } from '@/components/shell/staffPanelLayout';

type Props = {
  mode: BookingEventsViewMode;
  onChange: (mode: BookingEventsViewMode) => void;
};

const BookingEventsViewToggle: React.FC<Props> = ({ mode, onChange }) => (
  <div
    role="group"
    aria-label="Booking view mode"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      height: HEADER_TOOLBAR_CONTROL_HEIGHT,
      boxSizing: 'border-box',
      borderRadius: 6,
      border: '1px solid var(--admin-border)',
      background: 'var(--admin-bg)',
      overflow: 'hidden',
      flexShrink: 0,
    }}
  >
    {BOOKING_EVENTS_VIEW_MODES.map((opt) => {
      const on = mode === opt.id;
      return (
        <button
          key={opt.id}
          type="button"
          title={opt.title}
          aria-pressed={on}
          onClick={() => onChange(opt.id)}
          style={{
            padding: '0 10px',
            height: '100%',
            border: 'none',
            cursor: 'pointer',
            font: on ? '600 10px/1 var(--font-mono)' : '500 10px/1 var(--font-mono)',
            letterSpacing: '.06em',
            textTransform: 'uppercase',
            background: on ? 'var(--charcoal)' : 'transparent',
            color: on ? '#fff' : 'var(--admin-muted)',
            whiteSpace: 'nowrap',
          }}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);

export default BookingEventsViewToggle;
