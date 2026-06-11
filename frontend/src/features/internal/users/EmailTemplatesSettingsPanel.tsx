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

const badgeStyle: React.CSSProperties = {
  display: 'inline-block',
  font: '500 9px/1 var(--font-mono)',
  padding: '2px 6px',
  borderRadius: 4,
  background: 'var(--admin-bg)',
  border: '1px solid var(--admin-border)',
  color: 'var(--admin-dim)',
  letterSpacing: '.04em',
  textTransform: 'uppercase',
};

const EmailTemplatesSettingsPanel: React.FC = () => {
  const keys = useSelector((s: RootState) => s.user.profile?.permission_keys);
  const allowed = canManageNotificationTypes(keys);
  const { data: types = [], isLoading, refetch } = useGetNotificationTypesQuery(
    { channel: 'email' },
    { skip: !allowed },
  );
  const [patchType] = usePatchNotificationTypeMutation();
  const [drafts, setDrafts] = useState<Record<string, Partial<NotificationTypeConfig>>>({});

  if (!allowed) {
    return (
      <p style={{ padding: 24, font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
        Your role needs <strong>manage.notifications</strong> (or User Access) to edit email templates.
      </p>
    );
  }

  if (isLoading) {
    return <p style={{ padding: 24, color: 'var(--admin-muted)' }}>Loading email templates…</p>;
  }

  if (types.length === 0) {
    return (
      <p style={{ padding: 24, font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
        No outbound email templates configured yet. Run the EM-1 seed migration to add email type keys.
      </p>
    );
  }

  const merged = (t: NotificationTypeConfig): NotificationTypeConfig => ({
    ...t,
    ...drafts[t.type_key],
  });

  const set = (key: string, field: string, value: unknown) =>
    setDrafts((p) => ({ ...p, [key]: { ...p[key], [field]: value } }));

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
        Configure outbound email templates. Use placeholders like{' '}
        <code style={{ font: '400 10px/1 var(--font-mono)' }}>{'{booking_name}'}</code>,{' '}
        <code style={{ font: '400 10px/1 var(--font-mono)' }}>{'{property_name}'}</code>,{' '}
        <code style={{ font: '400 10px/1 var(--font-mono)' }}>{'{portal_url}'}</code>,{' '}
        <code style={{ font: '400 10px/1 var(--font-mono)' }}>{'{greeting_name}'}</code>,{' '}
        <code style={{ font: '400 10px/1 var(--font-mono)' }}>{'{otp_code}'}</code>.
        Disabled templates fall back to hardcoded defaults.
      </p>
      {types.map((t) => {
        const row = merged(t);
        const dirty = Boolean(drafts[t.type_key]);
        return (
          <div key={t.type_key} style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
              <strong style={{ font: '600 13px/1 var(--font-sans)' }}>{row.label}</strong>
              <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>{t.type_key}</span>
              {row.requires_session_link && <span style={badgeStyle}>portal link</span>}
              {row.requires_otp && <span style={badgeStyle}>otp</span>}
              <label style={{ marginLeft: 'auto', font: '400 11px/1 var(--font-sans)', display: 'flex', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={row.is_enabled}
                  onChange={(e) => set(t.type_key, 'is_enabled', e.target.checked)}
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
                <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>SUBJECT</span>
                <input
                  value={row.subject_template ?? ''}
                  onChange={(e) => set(t.type_key, 'subject_template', e.target.value)}
                  placeholder="Email subject line (merge fields supported)"
                  style={{ ...inputStyle, marginTop: 4 }}
                />
              </label>
              <label>
                <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>BODY HTML</span>
                <textarea
                  value={row.body_html_template ?? ''}
                  rows={6}
                  onChange={(e) => set(t.type_key, 'body_html_template', e.target.value)}
                  placeholder="HTML email body (leave blank to use default)"
                  style={{ ...inputStyle, marginTop: 4, resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: 11 }}
                />
              </label>
              <label>
                <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>BODY TEXT</span>
                <textarea
                  value={row.body_text_template ?? ''}
                  rows={3}
                  onChange={(e) => set(t.type_key, 'body_text_template', e.target.value)}
                  placeholder="Plain-text fallback (optional)"
                  style={{ ...inputStyle, marginTop: 4, resize: 'vertical' }}
                />
              </label>
              <label style={{ maxWidth: 320 }}>
                <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>REPLY-TO</span>
                <input
                  value={row.reply_to ?? ''}
                  onChange={(e) => set(t.type_key, 'reply_to', e.target.value)}
                  placeholder="Optional reply-to address"
                  style={{ ...inputStyle, marginTop: 4 }}
                />
              </label>
              {row.requires_session_link && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-dim)', marginTop: 2 }}>
                  <input
                    type="checkbox"
                    checked={row.requires_otp}
                    onChange={(e) => set(t.type_key, 'requires_otp', e.target.checked)}
                  />
                  Require OTP verification before portal access
                </label>
              )}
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

export default EmailTemplatesSettingsPanel;
