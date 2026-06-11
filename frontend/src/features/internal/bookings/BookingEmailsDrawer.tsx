import React from 'react';
import RightDrawer from '@/components/shell/RightDrawer';
import type { BookingMirrorFullRow } from '@/types/bookingMirror';
import EmailThreadTab from '@/components/shared/context-tabs/EmailThreadTab';

type Props = {
  open: boolean;
  onClose: () => void;
  bookingName?: string | null;
  jobId?: number | null;
  booking?: BookingMirrorFullRow | null;
  jobStatus?: string | null;
};

const BookingEmailsDrawer: React.FC<Props> = ({
  open,
  onClose,
  bookingName,
  jobId,
  booking,
  jobStatus,
}) => (
  <RightDrawer
    open={open}
    onClose={onClose}
    title="Emails"
    subtitle={bookingName ?? undefined}
    width={480}
  >
    <div style={{ flex: 1, overflow: 'auto', padding: 14, minHeight: 0 }}>
      {jobId ? (
        <EmailThreadTab jobId={jobId} booking={booking} jobStatus={jobStatus} />
      ) : (
        <div
          style={{
            padding: 24,
            textAlign: 'center',
            font: '400 13px/1.5 var(--font-sans)',
            color: 'var(--admin-dim)',
          }}
        >
          No ConfServ job linked to this booking yet. Emails appear after initiation.
        </div>
      )}
    </div>
  </RightDrawer>
);

export default BookingEmailsDrawer;
