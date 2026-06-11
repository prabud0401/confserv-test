import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Bell } from 'lucide-react';
import { canViewNotifications } from '@/lib/hasPortalPermission';
import type { RootState } from '@/store';
import { useGetNotificationOpenCountQuery } from '@/services/bookingEventsApi';
import { useGetPortalPropertiesCatalogueQuery } from '@/services/api';
import NotificationBellPanel from './NotificationBellPanel';

type Props = {
  activePropertyName: string;
};

const NotificationBellTrigger: React.FC<Props> = ({ activePropertyName }) => {
  const keys = useSelector((s: RootState) => s.user.profile?.permission_keys);
  const canView = canViewNotifications(keys);
  const [open, setOpen] = useState(false);
  const { data: catalogue = [] } = useGetPortalPropertiesCatalogueQuery(undefined, { skip: !canView });
  const propertyId = React.useMemo(() => {
    if (!activePropertyName) return undefined;
    return catalogue.find((p) => p.name === activePropertyName)?.id;
  }, [catalogue, activePropertyName]);

  const { data: countData } = useGetNotificationOpenCountQuery(
    propertyId != null ? { property_id: propertyId } : undefined,
    { pollingInterval: 30_000, refetchOnMountOrArgChange: true, skip: !canView },
  );
  const openCount = countData?.open_count ?? 0;

  if (!canView) return null;

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: open ? 'var(--admin-bg)' : 'transparent',
          border: '1px solid var(--admin-border)',
          cursor: 'pointer',
          position: 'relative',
        }}
      >
        <Bell size={13} color="var(--admin-dim)" />
        {openCount > 0 ? (
          <span
            style={{
              position: 'absolute',
              top: 3,
              right: 3,
              minWidth: 7,
              height: 7,
              borderRadius: 999,
              background: '#ef4444',
              border: '1.5px solid var(--admin-surface)',
            }}
          />
        ) : null}
      </button>
      {open ? (
        <NotificationBellPanel activePropertyName={activePropertyName} onClose={() => setOpen(false)} />
      ) : null}
    </div>
  );
};

export default NotificationBellTrigger;
