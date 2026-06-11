import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  useApproveExternalUserMutation,
  useGetExternalUserQuery,
  useGetPortalRolesQuery,
  usePatchExternalUserMutation,
  useRejectExternalUserMutation,
} from '@/services/api';
import { formatUSDateTime } from '@/lib/dateFormat';
import { hasPortalPermission } from '@/lib/hasPortalPermission';
import UserPropertyAssignment from '@/features/internal/users/UserPropertyAssignment';
import { useAccessiblePortalProperties } from '@/features/externalUsers/useAccessiblePortalProperties';
import { useExternalUserPage } from '@/contexts/ExternalUserPageContext';
import type { ExternalUser, UserKind } from '@/types';
import { apiErrorMessage, pushNotification } from '@/lib/notify';
import type { AppDispatch } from '@/store';
import type { StaffPrefix } from '@/lib/staffContext';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { useStaffContext } from '@/hooks/useStaffContext';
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

const btnSecondary: React.CSSProperties = {
  background: 'var(--admin-bg)',
  border: '1px solid var(--admin-border)',
  borderRadius: 6,
  font: '500 11px/1 var(--font-sans)',
  padding: '8px 14px',
  cursor: 'pointer',
  color: 'var(--admin-text)',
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

type Draft = {
  email: string;
  display_name: string;
  first_name: string;
  last_name: string;
};

type Props = {
  prefix: StaffPrefix;
  externalUserId: number;
  propertyId?: number;
  listPath: string;
  listLabel?: string;
  expectedUserKind?: UserKind;
};

function draftFromUser(u: ExternalUser): Draft {
  return {
    email: u.email ?? '',
    display_name: u.display_name ?? '',
    first_name: u.first_name ?? '',
    last_name: u.last_name ?? '',
  };
}

const ExternalUserReviewPanel: React.FC<Props> = ({
  externalUserId,
  propertyId,
  listPath,
  listLabel = 'list',
  expectedUserKind,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { setDetailLabel } = useExternalUserPage();
  const { canReviewExternalUsers, profile, keys } = useStaffContext();
  const canAssignPortfolioWide = Boolean(profile?.portfolio_wide);
  const canPickAnyPortalRole = hasPortalPermission(keys, 'manage.users');
  const { data: user, isLoading, isError, refetch } = useGetExternalUserQuery({
    id: externalUserId,
    propertyId,
  });
  const { data: roles = [] } = useGetPortalRolesQuery();
  const accessibleCatalogue = useAccessiblePortalProperties();
  const assignableRoles = useMemo(() => {
    if (canPickAnyPortalRole) return roles;
    const mine = profile?.portal_role_id;
    if (!mine) return [];
    return roles.filter((r) => r.id === mine);
  }, [roles, profile?.portal_role_id, canPickAnyPortalRole]);
  const { selectedPropertyNames, allowedPropertyNames } = useAdminPropertyFilter();
  const [patchUser, { isLoading: saving }] = usePatchExternalUserMutation();
  const [approveUser, { isLoading: approving }] = useApproveExternalUserMutation();
  const [rejectUser, { isLoading: rejecting }] = useRejectExternalUserMutation();

  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [roleId, setRoleId] = useState(0);
  const [portfolioWide, setPortfolioWide] = useState(false);
  const [propertyIds, setPropertyIds] = useState<number[]>([]);
  const [sendWelcome, setSendWelcome] = useState(true);

  useEffect(() => {
    if (user) {
      setDraft(draftFromUser(user));
      setDirty(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setDetailLabel(user.display_name || user.email || `User #${user.external_user_id}`);
    }
    return () => setDetailLabel(null);
  }, [user, setDetailLabel]);

  useEffect(() => {
    if (assignableRoles.length && !roleId) setRoleId(assignableRoles[0].id);
  }, [assignableRoles, roleId]);

  useEffect(() => {
    if (propertyIds.length > 0 || !accessibleCatalogue.length) return;

    if (accessibleCatalogue.length === 1) {
      setPropertyIds([accessibleCatalogue[0].id]);
      return;
    }

    const names =
      selectedPropertyNames.length > 0
        ? selectedPropertyNames
        : allowedPropertyNames.length > 0
          ? allowedPropertyNames
          : [];
    if (names.length > 0) {
      const ids = accessibleCatalogue.filter((p) => names.includes(p.name)).map((p) => p.id);
      if (ids.length) setPropertyIds(ids);
    }
  }, [selectedPropertyNames, allowedPropertyNames, accessibleCatalogue, propertyIds.length]);

  const updateField = (field: keyof Draft, value: string) => {
    setDraft((d) => (d ? { ...d, [field]: value } : d));
    setDirty(true);
  };

  const saveEdits = async () => {
    if (!user || !draft) return;
    try {
      await patchUser({
        id: user.external_user_id,
        data: {
          email: draft.email.trim() || undefined,
          display_name: draft.display_name.trim() || undefined,
          first_name: draft.first_name.trim() || undefined,
          last_name: draft.last_name.trim() || undefined,
        },
      }).unwrap();
      setDirty(false);
      void refetch();
      pushNotification(dispatch, { title: 'Saved', message: 'User details updated.', severity: 'info' });
    } catch (e: unknown) {
      pushNotification(dispatch, {
        title: 'Save failed',
        message: apiErrorMessage(e, 'Save failed'),
        severity: 'error',
      });
    }
  };

  const reject = async () => {
    if (!user) return;
    if (!window.confirm(`Reject ${user.display_name || user.email}?`)) return;
    try {
      await rejectUser(user.external_user_id).unwrap();
      navigate(listPath);
    } catch (e: unknown) {
      pushNotification(dispatch, {
        title: 'Reject failed',
        message: apiErrorMessage(e, 'Reject failed'),
        severity: 'error',
      });
    }
  };

  const approve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !roleId) return;
    if (dirty) {
      pushNotification(dispatch, {
        title: 'Unsaved changes',
        message: 'Save edits before approving.',
        severity: 'warning',
      });
      return;
    }
    const email = (draft?.email ?? user.email ?? '').trim();
    if (!email.includes('@')) {
      pushNotification(dispatch, {
        title: 'Email required',
        message: 'Enter a valid email before approval.',
        severity: 'warning',
      });
      return;
    }
    try {
      await approveUser({
        id: user.external_user_id,
        body: {
          portal_role_id: roleId,
          portfolio_wide: portfolioWide,
          property_ids: portfolioWide ? [] : propertyIds,
          send_welcome: sendWelcome,
        },
      }).unwrap();
      navigate(listPath);
    } catch (err: unknown) {
      pushNotification(dispatch, {
        title: 'Approve failed',
        message: apiErrorMessage(err, 'Approve failed'),
        severity: 'error',
      });
    }
  };

  if (isLoading || !draft) {
    return (
      <p style={{ font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)', padding: 24 }}>
        Loading user…
      </p>
    );
  }

  if (isError || !user) {
    return (
      <p style={{ font: '400 12px/1 var(--font-sans)', color: 'var(--admin-dim)', padding: 24 }}>
        User not found or not visible for your property access.
      </p>
    );
  }

  if (user.approval_status !== 'pending') {
    return (
      <div style={{ padding: 24 }}>
        <p style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
          This user is already <strong>{user.approval_status}</strong>.
        </p>
        <button type="button" style={{ ...btnSecondary, marginTop: 12 }} onClick={() => navigate(listPath)}>
          Back to {listLabel}
        </button>
      </div>
    );
  }

  if (expectedUserKind && user.user_kind !== expectedUserKind) {
    return (
      <div style={{ padding: 24 }}>
        <p style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
          This record is not available on this page.
        </p>
        <button type="button" style={{ ...btnSecondary, marginTop: 12 }} onClick={() => navigate(listPath)}>
          Back to {listLabel}
        </button>
      </div>
    );
  }

  const introCopy =
    user.user_kind === 'client_contact'
      ? 'Client contact pending portal access. Update fields, then assign role and properties.'
      : 'Delphi account pending portal access. Update fields, then assign role and properties.';

  return (
    <div style={{ padding: 24 }}>
      <p style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', margin: '0 0 16px' }}>
        {introCopy}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 1fr) minmax(340px, 1.25fr)',
          gap: 16,
          alignItems: 'start',
        }}
      >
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
          <span style={labelStyle}>Email</span>
          <input
            type="email"
            value={draft.email}
            onChange={(e) => updateField('email', e.target.value)}
            style={inputStyle}
            readOnly={!canReviewExternalUsers}
            disabled={!canReviewExternalUsers}
          />
        </label>
        <label>
          <span style={labelStyle}>Display name</span>
          <input
            type="text"
            value={draft.display_name}
            onChange={(e) => updateField('display_name', e.target.value)}
            style={inputStyle}
            readOnly={!canReviewExternalUsers}
            disabled={!canReviewExternalUsers}
          />
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label>
            <span style={labelStyle}>First name</span>
            <input
              type="text"
              value={draft.first_name}
              onChange={(e) => updateField('first_name', e.target.value)}
              style={inputStyle}
            readOnly={!canReviewExternalUsers}
            disabled={!canReviewExternalUsers}
            />
          </label>
          <label>
            <span style={labelStyle}>Last name</span>
            <input
              type="text"
              value={draft.last_name}
              onChange={(e) => updateField('last_name', e.target.value)}
              style={inputStyle}
            readOnly={!canReviewExternalUsers}
            disabled={!canReviewExternalUsers}
            />
          </label>
        </div>
        {user.salesforce_user_id ? (
          <div>
            <span style={labelStyle}>Salesforce user id</span>
            <div style={{ font: '400 12px/1 var(--font-mono)', color: 'var(--admin-text)', marginTop: 4 }}>
              {user.salesforce_user_id}
            </div>
          </div>
        ) : null}
        <div style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
          Source: {user.source} · Last seen {formatUSDateTime(user.last_seen_at) || '—'}
        </div>
        {dirty && canReviewExternalUsers ? (
          <button type="button" style={btnSecondary} disabled={saving} onClick={() => void saveEdits()}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        ) : null}
      </div>

      {canReviewExternalUsers ? (
      <form
        onSubmit={(e) => void approve(e)}
        style={{
          background: 'var(--admin-surface)',
          border: '1px solid var(--admin-border)',
          borderRadius: 10,
          padding: 16,
        }}
      >
        <div style={{ font: '600 11px/1 var(--font-mono)', color: 'var(--admin-dim)', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 12 }}>
          Portal access on approve
        </div>
        {assignableRoles.length === 0 ? (
          <p style={{ font: '400 12px/1.4 var(--font-sans)', color: '#a16207', margin: '0 0 12px' }}>
            No portal roles configured. Add roles in User Access before approving.
          </p>
        ) : null}
        <label style={{ display: 'block', marginBottom: 12 }}>
          <span style={labelStyle}>Role</span>
          {canPickAnyPortalRole && assignableRoles.length > 1 ? (
          <select
            value={roleId}
            onChange={(e) => setRoleId(Number(e.target.value))}
            style={inputStyle}
            disabled={assignableRoles.length === 0}
          >
            {assignableRoles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          ) : (
            <div
              style={{
                ...inputStyle,
                display: 'flex',
                alignItems: 'center',
                minHeight: 32,
                color: 'var(--admin-text)',
              }}
            >
              {assignableRoles[0]?.name ?? profile?.portal_role ?? '—'}
            </div>
          )}
        </label>
        {canAssignPortfolioWide ? (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, font: '400 12px/1 var(--font-sans)' }}>
            <input
              type="checkbox"
              checked={portfolioWide}
              onChange={(e) => setPortfolioWide(e.target.checked)}
            />
            Portfolio-wide access
          </label>
        ) : null}
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, font: '400 12px/1 var(--font-sans)' }}>
          <input
            type="checkbox"
            checked={sendWelcome}
            onChange={(e) => setSendWelcome(e.target.checked)}
          />
          Send welcome email
        </label>
        {!portfolioWide ? (
          <UserPropertyAssignment
            catalogue={accessibleCatalogue}
            assignedIds={propertyIds}
            portfolioWide={false}
            onChange={setPropertyIds}
          />
        ) : null}
        <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          <button
            type="submit"
            style={btnPrimary}
            disabled={approving || !roleId || assignableRoles.length === 0 || (!portfolioWide && propertyIds.length === 0)}
          >
            {approving ? 'Approving…' : 'Approve user'}
          </button>
          <button type="button" style={btnSecondary} disabled={rejecting} onClick={() => void reject()}>
            Reject
          </button>
          <button type="button" style={btnSecondary} onClick={() => navigate(listPath)}>
            Cancel
          </button>
        </div>
      </form>
      ) : (
        <p style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
          You have read-only access to this contact. User approval requires CS permissions.
        </p>
      )}
      </div>
    </div>
  );
};

export default ExternalUserReviewPanel;
