import React, { useMemo, useState } from 'react';
import {
  useCreatePortalRoleMutation,
  useDeletePortalRoleMutation,
  useGetPortalPermissionsQuery,
  useGetPortalRolesQuery,
  useGetRolePermissionIdsQuery,
  useSetRolePermissionsMutation,
  useUpdatePortalRoleMutation,
} from '@/services/api';
import { Plus, Shield } from 'lucide-react';
import RoleAccessDiagram from './RoleAccessDiagram';
import { PORTAL_PERMISSION_CATALOG } from './portalPermissionCatalog';
import { staffNavPanelStyle, staffPanelBarStyle } from '@/components/shell/staffPanelLayout';
import { useConfirm } from '@/contexts/ConfirmContext';
import { errorMessage, notifyError, notifySuccess } from '@/lib/notify';
import type { PortalPermission } from '@/types';

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  borderRadius: 6,
  font: '400 12px/1 var(--font-sans)',
};

const RoleManager: React.FC = () => {
  const confirm = useConfirm();
  const { data: roles = [], isLoading } = useGetPortalRolesQuery();
  const { data: permissions = [], refetch: refetchPermissions } = useGetPortalPermissionsQuery();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrefix, setNewPrefix] = useState('');
  const [draftLanding, setDraftLanding] = useState<string | null>(null);
  const [draftPrefix, setDraftPrefix] = useState('');

  const [createRole] = useCreatePortalRoleMutation();
  const [updateRole] = useUpdatePortalRoleMutation();
  const [deleteRole] = useDeletePortalRoleMutation();
  const [setRolePerms, { isLoading: savingPerms }] = useSetRolePermissionsMutation();

  const selected = roles.find((r) => r.id === selectedId) ?? null;
  const roleId = selected?.id ?? 0;

  const { data: rolePermissionIds = [], isLoading: loadingPerms } = useGetRolePermissionIdsQuery(roleId, {
    skip: !roleId,
  });

  const effectivePermissions = useMemo((): PortalPermission[] => {
    if (permissions.length > 0) return permissions;
    return PORTAL_PERMISSION_CATALOG.map((c, i) => ({
      permission_id: -(i + 1),
      key: c.key,
      label: c.label,
      description: c.description,
      category: c.category,
      sort_order: c.sort_order,
    }));
  }, [permissions]);

  React.useEffect(() => {
    if (selected) {
      setDraftLanding(selected.landing_permission_key ?? null);
      setDraftPrefix(selected.url_prefix ?? '');
    }
  }, [selected?.id, selected?.landing_permission_key, selected?.url_prefix]);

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

  const handleAddRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    const prefix = newPrefix.trim().toLowerCase();
    if (!name || !prefix) return;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(prefix)) {
      notifyError('URL prefix must be lowercase alphanumeric with hyphens (e.g. "cs", "super-user").');
      return;
    }
    try {
      const created = await createRole({
        name,
        description: newDesc.trim() || undefined,
        landing_permission_key: 'cs.bookings',
        url_prefix: prefix,
      }).unwrap();
      setNewName('');
      setNewDesc('');
      setNewPrefix('');
      setShowAdd(false);
      setSelectedId(created.id);
    } catch (err: unknown) {
      notifyError(errorMessage(err, 'Create failed'));
    }
  };

  const saveAccess = async (rawIds: number[]) => {
    if (!selected) return;
    const permission_ids = await resolvePermissionIds(rawIds);
    if (rawIds.length > 0 && permission_ids.length === 0) {
      notifyError('Run python manage.py seed_portal_permissions on the backend.');
      return;
    }
    try {
      await setRolePerms({ roleId: selected.id, permission_ids }).unwrap();
      const patchData: Record<string, unknown> = {};
      if (draftLanding !== (selected.landing_permission_key ?? null)) {
        patchData.landing_permission_key = draftLanding;
      }
      if (draftPrefix && draftPrefix !== (selected.url_prefix ?? '')) {
        patchData.url_prefix = draftPrefix;
      }
      if (Object.keys(patchData).length > 0) {
        await updateRole({ id: selected.id, data: patchData }).unwrap();
      }
    } catch (err: unknown) {
      notifyError(errorMessage(err, 'Save failed'));
    }
  };

  const handleDeleteRole = () => {
    if (!selected || selected.is_system) return;
    void (async () => {
      const ok = await confirm({
        title: 'Delete role',
        message: `Delete role "${selected.name}"?`,
        confirmLabel: 'Delete',
        destructive: true,
      });
      if (!ok) return;
      void deleteRole(selected.id)
        .unwrap()
        .then(() => {
          setSelectedId(null);
          notifySuccess('Role deleted');
        })
        .catch((err: unknown) => {
          notifyError(errorMessage(err, 'Delete failed'));
        });
    })();
  };

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <div style={staffNavPanelStyle}>
        <div style={staffPanelBarStyle()}>
          <Shield size={16} color="var(--accent-blue)" />
          <span style={{ font: '600 13px/1 var(--font-sans)', color: 'var(--admin-text)', flex: 1, marginLeft: 8 }}>Roles</span>
            <button
              type="button"
              title="New role"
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

        {showAdd && (
          <form onSubmit={handleAddRole} style={{ padding: 12, borderBottom: '1px solid var(--admin-border)', background: 'var(--admin-bg)' }}>
            <input
              placeholder="Role name"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              style={{ ...inputStyle, width: '100%', padding: '7px 10px', marginBottom: 8, boxSizing: 'border-box' }}
            />
            <input
              placeholder="Description (optional)"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              style={{ ...inputStyle, width: '100%', padding: '7px 10px', marginBottom: 8, boxSizing: 'border-box' }}
            />
            <input
              placeholder="URL prefix (e.g. cs, admin)"
              required
              value={newPrefix}
              onChange={(e) => setNewPrefix(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              style={{ ...inputStyle, width: '100%', padding: '7px 10px', marginBottom: 8, boxSizing: 'border-box', fontFamily: 'var(--font-mono)' }}
            />
            {newPrefix && (
              <div style={{ font: '400 9px/1 var(--font-mono)', color: 'var(--admin-dim)', marginBottom: 8, paddingLeft: 2 }}>
                URL: /{newPrefix}/bookings
              </div>
            )}
            <button
              type="submit"
              style={{
                ...inputStyle,
                width: '100%',
                padding: '8px',
                background: 'var(--accent-blue)',
                color: '#fff',
                border: 'none',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Create role
            </button>
          </form>
        )}

        <div style={{ flex: 1, overflow: 'auto' }}>
          {isLoading && <p style={{ padding: 16, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading…</p>}
          {roles.map((r) => {
            const on = selectedId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ font: '500 12px/1.2 var(--font-sans)', color: 'var(--admin-text)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {r.name}
                  </span>
                  {r.url_prefix && (
                    <span style={{ ...badgeStyle, fontFamily: 'var(--font-mono)' }}>/{r.url_prefix}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {selected == null ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8, color: 'var(--admin-muted)' }}>
            <Shield size={32} strokeWidth={1.2} />
            <span style={{ font: '400 13px/1 var(--font-sans)' }}>Select a role to design access</span>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <div
              style={{
                ...staffPanelBarStyle(),
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ font: '600 13px/1 var(--font-sans)', color: 'var(--admin-text)' }}>{selected.name}</span>
              <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>/</span>
              <input
                value={draftPrefix}
                onChange={(e) => setDraftPrefix(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                onBlur={() => {
                  if (draftPrefix && draftPrefix !== (selected.url_prefix ?? '')) {
                    void updateRole({ id: selected.id, data: { url_prefix: draftPrefix } })
                      .unwrap()
                      .catch((err: unknown) => {
                        notifyError(errorMessage(err, 'Update failed'));
                        setDraftPrefix(selected.url_prefix ?? '');
                      });
                  }
                }}
                title="URL prefix"
                style={{
                  ...inputStyle,
                  padding: '4px 8px',
                  width: 72,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                }}
              />
              {selected.description ? (
                <span style={{ font: '400 10px/1 var(--font-sans)', color: 'var(--admin-muted)', flex: '1 1 120px', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selected.description}
                </span>
              ) : (
                <span style={{ flex: 1 }} />
              )}
              {!selected.is_system && (
                <button type="button" onClick={handleDeleteRole} style={deleteBtnStyle}>
                  Delete
                </button>
              )}
            </div>
            <RoleAccessDiagram
              permissions={effectivePermissions}
              rolePermissionIds={rolePermissionIds}
              landingKey={draftLanding}
              loading={loadingPerms}
              saving={savingPerms}
              onLandingChange={setDraftLanding}
              onSave={(ids) => void saveAccess(ids)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const badgeStyle: React.CSSProperties = {
  font: '500 9px/1 var(--font-mono)',
  color: 'var(--admin-dim)',
};

const deleteBtnStyle: React.CSSProperties = {
  font: '500 10px/1 var(--font-sans)',
  padding: '4px 8px',
  borderRadius: 5,
  border: '1px solid #fecaca',
  background: '#fef2f2',
  color: '#991b1b',
  cursor: 'pointer',
  flexShrink: 0,
};

export default RoleManager;
