import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LogOut, User } from 'lucide-react';
import type { RootState } from '@/store';
import { profileInitials } from '@/lib/profileDisplay';
import { useStaffContext } from '@/hooks/useStaffContext';
import { logoutApi } from '@/lib/auth';

type Props = {
  variant?: 'header' | 'sidebar';
  collapsed?: boolean;
};

const UserAvatarMenu: React.FC<Props> = ({ variant = 'header', collapsed = false }) => {
  const navigate = useNavigate();
  const user = useSelector((s: RootState) => s.user.profile);
  const { paths } = useStaffContext();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const isSidebar = variant === 'sidebar';

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const initials = profileInitials(user);

  return (
    <div ref={rootRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        title="Account"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: 28,
          height: 28,
          borderRadius: 999,
          background: isSidebar ? 'var(--sb-accent)' : 'var(--accent-blue)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          font: '600 10px/1 var(--font-sans)',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        {initials}
      </button>
      {open ? (
        <div
          style={{
            position: 'absolute',
            ...(isSidebar
              ? { bottom: 'calc(100% + 6px)', left: 0 }
              : { top: 'calc(100% + 6px)', right: 0 }),
            minWidth: 168,
            background: 'var(--admin-surface)',
            border: '1px solid var(--admin-border)',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,.12)',
            zIndex: 100,
            padding: 4,
          }}
        >
          {!collapsed && isSidebar && user?.email ? (
            <div
              style={{
                padding: '6px 10px 8px',
                font: '400 10px/1.3 var(--font-sans)',
                color: 'var(--admin-muted)',
                borderBottom: '1px solid var(--admin-border)',
                marginBottom: 4,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user.email}
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => {
              navigate(paths.profile);
              setOpen(false);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 10px',
              border: 'none',
              background: 'transparent',
              borderRadius: 6,
              font: '500 12px/1 var(--font-sans)',
              color: 'var(--admin-text)',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <User size={14} />
            Profile
          </button>
          <button
            type="button"
            onClick={() => {
              void logoutApi().then(() => {
                window.location.href = '/';
              });
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 10px',
              border: 'none',
              background: 'transparent',
              borderRadius: 6,
              font: '500 12px/1 var(--font-sans)',
              color: '#ef4444',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <LogOut size={14} />
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default UserAvatarMenu;
