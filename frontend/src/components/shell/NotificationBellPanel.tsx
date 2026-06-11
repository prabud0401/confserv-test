import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useGetNotificationOpenCountQuery,
  useGetNotificationsQuery,
  usePatchNotificationMutation,
} from '@/services/bookingEventsApi';
import { useGetPortalPropertiesCatalogueQuery } from '@/services/api';
import { formatUSDateTime } from '@/lib/dateFormat';
import { staffBookingDetailPath } from '@/features/bookings/bookingDetailRoutes';
import { useStaffContext } from '@/hooks/useStaffContext';

type Props = {
  activePropertyName: string;
  onClose: () => void;
};

const NotificationBellPanel: React.FC<Props> = ({ activePropertyName, onClose }) => {
  const navigate = useNavigate();
  const { paths, basePath, canActOnNotifications: canAct, canReviewExternalUsers: canReviewUsers } = useStaffContext();
  const { data: catalogue = [] } = useGetPortalPropertiesCatalogueQuery();
  const propertyId = useMemo(() => {
    if (!activePropertyName) return undefined;
    return catalogue.find((p) => p.name === activePropertyName)?.id;
  }, [catalogue, activePropertyName]);

  const { data: items = [], isLoading } = useGetNotificationsQuery({
    property_id: propertyId,
    status: 'open',
    limit: 40,
  });
  const { data: countData } = useGetNotificationOpenCountQuery(
    propertyId != null ? { property_id: propertyId } : undefined,
  );
  const [patch] = usePatchNotificationMutation();

  const resolve = async (id: number, status: 'resolved' | 'dismissed') => {
    await patch({ id, status }).unwrap();
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 'calc(100% + 6px)',
        right: 0,
        width: 320,
        maxHeight: 360,
        overflow: 'auto',
        background: 'var(--admin-surface)',
        border: '1px solid var(--admin-border)',
        borderRadius: 10,
        boxShadow: '0 8px 24px rgba(0,0,0,.15)',
        zIndex: 2500,
      }}
    >
      <div
        style={{
          padding: '10px 12px',
          borderBottom: '1px solid var(--admin-border)',
          font: '600 10px/1 var(--font-mono)',
          color: 'var(--admin-dim)',
          letterSpacing: '.12em',
          textTransform: 'uppercase',
        }}
      >
        Notifications {countData ? `(${countData.open_count})` : ''}
      </div>
      {isLoading ? (
        <p style={{ padding: 12, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading…</p>
      ) : items.length === 0 ? (
        <p style={{ padding: 12, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>No open alerts.</p>
      ) : (
        items.map((n) => (
          <div
            key={n.notification_id}
            style={{
              padding: '10px 12px',
              borderBottom: '1px solid var(--admin-border)',
            }}
          >
            <div style={{ font: '500 12px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>{n.title}</div>
            {n.message ? (
              <div style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)', marginTop: 4 }}>
                {n.message}
              </div>
            ) : null}
            <div style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)', marginTop: 6 }}>
              {formatUSDateTime(n.created_at)}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {canReviewUsers && n.notification_type === 'user_pending_review' && n.external_user_id ? (
                <button
                  type="button"
                  style={{
                    font: '500 10px/1 var(--font-sans)',
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid var(--accent-blue)',
                    background: 'rgba(74,158,255,.10)',
                    color: 'var(--accent-blue)',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    navigate(paths.userApprovalDetail(n.external_user_id!));
                    onClose();
                  }}
                >
                  Review user
                </button>
              ) : null}
              {n.mirror_booking_id ? (
                <button
                  type="button"
                  style={{
                    font: '500 10px/1 var(--font-sans)',
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid var(--admin-border)',
                    background: 'var(--admin-bg)',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    const bid = n.mirror_booking_id;
                    if (bid == null) return;
                    navigate(staffBookingDetailPath(basePath, bid));
                    onClose();
                  }}
                >
                  View booking
                </button>
              ) : null}
              {canAct ? (
                <>
                  <button
                    type="button"
                    style={{
                      font: '500 10px/1 var(--font-sans)',
                      padding: '4px 8px',
                      borderRadius: 6,
                      border: 'none',
                      background: 'var(--accent-blue)',
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                    onClick={() => void resolve(n.notification_id, 'resolved')}
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    style={{
                      font: '500 10px/1 var(--font-sans)',
                      padding: '4px 8px',
                      borderRadius: 6,
                      border: '1px solid var(--admin-border)',
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                    onClick={() => void resolve(n.notification_id, 'dismissed')}
                  >
                    Dismiss
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ))
      )}
      {canReviewUsers && items.some((n) => n.notification_type === 'user_pending_review') ? (
        <div style={{ padding: 10 }}>
          <button
            type="button"
            style={{
              width: '100%',
              font: '500 11px/1 var(--font-sans)',
              padding: '8px',
              borderRadius: 6,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              cursor: 'pointer',
            }}
            onClick={() => {
              navigate(paths.userApprovals);
              onClose();
            }}
          >
            All pending users
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default NotificationBellPanel;
