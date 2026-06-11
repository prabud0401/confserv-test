import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetPortalAccessUsersQuery,
  useGetPortalRolesQuery,
  useGetPortalAccessDetailQuery,
  useGetPortalPropertiesCatalogueQuery,
  useGetPortalPermissionsQuery,
  useGetRolePermissionIdsQuery,
  useCreatePortalAccessUserMutation,
  useUpdatePortalAccessUserMutation,
  useDeletePortalAccessUserMutation,
  useSetPortalAccessPropertiesMutation,
  useSetRolePermissionsMutation,
} from '@/services/api';
import { Plus, Search, UserPlus } from 'lucide-react';
import UserPropertyAssignment from './users/UserPropertyAssignment';
import RoleAccessDiagram from './users/RoleAccessDiagram';
import RoleManager from './users/RoleManager';
import { PORTAL_PERMISSION_CATALOG } from './users/portalPermissionCatalog';
import { staffNavPanelStyle, staffPanelBarStyle } from '@/components/shell/staffPanelLayout';
import { useRefreshPortalProfile } from '@/hooks/useRefreshPortalProfile';
import { useConfirm } from '@/contexts/ConfirmContext';
import { errorMessage, notifyError, notifySuccess } from '@/lib/notify';
import type { RootState } from '@/store';
import type { PortalPermission } from '@/types';

type MainTab = 'users' | 'roles';
type DetailTab = 'properties' | 'access';

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  borderRadius: 6,
  font: '400 12px/1 var(--font-sans)',
};

const UserManager: React.FC = () => {
  const [mainTab, setMainTab] = useState<MainTab>('users');
  const confirm = useConfirm();
  const myEmail = useSelector((s: RootState) => s.user.profile?.email?.toLowerCase());
  const refreshProfile = useRefreshPortalProfile();
  const { data: users = [], isLoading: loadingUsers } = useGetPortalAccessUsersQuery();
  const { data: roles = [], isLoading: loadingRoles } = useGetPortalRolesQuery();
  const { data: catalogue = [] } = useGetPortalPropertiesCatalogueQuery();
  const {
    data: permissions = [],
    refetch: refetchPermissions,
    isFetching: loadingPermissionsList,
  } = useGetPortalPermissionsQuery(undefined, { refetchOnMountOrArgChange: true });

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [tab, setTab] = useState<DetailTab>('properties');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [draftPropertyIds, setDraftPropertyIds] = useState<number[]>([]);
  const [propsDirty, setPropsDirty] = useState(false);

  const [createUser] = useCreatePortalAccessUserMutation();
  const [updateUser] = useUpdatePortalAccessUserMutation();
  const [deleteUser] = useDeletePortalAccessUserMutation();
  const [setProperties, { isLoading: savingProps }] = useSetPortalAccessPropertiesMutation();
  const [setRolePerms, { isLoading: savingPerms }] = useSetRolePermissionsMutation();

  const { data: detail, isLoading: loadingDetail } = useGetPortalAccessDetailQuery(selectedId!, {
    skip: selectedId == null,
  });

  const roleId = detail?.portal_role_id ?? 0;
  const { data: rolePermissionIds = [], isLoading: loadingRolePerms } = useGetRolePermissionIdsQuery(
    roleId,
    { skip: !roleId },
  );

  const [form, setForm] = useState({
    email: '',
    portal_role_id: 0,
    portfolio_wide: false,
    receive_emails: true,
    send_welcome: true,
  });

  React.useEffect(() => {
    if (roles.length && !form.portal_role_id) {
      setForm((f) => ({ ...f, portal_role_id: roles[0].id }));
    }
  }, [roles, form.portal_role_id]);

  React.useEffect(() => {
    if (detail && !propsDirty) {
      setDraftPropertyIds(detail.property_ids);
    }
  }, [detail, propsDirty]);

  React.useEffect(() => {
    setPropsDirty(false);
    setTab('properties');
  }, [selectedId]);

  React.useEffect(() => {
    if (tab === 'access') void refetchPermissions();
  }, [tab, refetchPermissions]);

  const effectivePermissions = useMemo((): PortalPermission[] => {
    if (permissions.length > 0) return permissions;
    if (loadingPermissionsList) return [];
    return PORTAL_PERMISSION_CATALOG.map((c, i) => ({
      permission_id: -(i + 1),
      key: c.key,
      label: c.label,
      description: c.description,
      category: c.category,
      sort_order: c.sort_order,
    }));
  }, [permissions, loadingPermissionsList]);

  const resolvePermissionIds = async (rawIds: number[]): Promise<number[]> => {
    let ids = rawIds.filter((id) => id > 0);
    if (ids.length > 0 || rawIds.length === 0) return ids;
    const { data: fresh } = await refetchPermissions();
    const list = (fresh?.length ? fresh : permissions) as PortalPermission[];
    if (!list.length) return [];
    const negToKey = new Map(PORTAL_PERMISSION_CATALOG.map((c, i) => [-(i + 1), c.key]));
    const keyToId = new Map(list.map((p) => [p.key, p.permission_id]));
    return rawIds
      .map((id) => (id < 0 ? keyToId.get(negToKey.get(id) ?? '') : id))
      .filter((id): id is number => typeof id === 'number' && id > 0);
  };

  const saveRolePermissions = async (rawIds: number[]) => {
    if (!detail) return;
    const permission_ids = await resolvePermissionIds(rawIds);
    if (rawIds.length > 0 && permission_ids.length === 0) {
      notifyError(
        'Could not load permission IDs from the server. Confirm the backend is on port 8010 and run: python manage.py seed_portal_permissions',
      );
      return;
    }
    try {
      await setRolePerms({ roleId: detail.portal_role_id, permission_ids }).unwrap();
      notifySuccess('Access permissions saved');
    } catch (e: unknown) {
      notifyError(errorMessage(e, 'Save failed'));
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        (u.role_name ?? '').toLowerCase().includes(q),
    );
  }, [users, search]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.portal_role_id) return;
    const created = await createUser({
      email: form.email.trim(),
      portal_role_id: form.portal_role_id,
      portfolio_wide: form.portfolio_wide,
      receive_emails: form.receive_emails,
      send_welcome: form.send_welcome,
    }).unwrap();
    setForm({ email: '', portal_role_id: roles[0]?.id ?? 0, portfolio_wide: false, receive_emails: true, send_welcome: true });
    setShowAdd(false);
    setSelectedId(created.id);
  };

  const saveProperties = async () => {
    if (selectedId == null || !detail) return;
    await setProperties({ id: selectedId, property_ids: draftPropertyIds }).unwrap();
    setPropsDirty(false);
    if (detail.email.toLowerCase() === myEmail) {
      await refreshProfile();
    }
  };

  const busy = loadingUsers || loadingRoles;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ ...staffPanelBarStyle(), gap: 4 }}>
        {(['users', 'roles'] as MainTab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setMainTab(t)}
            style={{
              font: '500 12px/1 var(--font-sans)',
              padding: '6px 14px',
              borderRadius: 6,
              border: `1px solid ${mainTab === t ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
              background: mainTab === t ? 'rgba(74,158,255,.10)' : 'var(--admin-bg)',
              color: mainTab === t ? 'var(--accent-blue)' : 'var(--admin-text)',
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {t === 'users' ? 'Users' : 'Roles & access'}
          </button>
        ))}
      </div>

      {mainTab === 'roles' ? (
        <div style={{ flex: 1, minHeight: 0 }}>
          <RoleManager />
        </div>
      ) : (
    <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      {/* User list */}
      <div style={staffNavPanelStyle}>
        <div style={{ ...staffPanelBarStyle(), gap: 8 }}>
          <span style={{ font: '600 13px/1 var(--font-sans)', color: 'var(--admin-text)', flex: 1 }}>
            Users
          </span>
          <button
            type="button"
            title="Add user"
            onClick={() => setShowAdd((v) => !v)}
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              border: 'none',
              background: 'var(--accent-blue)',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Plus size={14} />
          </button>
        </div>
        <div style={{ ...staffPanelBarStyle(), padding: '0 10px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={13} color="var(--admin-dim)" style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email…"
              style={{ ...inputStyle, width: '100%', padding: '7px 8px 7px 28px', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        {showAdd && roles.length > 0 && (
          <form
            onSubmit={handleAdd}
            style={{ padding: 12, borderBottom: '1px solid var(--admin-border)', background: 'var(--admin-bg)' }}
          >
            <input
              type="email"
              placeholder="Email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              style={{ ...inputStyle, width: '100%', padding: '7px 10px', marginBottom: 8, boxSizing: 'border-box' }}
            />
            <select
              value={form.portal_role_id}
              onChange={(e) => setForm((f) => ({ ...f, portal_role_id: Number(e.target.value) }))}
              style={{ ...inputStyle, width: '100%', padding: '7px 10px', marginBottom: 8 }}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)', marginBottom: 8 }}>
              <input type="checkbox" checked={form.portfolio_wide} onChange={(e) => setForm((f) => ({ ...f, portfolio_wide: e.target.checked }))} />
              Portfolio-wide
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)', marginBottom: 8 }}>
              <input type="checkbox" checked={form.send_welcome} onChange={(e) => setForm((f) => ({ ...f, send_welcome: e.target.checked }))} />
              Send welcome email
            </label>
            <button type="submit" style={{ ...inputStyle, width: '100%', padding: '8px', background: 'var(--accent-blue)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
              Add user
            </button>
          </form>
        )}

        <div style={{ flex: 1, overflow: 'auto' }}>
          {busy && (
            <p style={{ padding: 16, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading…</p>
          )}
          {!busy && filteredUsers.length === 0 && (
            <p style={{ padding: 16, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>No users found.</p>
          )}
          {filteredUsers.map((u) => {
            const on = selectedId === u.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedId(u.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 14px',
                  border: 'none',
                  borderBottom: '1px solid var(--admin-border)',
                  background: on ? 'rgba(74,158,255,.10)' : 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ font: '500 12px/1.2 var(--font-sans)', color: 'var(--admin-text)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {u.email}
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                  <span style={badgeStyle}>{u.role_name ?? '—'}</span>
                  {u.portfolio_wide && <span style={{ ...badgeStyle, color: 'var(--accent-blue)' }}>All props</span>}
                  {!u.is_active && <span style={{ ...badgeStyle, color: '#ef4444' }}>Inactive</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {selectedId == null ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8, color: 'var(--admin-muted)' }}>
            <UserPlus size={32} strokeWidth={1.2} />
            <span style={{ font: '400 13px/1 var(--font-sans)' }}>Select a user to manage access</span>
          </div>
        ) : loadingDetail || !detail ? (
          <div style={{ padding: 24, font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading user…</div>
        ) : (
          <>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--admin-border)', background: 'var(--admin-surface)' }}>
              <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ font: '600 15px/1.2 var(--font-sans)', color: 'var(--admin-text)', letterSpacing: '-0.01em' }}>
                    {detail.email}
                  </div>
                  <div style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)', marginTop: 4 }}>
                    {detail.portfolio_wide ? 'All properties' : `${detail.property_ids.length} propert${detail.property_ids.length === 1 ? 'y' : 'ies'}`}
                    {!detail.is_active && ' · Inactive'}
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                    {(['properties', 'access'] as DetailTab[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        style={{
                          font: '500 11px/1 var(--font-sans)',
                          padding: '5px 12px',
                          borderRadius: 6,
                          border: `1px solid ${tab === t ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
                          background: tab === t ? 'rgba(74,158,255,.10)' : 'var(--admin-bg)',
                          color: tab === t ? 'var(--accent-blue)' : 'var(--admin-text)',
                          cursor: 'pointer',
                          textTransform: 'capitalize',
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <UserQuickControls
                  detail={detail}
                  roles={roles}
                  onUpdate={(data) => updateUser({ id: detail.id, data })}
                  onAfterUpdate={() => {
                    if (detail.email.toLowerCase() === myEmail) void refreshProfile();
                  }}
                  onDelete={() => {
                    void (async () => {
                      const ok = await confirm({
                        title: 'Remove access',
                        message: `Remove access for ${detail.email}?`,
                        confirmLabel: 'Remove',
                        destructive: true,
                      });
                      if (!ok) return;
                      void deleteUser(detail.id);
                      setSelectedId(null);
                    })();
                  }}
                />
              </div>
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
              {tab === 'properties' && (
                <div>
                  <UserPropertyAssignment
                    catalogue={catalogue}
                    assignedIds={draftPropertyIds}
                    portfolioWide={detail.portfolio_wide}
                    onChange={(ids) => {
                      setDraftPropertyIds(ids);
                      setPropsDirty(true);
                    }}
                  />
                  {!detail.portfolio_wide && propsDirty && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                      <button
                        type="button"
                        disabled={savingProps}
                        onClick={() => void saveProperties()}
                        style={{
                          font: '500 11px/1 var(--font-sans)',
                          padding: '8px 16px',
                          borderRadius: 6,
                          border: 'none',
                          background: 'var(--accent-blue)',
                          color: '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        {savingProps ? 'Saving…' : 'Save properties'}
                      </button>
                    </div>
                  )}
                </div>
              )}
              {tab === 'access' && (
                <div style={{ display: 'flex', flexDirection: 'column', minHeight: 420, height: '100%' }}>
                  <p style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)', margin: '0 0 12px' }}>
                    Page access for role{' '}
                    <strong style={{ color: 'var(--admin-text)' }}>{detail.role_name ?? '—'}</strong>. Drag screens
                    between Granted and Available — includes Dashboard, Calendar, and Reports.
                  </p>
                  <RoleAccessDiagram
                    permissions={effectivePermissions}
                    rolePermissionIds={rolePermissionIds}
                    landingKey={null}
                    showLanding={false}
                    loading={loadingRolePerms || loadingPermissionsList}
                    saving={savingPerms}
                    onLandingChange={() => {}}
                    onSave={(permission_ids) => void saveRolePermissions(permission_ids)}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
      )}
    </div>
  );
};

function UserQuickControls({
  detail,
  roles,
  onUpdate,
  onDelete,
  onAfterUpdate,
}: {
  detail: {
    id: number;
    portal_role_id: number;
    portfolio_wide: boolean;
    is_active: boolean;
    receive_emails: boolean;
  };
  roles: { id: number; name: string }[];
  onUpdate: (data: {
    portal_role_id?: number;
    portfolio_wide?: boolean;
    is_active?: boolean;
    receive_emails?: boolean;
  }) => { unwrap: () => Promise<unknown> };
  onDelete: () => void;
  onAfterUpdate?: () => void;
}) {
  const patch = (data: Parameters<typeof onUpdate>[0]) => {
    void onUpdate(data)
      .unwrap()
      .then(() => {
        notifySuccess('User updated');
        onAfterUpdate?.();
      })
      .catch((err: unknown) => {
        notifyError(errorMessage(err, 'Update failed'));
      });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <span style={{ font: '600 9px/1 var(--font-mono)', color: 'var(--admin-dim)', letterSpacing: '.08em' }}>ROLE</span>
        <select
          value={detail.portal_role_id}
          onChange={(e) => patch({ portal_role_id: Number(e.target.value) })}
          style={{ ...inputStyle, padding: '6px 10px', minWidth: 140, fontSize: 11 }}
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <CompactToggle label="All properties" checked={detail.portfolio_wide} onChange={(v) => patch({ portfolio_wide: v })} />
        <CompactToggle label="Active" checked={detail.is_active} onChange={(v) => patch({ is_active: v })} />
        <CompactToggle label="Emails" checked={detail.receive_emails} onChange={(v) => patch({ receive_emails: v })} />
      </div>
      <button
        type="button"
        onClick={onDelete}
        style={{
          font: '500 10px/1 var(--font-sans)',
          padding: '5px 10px',
          borderRadius: 5,
          border: '1px solid #fecaca',
          background: '#fef2f2',
          color: '#991b1b',
          cursor: 'pointer',
        }}
      >
        Remove access
      </button>
    </div>
  );
}

function CompactToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 5, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-text)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ accentColor: 'var(--accent-blue)', width: 13, height: 13 }} />
      {label}
    </label>
  );
}

const badgeStyle: React.CSSProperties = {
  font: '500 9px/1 var(--font-mono)',
  color: 'var(--admin-dim)',
  textTransform: 'uppercase',
  letterSpacing: '.06em',
};

export default UserManager;
