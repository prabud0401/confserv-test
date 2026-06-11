import React from 'react';
import { useParams } from 'react-router-dom';
import EventDetailView from '@/features/internal/bookings/EventDetailView';
import BookingEventsWorkspaceView from '@/features/internal/bookings/BookingEventsWorkspaceView';
import { makeBookingRoutes } from '@/features/bookings/bookingDetailRoutes';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { useCsBookingsList } from '@/contexts/CsBookingsListContext';

const AdminBookingEventDetailPage: React.FC = () => {
  const { basePath } = useStaffPrefix();
  const { bookingId, eventId } = useParams<{ bookingId: string; eventId: string }>();
  const bId = Number(bookingId);
  const eId = Number(eventId);
  const { bookingEventsViewMode } = useCsBookingsList();
  const routes = makeBookingRoutes(basePath, 'cs');

  if (!bId || isNaN(bId) || !eId || isNaN(eId)) {
    return null;
  }

  if (bookingEventsViewMode === 'workspace') {
    return <BookingEventsWorkspaceView routes={routes} initialActiveEventId={eId} />;
  }

  return <EventDetailView routes={routes} />;
};

export default AdminBookingEventDetailPage;
