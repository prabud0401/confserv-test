import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import type { BookingJobEnriched } from '@/types/bookingJob';
import BookingAssignUserPopover from './BookingAssignUserPopover';

const iconBtn = (disabled?: boolean): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 26,
  height: 26,
  padding: 0,
  borderRadius: 6,
  background: 'transparent',
  border: '1px solid var(--admin-border)',
  color: 'var(--admin-muted)',
  cursor: disabled ? 'not-allowed' : 'pointer',
  opacity: disabled ? 0.38 : 1,
  flexShrink: 0,
});

type Props = {
  job: BookingJobEnriched | undefined;
  mirrorBookingId: number;
  disabled?: boolean;
};

/** Isolated assign control — does not alter other action buttons. */
const BookingJobAssignButton: React.FC<Props> = ({ job, mirrorBookingId, disabled }) => {
  const [open, setOpen] = useState(false);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const btnRef = React.useRef<HTMLButtonElement>(null);

  if (!job?.id) {
    return (
      <button
        type="button"
        aria-label="Assign"
        title="Assign (initiate job first)"
        disabled
        style={iconBtn(true)}
        onClick={(e) => e.stopPropagation()}
      >
        <UserPlus size={13} color="currentColor" />
      </button>
    );
  }

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label="Assign user"
        title={job.assigned_display_name ? `Assigned: ${job.assigned_display_name}` : 'Assign user'}
        disabled={disabled}
        style={iconBtn(disabled)}
        onClick={(e) => {
          e.stopPropagation();
          if (disabled) return;
          setAnchorRect(btnRef.current?.getBoundingClientRect() ?? null);
          setOpen(true);
        }}
      >
        <UserPlus size={13} color="currentColor" />
      </button>
      {open ? (
        <BookingAssignUserPopover
          jobId={job.id}
          mirrorBookingId={mirrorBookingId}
          currentAssigneeId={job.assigned_external_user_id}
          anchorRect={anchorRect}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
};

export default BookingJobAssignButton;
