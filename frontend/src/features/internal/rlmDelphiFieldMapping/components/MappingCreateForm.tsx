import React, { useEffect, useState } from 'react';
import type { DelphiFieldMappingCreate } from '@/types/rlmDelphiFieldMapping';
import { emptyDelphiMappingForm, suggestedCompoundKey } from '../formDefaults';
import { internalFieldStyle, internalPanelStyle } from '../formStyles';

type Props = {
  visible: boolean;
  onSubmit: (payload: DelphiFieldMappingCreate) => Promise<void>;
};

const MappingCreateForm: React.FC<Props> = ({ visible, onSubmit }) => {
  const [form, setForm] = useState<DelphiFieldMappingCreate>(emptyDelphiMappingForm);
  const [compoundManual, setCompoundManual] = useState(false);

  useEffect(() => {
    if (!visible) {
      setForm(emptyDelphiMappingForm());
      setCompoundManual(false);
    }
  }, [visible]);

  useEffect(() => {
    if (!compoundManual && visible) {
      const next = suggestedCompoundKey(form.endpoint_name, form.attribute_api_name);
      setForm((f) => ({ ...f, compound_key: next }));
    }
  }, [form.endpoint_name, form.attribute_api_name, compoundManual, visible]);

  if (!visible) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...form,
      endpoint_name: form.endpoint_name.trim(),
      attribute_api_name: form.attribute_api_name.trim(),
      compound_key: form.compound_key.trim(),
      label: form.label.trim(),
      salesforce_type: form.salesforce_type.trim(),
    });
    setForm(emptyDelphiMappingForm());
    setCompoundManual(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl p-4 grid gap-3"
      style={internalPanelStyle}
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Endpoint name">
          <input
            required
            value={form.endpoint_name}
            onChange={(e) => setForm((f) => ({ ...f, endpoint_name: e.target.value }))}
            className="px-2.5 py-1.5 rounded text-sm w-full"
            style={internalFieldStyle}
          />
        </Field>
        <Field label="Attribute API name">
          <input
            required
            value={form.attribute_api_name}
            onChange={(e) => setForm((f) => ({ ...f, attribute_api_name: e.target.value }))}
            className="px-2.5 py-1.5 rounded text-sm w-full"
            style={internalFieldStyle}
          />
        </Field>
        <Field label="Compound key (unique)">
          <input
            required
            value={form.compound_key}
            onChange={(e) => {
              setCompoundManual(true);
              setForm((f) => ({ ...f, compound_key: e.target.value }));
            }}
            className="px-2.5 py-1.5 rounded text-sm w-full font-mono text-[12px]"
            style={internalFieldStyle}
          />
        </Field>
        <Field label="Label">
          <input
            required
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            className="px-2.5 py-1.5 rounded text-sm w-full"
            style={internalFieldStyle}
          />
        </Field>
        <Field label="Salesforce type">
          <input
            value={form.salesforce_type}
            onChange={(e) => setForm((f) => ({ ...f, salesforce_type: e.target.value }))}
            className="px-2.5 py-1.5 rounded text-sm w-full"
            style={internalFieldStyle}
          />
        </Field>
      </div>
      <Field label="Description for AI mapping">
        <textarea
          rows={3}
          value={form.description_for_ai_mapping}
          onChange={(e) =>
            setForm((f) => ({ ...f, description_for_ai_mapping: e.target.value }))
          }
          className="px-2.5 py-1.5 rounded text-sm w-full resize-y min-h-[72px]"
          style={internalFieldStyle}
        />
      </Field>
      <div className="flex flex-wrap gap-4 items-center">
        <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--admin-dim)' }}>
          <input
            type="checkbox"
            checked={form.extractable_from_client_documents}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                extractable_from_client_documents: e.target.checked,
              }))
            }
          />
          Extractable from client documents
        </label>
        <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--admin-dim)' }}>
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
          />
          Active
        </label>
        <button
          type="submit"
          className="px-4 py-1.5 rounded-lg text-xs font-semibold border-none cursor-pointer ml-auto"
          style={{ background: 'var(--accent-blue)', color: '#fff' }}
        >
          Save mapping
        </button>
      </div>
    </form>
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

export default MappingCreateForm;
