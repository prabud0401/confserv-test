import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Clock, Eye, Send } from 'lucide-react';
import type { BookingJobEnriched } from '@/types/bookingJob';
import BookingJobAssignButton from './BookingJobAssignButton';
import { staffBookingDetailPath } from './bookingDetailRoutes';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { useInitiatePortalLink } from '@/contexts/InitiatePortalLinkContext';
import { deferBooking } from '@/lib/deferredBookings';
import { notifySuccess } from '@/lib/notify';

const iconBtn = (primary?: boolean, disabled?: boolean): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 26,
  height: 26,
  padding: 0,
  borderRadius: 6,
  background: primary && !disabled ? 'var(--charcoal)' : 'transparent',
  border: `1px solid ${primary && !disabled ? 'var(--charcoal)' : 'var(--admin-border)'}`,
  color: primary && !disabled ? '#fff' : 'var(--admin-muted)',
  cursor: disabled ? 'not-allowed' : 'pointer',
  opacity: disabled ? 0.38 : 1,
  flexShrink: 0,
});

const IconActionBtn: React.FC<{
  label: string;
  primary?: boolean;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}> = ({ label, primary, disabled, onClick, children }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    style={iconBtn(primary, disabled)}
    onClick={disabled ? (e) => e.stopPropagation() : onClick}
  >
    {children}
  </button>
);

type Props = {
  job: BookingJobEnriched | undefined;
  mirrorBookingId: number;
  navigatePrefix?: string;
  /** CS bookings table: Initiate + Defer + Assign only (view via Booking column). */
  alwaysShowWorkflow?: boolean;
};

const BookingJobActionCell: React.FC<Props> = ({
  job,
  mirrorBookingId,
  navigatePrefix: navigatePrefixProp,
  alwaysShowWorkflow = false,
}) => {
  const navigate = useNavigate();
  const { openInitiatePortalLink } = useInitiatePortalLink();
  const { basePath } = useStaffPrefix();
  const navigatePrefix = navigatePrefixProp ?? basePath;
  const stop = (e: React.MouseEvent) => e.stopPropagation();
  const onDefer = (e: React.MouseEvent) => {
    e.stopPropagation();
    deferBooking(mirrorBookingId);
    notifySuccess('Booking deferred — hidden from main list');
  };
  const workspacePath = staffBookingDetailPath(navigatePrefix, mirrorBookingId);
  const viewPath = workspacePath;
  const iconSize = 13;

  const viewBtn = (
    <IconActionBtn label="View booking" onClick={() => navigate(viewPath)}>
      <Eye size={iconSize} color="currentColor" />
    </IconActionBtn>
  );

  if (alwaysShowWorkflow) {
    const status = (job?.status || '').toUpperCase();
    const workflowActive = !job || status === 'PENDING' || status === 'FAILED';
    const isInitiated = !workflowActive;
    return (
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }} onClick={stop}>
        <IconActionBtn
          label={isInitiated ? 'Send Reminder' : 'Initiate'}
          primary={!isInitiated}
          onClick={() => openInitiatePortalLink(mirrorBookingId)}
        >
          {isInitiated ? (
            <Bell size={iconSize} color="currentColor" />
          ) : (
            <Send size={iconSize} color="currentColor" />
          )}
        </IconActionBtn>
      </div>
    );
  }

  if (!job) {
    return (
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }} onClick={stop}>
        {viewBtn}
      </div>
    );
  }

  const status = (job.status || 'PENDING').toUpperCase();

  if (status === 'PENDING') {
    return (
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }} onClick={stop}>
        {viewBtn}
        <IconActionBtn
          label="Initiate"
          primary
          onClick={() => openInitiatePortalLink(mirrorBookingId)}
        >
          <Send size={iconSize} color="currentColor" />
        </IconActionBtn>
        <IconActionBtn label="Defer" onClick={onDefer}>
          <Clock size={iconSize} color="currentColor" />
        </IconActionBtn>
        <BookingJobAssignButton job={job} mirrorBookingId={mirrorBookingId} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }} onClick={stop}>
      {viewBtn}
    </div>
  );
};

export default BookingJobActionCell;
