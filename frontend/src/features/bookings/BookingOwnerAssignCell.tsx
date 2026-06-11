import React, { useRef, useState } from 'react';
import { UserPlus } from 'lucide-react';
import type { BookingJobEnriched } from '@/types/bookingJob';
import BookingAssignUserPopover from './BookingAssignUserPopover';

type Props = {
  job: BookingJobEnriched | undefined;
  mirrorBookingId: number;
  /** Delphi owner name from mirror booking */
  ownerName?: string | null;
  disabled?: boolean;
};

/** Owner column: icon + name; click opens assign popover. */
const BookingOwnerAssignCell: React.FC<Props> = ({
  job,
  mirrorBookingId,
  ownerName,
  disabled,
}) => {
  const [open, setOpen] = useState(false);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const displayName =
    job?.assigned_display_name?.trim() || ownerName?.trim() || 'Unassigned';
  const canAssign = Boolean(job?.id) && !disabled;

  const onClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canAssign) return;
    setAnchorRect(btnRef.current?.getBoundingClientRect() ?? null);
    setOpen(true);
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={onClick}
        disabled={!canAssign}
        title={
          !job?.id
            ? 'Assign (initiate job first)'
            : canAssign
              ? `Change owner: ${displayName}`
              : displayName
        }
        aria-label={canAssign ? `Change owner: ${displayName}` : displayName}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: 0,
          margin: 0,
          border: 'none',
          background: 'none',
          font: '400 12px/1 var(--font-sans)',
          color: canAssign ? 'var(--admin-text)' : 'var(--admin-muted)',
          cursor: canAssign ? 'pointer' : 'default',
          opacity: !canAssign && !job?.id ? 0.65 : 1,
          maxWidth: '100%',
          textAlign: 'left',
        }}
      >
        <UserPlus
          size={13}
          color={canAssign ? 'var(--accent-blue)' : 'var(--admin-dim)'}
          style={{ flexShrink: 0 }}
        />
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {displayName}
        </span>
      </button>
      {open && job?.id ? (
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

export default BookingOwnerAssignCell;
