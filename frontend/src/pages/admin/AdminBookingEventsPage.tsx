import React from 'react';
import { useParams } from 'react-router-dom';
import BookingDetailView from '@/features/internal/bookings/BookingDetailView';
import BookingEventsWorkspaceView from '@/features/internal/bookings/BookingEventsWorkspaceView';
import { makeBookingRoutes } from '@/features/bookings/bookingDetailRoutes';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { useCsBookingsList } from '@/contexts/CsBookingsListContext';

const AdminBookingEventsPage: React.FC = () => {
  const { basePath } = useStaffPrefix();
  const { bookingId } = useParams<{ bookingId: string }>();
  const id = Number(bookingId);
  const { bookingEventsViewMode } = useCsBookingsList();
  const routes = makeBookingRoutes(basePath, 'cs');

  if (!id || isNaN(id)) {
    return null;
  }

  if (bookingEventsViewMode === 'workspace') {
    return <BookingEventsWorkspaceView routes={routes} />;
  }

  return <BookingDetailView routes={routes} />;
};

export default AdminBookingEventsPage;
