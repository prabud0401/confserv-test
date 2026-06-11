import React, { useEffect, useState } from 'react';
import type { DelphiFieldMapping, DelphiFieldMappingUpdate } from '@/types/rlmDelphiFieldMapping';
import { internalFieldStyle, internalPanelStyle } from '../formStyles';

type Props = {
  row: DelphiFieldMapping | null;
  open: boolean;
  onClose: () => void;
  onSave: (id: number, data: DelphiFieldMappingUpdate) => Promise<void>;
};

const MappingEditDialog: React.FC<Props> = ({ row, open, onClose, onSave }) => {
  const [draft, setDraft] = useState<DelphiFieldMappingUpdate>({});

  useEffect(() => {
    if (row) {
      setDraft({
        endpoint_name: row.endpoint_name,
        attribute_api_name: row.attribute_api_name,
        compound_key: row.compound_key,
        label: row.label,
        salesforce_type: row.salesforce_type,
        description_for_ai_mapping: row.description_for_ai_mapping,
        extractable_from_client_documents: row.extractable_from_client_documents,
        is_active: row.is_active,
      });
    }
  }, [row]);

  if (!open || !row) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSave(row.id, {
        ...draft,
        endpoint_name: draft.endpoint_name?.trim(),
        attribute_api_name: draft.attribute_api_name?.trim(),
        compound_key: draft.compound_key?.trim(),
        label: draft.label?.trim(),
        salesforce_type: draft.salesforce_type?.trim(),
      });
      onClose();
    } catch {
      /* Parent shows alert; keep dialog open */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="rounded-xl p-4 max-w-[640px] w-full max-h-[90vh] overflow-y-auto shadow-lg"
        style={{ ...internalPanelStyle, background: 'var(--admin-surface)' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-mapping-title"
      >
        <h2 id="edit-mapping-title" className="text-sm font-bold m-0 mb-3" style={{ color: 'var(--admin-text)' }}>
          Edit mapping
        </h2>
        <form onSubmit={submit} className="grid gap-3">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Endpoint name">
              <input
                required
                value={draft.endpoint_name ?? ''}
                onChange={(e) => setDraft((d) => ({ ...d, endpoint_name: e.target.value }))}
                className="px-2.5 py-1.5 rounded text-sm w-full"
                style={internalFieldStyle}
              />
            </Field>
            <Field label="Attribute API name">
              <input
                required
                value={draft.attribute_api_name ?? ''}
                onChange={(e) => setDraft((d) => ({ ...d, attribute_api_name: e.target.value }))}
                className="px-2.5 py-1.5 rounded text-sm w-full"
                style={internalFieldStyle}
              />
            </Field>
            <Field label="Compound key">
              <input
                required
                value={draft.compound_key ?? ''}
                onChange={(e) => setDraft((d) => ({ ...d, compound_key: e.target.value }))}
                className="px-2.5 py-1.5 rounded text-sm w-full font-mono text-[12px]"
                style={internalFieldStyle}
              />
            </Field>
            <Field label="Label">
              <input
                required
                value={draft.label ?? ''}
                onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
                className="px-2.5 py-1.5 rounded text-sm w-full"
                style={internalFieldStyle}
              />
            </Field>
            <Field label="Salesforce type">
              <input
                value={draft.salesforce_type ?? ''}
                onChange={(e) => setDraft((d) => ({ ...d, salesforce_type: e.target.value }))}
                className="px-2.5 py-1.5 rounded text-sm w-full"
                style={internalFieldStyle}
              />
            </Field>
          </div>
          <Field label="Description for AI mapping">
            <textarea
              rows={4}
              value={draft.description_for_ai_mapping ?? ''}
              onChange={(e) =>
                setDraft((d) => ({ ...d, description_for_ai_mapping: e.target.value }))
              }
              className="px-2.5 py-1.5 rounded text-sm w-full resize-y min-h-[96px]"
              style={internalFieldStyle}
            />
          </Field>
          <div className="flex flex-wrap gap-4 items-center">
            <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--admin-dim)' }}>
              <input
                type="checkbox"
                checked={!!draft.extractable_from_client_documents}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    extractable_from_client_documents: e.target.checked,
                  }))
                }
              />
              Extractable from client documents
            </label>
            <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--admin-dim)' }}>
              <input
                type="checkbox"
                checked={!!draft.is_active}
                onChange={(e) => setDraft((d) => ({ ...d, is_active: e.target.checked }))}
              />
              Active
            </label>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
              style={{
                border: '1px solid var(--admin-border)',
                background: 'var(--admin-bg)',
                color: 'var(--admin-text)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold border-none cursor-pointer"
              style={{ background: 'var(--accent-blue)', color: '#fff' }}
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex flex-col gap-1 min-w-0">
    <span className="text-[10px] font-semibold uppercase" style={{ color: 'var(--admin-dim)' }}>
      {label}
    </span>
    {children}
  </div>
);

export default MappingEditDialog;
