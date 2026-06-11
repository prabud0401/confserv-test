import React, { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  useClearBookingEventItemsMutation,
  useClearEventItemsMutation,
} from '@/services/bookingEventsApi';
import type { BookingEventItemFullRow } from '@/types/bookingMirror';
import { apiErrorMessage, notifyError, notifySuccess } from '@/lib/notify';

export function countDeletableItems(items: BookingEventItemFullRow[]): {
  deletable: number;
  delphi: number;
} {
  let deletable = 0;
  let delphi = 0;
  for (const it of items) {
    if (it.source === 'delphi') delphi += 1;
    else deletable += 1;
  }
  return { deletable, delphi };
}

const iconBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 28,
  height: 28,
  padding: 0,
  borderRadius: 6,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  cursor: 'pointer',
  flexShrink: 0,
};

type Props = {
  mirrorEventId: number;
  mirrorBookingId: number;
  eventItems: BookingEventItemFullRow[];
  bookingItems: BookingEventItemFullRow[];
  /** Compact icon-only (toolbar / panel header). */
  variant?: 'icon' | 'label';
  disabled?: boolean;
};

const ClearEventItemsMenu: React.FC<Props> = ({
  mirrorEventId,
  mirrorBookingId,
  eventItems,
  bookingItems,
  variant = 'icon',
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const [clearEvent, { isLoading: clearingEvent }] = useClearEventItemsMutation();
  const [clearBooking, { isLoading: clearingBooking }] = useClearBookingEventItemsMutation();
  const busy = clearingEvent || clearingBooking;

  const eventCounts = countDeletableItems(eventItems);
  const bookingCounts = countDeletableItems(bookingItems);
  const hasAny = eventCounts.deletable > 0 || bookingCounts.deletable > 0;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  if (!hasAny) return null;

  const runClearEvent = () => {
    const msg =
      `Remove ${eventCounts.deletable} line(s) from this event?` +
      (eventCounts.delphi > 0 ? ` ${eventCounts.delphi} Delphi line(s) will be kept.` : '');
    if (!window.confirm(msg)) return;
    void clearEvent({ mirrorEventId, mirrorBookingId })
      .unwrap()
      .then((res) => {
        notifySuccess(
          `Removed ${res.deleted_count} line(s)` +
            (res.skipped_delphi_count > 0 ? ` · ${res.skipped_delphi_count} Delphi kept` : ''),
        );
        setOpen(false);
      })
      .catch((err) => notifyError(apiErrorMessage(err, 'Failed to clear event lines.')));
  };

  const runClearBooking = () => {
    const msg =
      `Remove ${bookingCounts.deletable} line(s) across ALL events?` +
      (bookingCounts.delphi > 0 ? ` ${bookingCounts.delphi} Delphi line(s) will be kept.` : '');
    if (!window.confirm(msg)) return;
    void clearBooking({ mirrorBookingId })
      .unwrap()
      .then((res) => {
        notifySuccess(
          `Removed ${res.deleted_count} line(s)` +
            (res.skipped_delphi_count > 0 ? ` · ${res.skipped_delphi_count} Delphi kept` : ''),
        );
        setOpen(false);
      })
      .catch((err) => notifyError(apiErrorMessage(err, 'Failed to clear booking lines.')));
  };

  return (
    <div ref={rootRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        title="Clear line items"
        aria-label="Clear line items"
        aria-expanded={open}
        disabled={disabled || busy}
        onClick={() => setOpen((v) => !v)}
        style={{
          ...iconBtnStyle,
          opacity: disabled || busy ? 0.5 : 1,
          cursor: disabled || busy ? 'not-allowed' : 'pointer',
        }}
      >
        <Trash2 size={13} />
        {variant === 'label' ? (
          <span style={{ marginLeft: 6, font: '500 11px/1 var(--font-sans)' }}>Clear</span>
        ) : null}
      </button>
      {open ? (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            minWidth: 220,
            background: 'var(--admin-surface)',
            border: '1px solid var(--admin-border)',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,.12)',
            zIndex: 120,
            padding: 4,
          }}
        >
          {eventCounts.deletable > 0 ? (
            <button
              type="button"
              onClick={runClearEvent}
              disabled={busy}
              style={{
                width: '100%',
                padding: '8px 10px',
                border: 'none',
                background: 'transparent',
                borderRadius: 6,
                font: '500 12px/1.3 var(--font-sans)',
                color: 'var(--admin-text)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              Clear this event ({eventCounts.deletable})
            </button>
          ) : null}
          {bookingCounts.deletable > 0 ? (
            <button
              type="button"
              onClick={runClearBooking}
              disabled={busy}
              style={{
                width: '100%',
                padding: '8px 10px',
                border: 'none',
                background: 'transparent',
                borderRadius: 6,
                font: '500 12px/1.3 var(--font-sans)',
                color: 'var(--admin-text)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              Clear all events ({bookingCounts.deletable})
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default ClearEventItemsMenu;
