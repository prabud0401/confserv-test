import React from 'react';
import { useParams } from 'react-router-dom';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import BookingWorkspace from '@/components/shared/BookingWorkspace';

const AdminBookingDetailPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { basePath } = useStaffPrefix();
  const id = Number(bookingId);

  if (!id || isNaN(id)) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div style={{ font: '400 13px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>Invalid booking ID.</div>
      </div>
    );
  }

  return <BookingWorkspace bookingId={id} navigatePrefix={`${basePath}/bookings`} />;
};

export default AdminBookingDetailPage;
