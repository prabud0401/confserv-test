import React, { useEffect, useMemo, useState } from 'react';
import type { PortalPermission } from '@/types';

type Props = {
  permissions: PortalPermission[];
  /** False when API catalogue is empty — preview keys until refetch succeeds. */
  permissionsSeeded?: boolean;
  permissionsLoadError?: boolean;
  onRetryLoad?: () => void;
  roleName: string;
  rolePermissionIds: number[];
  loading?: boolean;
  saving?: boolean;
  onSave: (permissionIds: number[]) => void;
};

const UserRolePermissionsPanel: React.FC<Props> = ({
  permissions,
  permissionsSeeded = true,
  permissionsLoadError,
  onRetryLoad,
  roleName,
  rolePermissionIds,
  loading,
  saving,
  onSave,
}) => {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  useEffect(() => {
    const useRealIds = permissions.some((p) => p.permission_id > 0);
    if (!useRealIds) return;
    setSelected(new Set(rolePermissionIds));
  }, [rolePermissionIds, permissions]);

  const byCategory = useMemo(() => {
    const map = new Map<string, PortalPermission[]>();
    for (const p of permissions) {
      const cat = p.category || 'General';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(p);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [permissions]);

  const toggle = (id: number) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const dirty =
    selected.size !== rolePermissionIds.length ||
    rolePermissionIds.some((id) => !selected.has(id));

  if (loading) {
    return <p style={{ font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading permissions…</p>;
  }

  if (permissions.length === 0) {
    return (
      <p style={{ font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
        No permissions defined. Run <code>python manage.py seed_portal_permissions</code> on the backend.
      </p>
    );
  }

  return (
    <div>
      {permissionsLoadError && (
        <p
          style={{
            font: '400 11px/1.4 var(--font-sans)',
            color: '#c44',
            margin: '0 0 12px',
            padding: '10px 12px',
            borderRadius: 6,
            border: '1px solid #e8a0a0',
            background: 'var(--admin-bg)',
          }}
        >
          Could not load permissions from the API.{' '}
          {onRetryLoad && (
            <button type="button" onClick={onRetryLoad} style={{ ...secondaryBtn, marginLeft: 8 }}>
              Retry
            </button>
          )}
        </p>
      )}
      {!permissionsSeeded && !permissionsLoadError && !loading && (
        <p
          style={{
            font: '400 11px/1.4 var(--font-sans)',
            color: 'var(--admin-muted)',
            margin: '0 0 12px',
            padding: '10px 12px',
            borderRadius: 6,
            border: '1px solid var(--admin-border)',
            background: 'var(--admin-bg)',
          }}
        >
          Loading permission catalogue… If this persists, run{' '}
          <code style={{ font: '400 10px/1 var(--font-mono)' }}>python manage.py seed_portal_permissions</code>{' '}
          on the backend, then click Retry.
          {onRetryLoad && (
            <button type="button" onClick={onRetryLoad} style={{ ...secondaryBtn, marginLeft: 8 }}>
              Retry
            </button>
          )}
        </p>
      )}
      <p style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)', margin: '0 0 14px' }}>
        Page and section access for role <strong style={{ color: 'var(--admin-text)' }}>{roleName}</strong>.
        Changes apply to every user with this role.
      </p>
      {byCategory.map(([category, items]) => (
        <div key={category} style={{ marginBottom: 16 }}>
          <div
            style={{
              font: '600 10px/1 var(--font-mono)',
              letterSpacing: '.08em',
              color: 'var(--admin-dim)',
              textTransform: 'uppercase',
              marginBottom: 8,
            }}
          >
            {category}
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 6,
            }}
          >
            {items.map((perm) => {
              const on = selected.has(perm.permission_id);
              return (
                <label
                  key={perm.permission_id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: `1px solid ${on ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
                    background: on ? 'rgba(74,158,255,.08)' : 'var(--admin-bg)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(perm.permission_id)}
                    style={{ accentColor: 'var(--accent-blue)', marginTop: 2 }}
                  />
                  <span>
                    <span style={{ font: '500 12px/1.2 var(--font-sans)', color: 'var(--admin-text)', display: 'block' }}>
                      {perm.label}
                    </span>
                    <span style={{ font: '400 9px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>{perm.key}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => setSelected(new Set(rolePermissionIds))}
          style={secondaryBtn}
        >
          Discard
        </button>
        <button
          type="button"
          disabled={!dirty || saving || loading}
          onClick={() => onSave([...selected])}
          style={primaryBtn}
        >
          {saving ? 'Saving…' : 'Save role permissions'}
        </button>
      </div>
    </div>
  );
};

const secondaryBtn: React.CSSProperties = {
  font: '500 11px/1 var(--font-sans)',
  padding: '7px 14px',
  borderRadius: 6,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  cursor: 'pointer',
};

const primaryBtn: React.CSSProperties = {
  ...secondaryBtn,
  background: 'var(--accent-blue)',
  color: '#fff',
  border: 'none',
};

export default UserRolePermissionsPanel;
