import React, { useCallback, useState } from 'react';
import { usePortal } from './PortalContext';
import BookingEventsWorkspaceView from '@/features/internal/bookings/BookingEventsWorkspaceView';
import LandingWelcomeModal from './LandingWelcomeModal';

function welcomeStorageKey(sessionToken: string): string {
  return `confserv_client_welcome_dismissed_${sessionToken}`;
}

const ClientPortalPage: React.FC = () => {
  const { booking, sessionToken, hotelName, clientFirstName } = usePortal();
  const contactParts = (booking.booking_contact_name || clientFirstName || 'Guest').trim().split(/\s+/);
  const initials =
    contactParts.length >= 2
      ? `${contactParts[0][0]}${contactParts[contactParts.length - 1][0]}`.toUpperCase()
      : contactParts[0]?.[0]?.toUpperCase() || '?';
  const displayName = contactParts.join(' ');

  const [welcomeOpen, setWelcomeOpen] = useState(() => {
    try {
      return sessionStorage.getItem(welcomeStorageKey(sessionToken)) !== '1';
    } catch {
      return true;
    }
  });

  const dismissWelcome = useCallback(() => {
    setWelcomeOpen(false);
    try {
      sessionStorage.setItem(welcomeStorageKey(sessionToken), '1');
    } catch {
      /* ignore */
    }
  }, [sessionToken]);

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'var(--admin-bg)',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          background: 'var(--admin-surface)',
          borderBottom: '1px solid var(--admin-border)',
          padding: '10px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              backgroundColor: '#1e293b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                fontSize: 11,
                color: '#ffffff',
                lineHeight: 1,
              }}
            >
              CS
            </span>
          </div>
          <span
            style={{
              fontWeight: 600,
              fontSize: 15,
              color: 'var(--admin-text)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {hotelName}
          </span>
        </div>

        <span
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: 'var(--admin-text)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            textAlign: 'center',
            flex: 1,
            minWidth: 0,
          }}
        >
          {booking.booking_name}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: '#e0e7ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 600,
              color: '#3730a3',
            }}
          >
            {initials}
          </div>
          <span style={{ fontSize: 13, color: 'var(--admin-dim)' }}>{displayName}</span>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <BookingEventsWorkspaceView clientMode mirrorBookingId={booking.id} />
      </div>

      <LandingWelcomeModal open={welcomeOpen} onStartForm={dismissWelcome} onClose={dismissWelcome} />
    </div>
  );
};

export default ClientPortalPage;
