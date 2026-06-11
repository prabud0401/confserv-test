import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { usePatchMyProfileMutation } from '@/services/api';
import { useRefreshPortalProfile } from '@/hooks/useRefreshPortalProfile';
import { profileDisplayName, profileInitials } from '@/lib/profileDisplay';
import { apiErrorMessage, pushNotification } from '@/lib/notify';
import type { RootState } from '@/store';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@/store';

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  borderRadius: 6,
  font: '400 12px/1 var(--font-sans)',
  padding: '6px 10px',
  width: '100%',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  font: '600 9px/1 var(--font-mono)',
  letterSpacing: '.1em',
  textTransform: 'uppercase',
  color: 'var(--admin-dim)',
  marginBottom: 4,
};

const readOnlyStyle: React.CSSProperties = {
  ...inputStyle,
  opacity: 0.65,
  cursor: 'not-allowed',
};

const btnPrimary: React.CSSProperties = {
  background: 'var(--accent-blue)',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  font: '500 11px/1 var(--font-sans)',
  padding: '8px 14px',
  cursor: 'pointer',
};

const ProfileSettingsPanel: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((s: RootState) => s.user.profile);
  const refreshProfile = useRefreshPortalProfile();
  const [patchProfile, { isLoading: saving }] = usePatchMyProfileMutation();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    receive_emails: true,
  });
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name ?? '',
        last_name: user.last_name ?? '',
        receive_emails: user.receive_emails ?? true,
      });
      setDirty(false);
    }
  }, [user]);

  const save = async () => {
    try {
      await patchProfile({
        first_name: form.first_name.trim() || null,
        last_name: form.last_name.trim() || null,
        receive_emails: form.receive_emails,
      }).unwrap();
      await refreshProfile();
      setDirty(false);
      pushNotification(dispatch, { title: 'Profile saved', severity: 'info' });
    } catch (e: unknown) {
      pushNotification(dispatch, {
        title: 'Save failed',
        message: apiErrorMessage(e, 'Save failed'),
        severity: 'error',
      });
    }
  };

  if (!user) {
    return (
      <p style={{ padding: 24, font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
        Sign in to view your profile.
      </p>
    );
  }

  const propertyLabel = user.portfolio_wide
    ? 'All properties (portfolio-wide)'
    : user.properties?.length
      ? user.properties.map((p) => p.name).join(', ')
      : 'No properties assigned';

  return (
    <div style={{ padding: 24, maxWidth: 480 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'var(--accent-blue)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            font: '600 16px/1 var(--font-sans)',
            flexShrink: 0,
          }}
        >
          {profileInitials(user)}
        </div>
        <div>
          <div style={{ font: '600 15px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>
            {profileDisplayName(user)}
          </div>
          <div style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)', marginTop: 2 }}>
            {user.email}
          </div>
        </div>
      </div>

      <div
        style={{
          background: 'var(--admin-surface)',
          border: '1px solid var(--admin-border)',
          borderRadius: 10,
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <label>
          <span style={labelStyle}>First name</span>
          <input
            value={form.first_name}
            onChange={(e) => {
              setForm((f) => ({ ...f, first_name: e.target.value }));
              setDirty(true);
            }}
            style={inputStyle}
          />
        </label>
        <label>
          <span style={labelStyle}>Last name</span>
          <input
            value={form.last_name}
            onChange={(e) => {
              setForm((f) => ({ ...f, last_name: e.target.value }));
              setDirty(true);
            }}
            style={inputStyle}
          />
        </label>
        <label>
          <span style={labelStyle}>Email</span>
          <input value={user.email} readOnly style={readOnlyStyle} />
        </label>
        <label>
          <span style={labelStyle}>Role</span>
          <input value={user.portal_role ?? '—'} readOnly style={readOnlyStyle} />
        </label>
        <label>
          <span style={labelStyle}>Status</span>
          <input value={user.is_active ? 'Active' : 'Inactive'} readOnly style={readOnlyStyle} />
        </label>
        <label>
          <span style={labelStyle}>Property access</span>
          <textarea
            value={propertyLabel}
            readOnly
            rows={Math.min(4, Math.max(2, (user.properties?.length ?? 0) + 1))}
            style={{ ...readOnlyStyle, resize: 'vertical', font: '400 11px/1.4 var(--font-sans)' }}
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, font: '400 12px/1 var(--font-sans)' }}>
          <input
            type="checkbox"
            checked={form.receive_emails}
            onChange={(e) => {
              setForm((f) => ({ ...f, receive_emails: e.target.checked }));
              setDirty(true);
            }}
          />
          Receive email notifications
        </label>
      </div>

      <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
        <button type="button" style={btnPrimary} disabled={!dirty || saving} onClick={() => void save()}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
      <p style={{ font: '400 10px/1.4 var(--font-sans)', color: 'var(--admin-dim)', marginTop: 12 }}>
        Role and property access are managed by an administrator in User Access.
      </p>
    </div>
  );
};

export default ProfileSettingsPanel;
