import React from 'react';
import SectionColumnsDrawer from '@/features/tableViews/SectionColumnsDrawer';
import { BOOKING_TABLE_VIEW_KEY } from '@/features/bookings/bookingTableConfig';

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: (columnOrder: string[]) => void;
};

/** Booking table column picker — same editor as Settings → Main tables → Booking table. */
const BookingTableColumnsDrawer: React.FC<Props> = ({ open, onClose, onSaved }) => (
  <SectionColumnsDrawer
    open={open}
    onClose={onClose}
    viewKey={BOOKING_TABLE_VIEW_KEY}
    title="Booking table columns"
    subtitle="Show, hide, and reorder columns"
    onSaved={onSaved}
  />
);

export default BookingTableColumnsDrawer;
