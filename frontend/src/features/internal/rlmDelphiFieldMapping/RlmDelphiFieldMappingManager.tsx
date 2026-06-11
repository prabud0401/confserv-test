import React, { useCallback, useState } from 'react';
import {
  useCreateDelphiFieldMappingMutation,
  useDeleteDelphiFieldMappingMutation,
  useListDelphiFieldMappingsQuery,
  useUpdateDelphiFieldMappingMutation,
} from '@/services/internalApi';
import type {
  DelphiFieldMapping,
  DelphiFieldMappingCreate,
} from '@/types/rlmDelphiFieldMapping';
import MappingCreateForm from './components/MappingCreateForm';
import MappingEditDialog from './components/MappingEditDialog';
import { Icon } from '@/components/ui/Icon';
import {
  AdminTable,
  IconButton,
} from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';

const RlmDelphiFieldMappingManager: React.FC = () => {
  const { data: rows = [], isLoading } = useListDelphiFieldMappingsQuery();
  const [createMapping] = useCreateDelphiFieldMappingMutation();
  const [updateMapping] = useUpdateDelphiFieldMappingMutation();
  const [deleteMapping] = useDeleteDelphiFieldMappingMutation();

  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<DelphiFieldMapping | null>(null);

  const handleCreate = useCallback(
    async (payload: DelphiFieldMappingCreate) => {
      try {
        await createMapping(payload).unwrap();
        setShowCreate(false);
      } catch (e: unknown) {
        const msg =
          e && typeof e === 'object' && 'data' in e
            ? JSON.stringify((e as { data: unknown }).data)
            : 'Could not create mapping.';
        window.alert(msg);
      }
    },
    [createMapping],
  );

  const handleSaveEdit = useCallback(
    async (id: number, data: Partial<DelphiFieldMapping>) => {
      try {
        await updateMapping({ id, data }).unwrap();
      } catch (e: unknown) {
        const msg =
          e && typeof e === 'object' && 'data' in e
            ? JSON.stringify((e as { data: unknown }).data)
            : 'Could not update mapping.';
        window.alert(msg);
        throw e;
      }
    },
    [updateMapping],
  );

  const COLUMNS: Column<DelphiFieldMapping>[] = [
    { key: 'id', label: 'ID', sortable: true, width: 50 },
    {
      key: 'label',
      label: 'Label',
      sortable: true,
      render: (r) => (
        <span className="font-medium" style={{ color: 'var(--admin-text)' }}>
          {r.label || r.compound_key}
        </span>
      ),
    },
    { key: 'compound_key', label: 'Key', sortable: true, className: 'font-mono text-[10px]' },
    { key: 'endpoint_name', label: 'Endpoint', sortable: true },
    { key: 'attribute_api_name', label: 'API name', sortable: true },
    { key: 'salesforce_type', label: 'SF type', sortable: true },
    {
      key: 'extractable_from_client_documents',
      label: 'Extract',
      sortable: true,
      render: (r) => (
        <select
          value={r.extractable_from_client_documents ? 'yes' : 'no'}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            void updateMapping({ id: r.id, data: { extractable_from_client_documents: e.target.value === 'yes' } });
          }}
          className="text-[10px] px-1 py-0.5 rounded"
          style={{ border: '1px solid var(--admin-border)', background: 'var(--admin-bg)', color: 'var(--admin-text)' }}
        >
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>
      ),
      sortValue: (r) => (r.extractable_from_client_documents ? 1 : 0),
    },
    {
      key: 'is_active',
      label: 'Active',
      sortable: true,
      render: (r) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void updateMapping({ id: r.id, data: { is_active: !r.is_active } });
          }}
          className="text-[10px] font-semibold px-2 py-0.5 rounded cursor-pointer"
          style={{
            border: '1px solid var(--admin-border)',
            background: r.is_active ? '#fef2f2' : '#f0fdf4',
            color: r.is_active ? '#ef4444' : '#22c55e',
          }}
        >
          {r.is_active ? 'Active' : 'Inactive'}
        </button>
      ),
      sortValue: (r) => (r.is_active ? 1 : 0),
    },
    {
      key: '_actions',
      label: '',
      width: 100,
      render: (r) => (
        <div className="flex gap-1">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setEditing(r); }}
            className="text-[10px] px-2 py-0.5 rounded cursor-pointer"
            style={{ border: '1px solid var(--admin-border)', background: 'var(--admin-bg)', color: 'var(--admin-text)' }}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm(`Delete "${r.compound_key}"?`)) void deleteMapping(r.id);
            }}
            className="text-[10px] px-2 py-0.5 rounded cursor-pointer"
            style={{ border: '1px solid var(--admin-border)', background: 'var(--admin-bg)', color: 'var(--admin-dim)' }}
          >
            Del
          </button>
        </div>
      ),
    },
  ];

  const toolbar = (
    <IconButton
      label={showCreate ? 'Cancel' : 'Add mapping'}
      title={showCreate ? 'Cancel' : 'Add mapping'}
      onClick={() => setShowCreate((v) => !v)}
      variant={showCreate ? 'default' : 'primary'}
    >
      {showCreate ? <Icon.X s={14} c="currentColor" /> : <Icon.Edit s={14} c="currentColor" />}
    </IconButton>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MappingCreateForm visible={showCreate} onSubmit={handleCreate} />

      <div style={{ flex: 1, minHeight: 0 }}>
        <AdminTable
          columns={COLUMNS}
          rows={rows}
          rowKey={(r) => r.id}
          loading={isLoading}
          emptyMessage="No Delphi field mappings yet."
          minWidth={900}
          toolbarRight={toolbar}
        />
      </div>

      <MappingEditDialog
        row={editing}
        open={!!editing}
        onClose={() => setEditing(null)}
        onSave={handleSaveEdit}
      />
    </div>
  );
};

export default RlmDelphiFieldMappingManager;
