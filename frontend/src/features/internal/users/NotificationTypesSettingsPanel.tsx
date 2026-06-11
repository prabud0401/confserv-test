import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetNotificationTypesQuery,
  usePatchNotificationTypeMutation,
} from '@/services/api';
import { canManageNotificationTypes } from '@/lib/hasPortalPermission';
import type { RootState } from '@/store';
import type { NotificationTypeConfig } from '@/types';

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  borderRadius: 6,
  font: '400 12px/1 var(--font-sans)',
  padding: '6px 8px',
  width: '100%',
};

const cardStyle: React.CSSProperties = {
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 10,
  padding: 14,
  marginBottom: 10,
};

const NotificationTypesSettingsPanel: React.FC = () => {
  const keys = useSelector((s: RootState) => s.user.profile?.permission_keys);
  const allowed = canManageNotificationTypes(keys);
  const { data: types = [], isLoading, refetch } = useGetNotificationTypesQuery(
    { channel: 'in_app' },
    { skip: !allowed },
  );
  const [patchType] = usePatchNotificationTypeMutation();
  const [drafts, setDrafts] = useState<Record<string, Partial<NotificationTypeConfig>>>({});

  if (!allowed) {
    return (
      <p style={{ padding: 24, font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
        Your role needs <strong>manage.notifications</strong> (or User Access) to edit notification templates.
        Assign it under Roles &amp; access.
      </p>
    );
  }

  if (isLoading) {
    return <p style={{ padding: 24, color: 'var(--admin-muted)' }}>Loading notification types…</p>;
  }

  const merged = (t: NotificationTypeConfig): NotificationTypeConfig => ({
    ...t,
    ...drafts[t.type_key],
  });

  const save = async (t: NotificationTypeConfig) => {
    const d = drafts[t.type_key];
    if (!d) return;
    await patchType({ typeKey: t.type_key, data: d }).unwrap();
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[t.type_key];
      return next;
    });
    void refetch();
  };

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
      <p style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', margin: '0 0 16px' }}>
        Edit titles and messages for each alert type. Use placeholders like{' '}
        <code style={{ font: '400 10px/1 var(--font-mono)' }}>{'{booking_name}'}</code>,{' '}
        <code style={{ font: '400 10px/1 var(--font-mono)' }}>{'{email}'}</code>,{' '}
        <code style={{ font: '400 10px/1 var(--font-mono)' }}>{'{display_name}'}</code>.
        Disabled types stop new alerts of that kind.
      </p>
      {types.map((t) => {
        const row = merged(t);
        const dirty = Boolean(drafts[t.type_key]);
        return (
          <div key={t.type_key} style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <strong style={{ font: '600 13px/1 var(--font-sans)' }}>{row.label}</strong>
              <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>{t.type_key}</span>
              <label style={{ marginLeft: 'auto', font: '400 11px/1 var(--font-sans)', display: 'flex', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={row.is_enabled}
                  onChange={(e) =>
                    setDrafts((p) => ({
                      ...p,
                      [t.type_key]: { ...p[t.type_key], is_enabled: e.target.checked },
                    }))
                  }
                />
                Enabled
              </label>
            </div>
            {t.description ? (
              <p style={{ font: '400 11px/1.3 var(--font-sans)', color: 'var(--admin-dim)', margin: '0 0 10px' }}>
                {t.description}
              </p>
            ) : null}
            <div style={{ display: 'grid', gap: 8 }}>
              <label>
                <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>TITLE</span>
                <input
                  value={row.title_template}
                  onChange={(e) =>
                    setDrafts((p) => ({
                      ...p,
                      [t.type_key]: { ...p[t.type_key], title_template: e.target.value },
                    }))
                  }
                  style={{ ...inputStyle, marginTop: 4 }}
                />
              </label>
              <label>
                <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>MESSAGE</span>
                <textarea
                  value={row.message_template ?? ''}
                  rows={2}
                  onChange={(e) =>
                    setDrafts((p) => ({
                      ...p,
                      [t.type_key]: { ...p[t.type_key], message_template: e.target.value },
                    }))
                  }
                  style={{ ...inputStyle, marginTop: 4, resize: 'vertical' }}
                />
              </label>
              <label style={{ maxWidth: 160 }}>
                <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>SEVERITY</span>
                <select
                  value={row.default_severity}
                  onChange={(e) =>
                    setDrafts((p) => ({
                      ...p,
                      [t.type_key]: { ...p[t.type_key], default_severity: e.target.value },
                    }))
                  }
                  style={{ ...inputStyle, marginTop: 4 }}
                >
                  <option value="info">info</option>
                  <option value="warning">warning</option>
                  <option value="error">error</option>
                </select>
              </label>
            </div>
            {dirty ? (
              <button
                type="button"
                onClick={() => void save(t)}
                style={{
                  marginTop: 10,
                  background: 'var(--accent-blue)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  font: '500 11px/1 var(--font-sans)',
                  padding: '6px 14px',
                  cursor: 'pointer',
                }}
              >
                Save
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export default NotificationTypesSettingsPanel;
