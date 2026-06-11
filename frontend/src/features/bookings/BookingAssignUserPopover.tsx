import React, { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useGetAssignableUsersQuery } from '@/services/api';
import { usePatchBookingJobMutation } from '@/services/bookingEventsApi';
import { apiErrorMessage, pushNotification } from '@/lib/notify';
import type { AppDispatch } from '@/store';

type Props = {
  jobId: number;
  mirrorBookingId: number;
  currentAssigneeId: number | null | undefined;
  onAssigned?: () => void;
  onClose: () => void;
  anchorRect: DOMRect | null;
};

const panelStyle: React.CSSProperties = {
  position: 'fixed',
  zIndex: 3000,
  minWidth: 220,
  maxWidth: 280,
  maxHeight: 280,
  overflow: 'auto',
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 10,
  boxShadow: '0 8px 24px rgba(0,0,0,.18)',
  padding: 6,
};

const itemStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  textAlign: 'left',
  padding: '8px 10px',
  border: 'none',
  borderRadius: 6,
  background: 'transparent',
  font: '400 12px/1.3 var(--font-sans)',
  color: 'var(--admin-text)',
  cursor: 'pointer',
};

const BookingAssignUserPopover: React.FC<Props> = ({
  jobId,
  mirrorBookingId,
  currentAssigneeId,
  onAssigned,
  onClose,
  anchorRect,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { data: users = [], isLoading } = useGetAssignableUsersQuery();
  const [patchJob, { isLoading: saving }] = usePatchBookingJobMutation();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 80, left: 80 });

  useEffect(() => {
    if (anchorRect) {
      setPos({
        top: Math.min(anchorRect.bottom + 4, window.innerHeight - 300),
        left: Math.min(anchorRect.left, window.innerWidth - 300),
      });
    }
  }, [anchorRect]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const assign = async (externalUserId: number | null) => {
    try {
      await patchJob({ jobId, assigned_external_user_id: externalUserId }).unwrap();
      onAssigned?.();
      onClose();
    } catch (e: unknown) {
      pushNotification(dispatch, {
        title: 'Assign failed',
        message: apiErrorMessage(e, 'Assign failed'),
        severity: 'error',
        notification_type: 'assign_failed',
        mirror_booking_id: mirrorBookingId,
      });
    }
  };

  return (
    <div ref={ref} style={{ ...panelStyle, top: pos.top, left: pos.left }} role="dialog" aria-label="Assign user">
      <div
        style={{
          font: '600 10px/1 var(--font-mono)',
          color: 'var(--admin-dim)',
          letterSpacing: '.12em',
          textTransform: 'uppercase',
          padding: '6px 10px 4px',
        }}
      >
        Assign booking
      </div>
      {isLoading || saving ? (
        <p style={{ padding: 10, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading…</p>
      ) : (
        <>
          <button type="button" style={itemStyle} onClick={() => void assign(null)}>
            Unassigned
          </button>
          {users.map((u) => (
            <button
              key={u.external_user_id}
              type="button"
              style={{
                ...itemStyle,
                ...(u.external_user_id === currentAssigneeId
                  ? { background: 'rgba(74,158,255,.12)' }
                  : {}),
              }}
              onClick={() => void assign(u.external_user_id)}
            >
              {u.display_name}
              {u.approval_status === 'pending' ? (
                <span style={{ color: 'var(--admin-dim)', fontSize: 10 }}> (pending)</span>
              ) : null}
            </button>
          ))}
        </>
      )}
    </div>
  );
};

export default BookingAssignUserPopover;
