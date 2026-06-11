import React, { useState } from 'react';
import RightDrawer from '@/components/shell/RightDrawer';
import VersionsTab from '@/components/shared/context-tabs/VersionsTab';
import type { BookingEventItemFullRow, BookingEventRow } from '@/types/bookingMirror';
import BookingFieldHistoryPanel from './BookingFieldHistoryPanel';

type Props = {
  open: boolean;
  onClose: () => void;
  bookingId: number;
  events: BookingEventRow[];
  items: BookingEventItemFullRow[];
  subtitle?: string;
};

const tabBtn = (active: boolean): React.CSSProperties => ({
  padding: '6px 10px',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  font: '600 10px/1 var(--font-mono)',
  letterSpacing: '.06em',
  textTransform: 'uppercase',
  background: active ? 'var(--admin-surface)' : 'transparent',
  color: active ? 'var(--admin-text)' : 'var(--admin-muted)',
  borderBottom: active ? '2px solid var(--accent-blue)' : '2px solid transparent',
});

const BookingFieldHistoryDrawer: React.FC<Props> = ({
  open,
  onClose,
  bookingId,
  events,
  items,
  subtitle,
}) => {
  const [tab, setTab] = useState<'changes' | 'versions'>('changes');

  return (
    <RightDrawer
      open={open}
      onClose={onClose}
      title="History"
      subtitle={subtitle}
      width={480}
    >
      <div
        style={{
          display: 'flex',
          gap: 4,
          padding: '8px 12px 0',
          borderBottom: '1px solid var(--admin-border)',
          flexShrink: 0,
        }}
      >
        <button type="button" style={tabBtn(tab === 'changes')} onClick={() => setTab('changes')}>
          Changes
        </button>
        <button type="button" style={tabBtn(tab === 'versions')} onClick={() => setTab('versions')}>
          Versions
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'auto', minHeight: 0, padding: tab === 'versions' ? '10px 12px' : 0 }}>
        {tab === 'versions' ? (
          <VersionsTab bookingId={bookingId} />
        ) : (
          <BookingFieldHistoryPanel
            bookingId={bookingId}
            events={events}
            items={items}
            enabled={open}
          />
        )}
      </div>
    </RightDrawer>
  );
};

export default BookingFieldHistoryDrawer;
