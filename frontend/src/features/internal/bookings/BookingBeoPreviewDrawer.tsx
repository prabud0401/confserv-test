import React from 'react';
import { Download } from 'lucide-react';
import RightDrawer from '@/components/shell/RightDrawer';
import BeoDocumentView from '@/components/shared/BeoDocumentView';
import { downloadBeoAsPdf } from '@/lib/downloadBeoPdf';
import type { BookingEventRow, BookingMirrorFullRow } from '@/types/bookingMirror';

type Props = {
  open: boolean;
  onClose: () => void;
  booking: BookingMirrorFullRow;
  bookingId: number;
  events: BookingEventRow[];
};

const BookingBeoPreviewDrawer: React.FC<Props> = ({
  open,
  onClose,
  booking,
  bookingId,
  events,
}) => (
  <RightDrawer open={open} onClose={onClose} title="BEO Preview" width={780}>
    <div
      style={{
        flex: 1,
        minHeight: 0,
        overflowX: 'hidden',
        overflowY: 'auto',
        background: 'var(--admin-bg)',
      }}
    >
      {events.length === 0 ? (
        <div
          style={{
            padding: 32,
            textAlign: 'center',
            font: '400 13px/1 var(--font-sans)',
            color: 'var(--admin-dim)',
          }}
        >
          No events available for BEO preview.
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            padding: '12px 14px 20px',
          }}
        >
          {events.map((ev) => (
            <div
              key={ev.id}
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '0 2px',
                }}
              >
                <div
                  style={{
                    font: '600 10px/1 var(--font-mono)',
                    textTransform: 'uppercase',
                    letterSpacing: '.08em',
                    color: 'var(--admin-muted)',
                  }}
                >
                  {ev.event_name}
                  {ev.start_day_of_week ? ` — ${ev.start_day_of_week}` : ''}
                </div>
                <button
                  type="button"
                  title="Download BEO as PDF"
                  aria-label={`Download BEO PDF for ${ev.event_name}`}
                  onClick={() =>
                    void downloadBeoAsPdf(
                      `beo-document-${ev.id}`,
                      `BEO_${ev.event_name.replace(/[^\w.-]+/g, '_')}.pdf`,
                    )
                  }
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid var(--admin-border)',
                    background: 'var(--admin-bg)',
                    color: 'var(--admin-text)',
                    font: '500 10px/1 var(--font-sans)',
                    cursor: 'pointer',
                  }}
                >
                  <Download size={12} />
                  PDF
                </button>
              </div>
              <div
                style={{
                  background: '#fff',
                  border: '1px solid var(--admin-border)',
                  borderRadius: 8,
                  boxShadow: '0 2px 10px rgba(0,0,0,.06)',
                  overflow: 'hidden',
                }}
              >
                <BeoDocumentView
                  booking={booking}
                  activeEvent={ev}
                  bookingId={bookingId}
                  documentElementId={`beo-document-${ev.id}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </RightDrawer>
);

export default BookingBeoPreviewDrawer;
