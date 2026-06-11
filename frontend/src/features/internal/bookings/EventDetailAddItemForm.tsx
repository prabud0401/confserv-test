import React, { useCallback, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useCreateEventItemMutation, useCreatePortalEventItemMutation } from '@/services/bookingEventsApi';
import type { PropertyItemRow } from '@/types/bookingMirror';
import {
  addFormToCreatePayload,
  applyCatalogItemToAddForm,
  EMPTY_ADD_LINE_ITEM_FORM,
  type AddLineItemFormState,
} from '@/lib/eventLineItemCatalog';
import { apiErrorMessage, notifyError } from '@/lib/notify';

const labelStyle: React.CSSProperties = {
  font: '500 11px/1.3 var(--font-sans)',
  color: 'var(--admin-muted)',
  marginBottom: 4,
  display: 'block',
};

const inputStyle: React.CSSProperties = {
  font: '400 13px/1.4 var(--font-sans)',
  padding: '7px 10px',
  borderRadius: 6,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-surface)',
  color: 'var(--admin-text)',
  width: '100%',
  outline: 'none',
  boxSizing: 'border-box',
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  cursor: 'pointer',
};

type Props = {
  sectionName: string;
  mirrorEventId: number;
  pickerItems: PropertyItemRow[];
  usingFullCatalog: boolean;
  clientMode?: boolean;
  sessionToken?: string;
};

const EventDetailAddItemForm: React.FC<Props> = ({
  sectionName,
  mirrorEventId,
  pickerItems,
  usingFullCatalog,
  clientMode = false,
  sessionToken,
}) => {
  const [open, setOpen] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [selectedCatalogId, setSelectedCatalogId] = useState('');
  const [form, setForm] = useState<AddLineItemFormState>(EMPTY_ADD_LINE_ITEM_FORM);
  const [createItemStaff, { isLoading: savingStaff }] = useCreateEventItemMutation();
  const [createItemPortal, { isLoading: savingPortal }] = useCreatePortalEventItemMutation();
  const saving = clientMode ? savingPortal : savingStaff;

  const setField = useCallback((key: keyof AddLineItemFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const onCatalogChange = (catalogId: string) => {
    setSelectedCatalogId(catalogId);
    const item = pickerItems.find((c) => String(c.id) === catalogId);
    if (item) {
      setForm((prev) => applyCatalogItemToAddForm(prev, item));
    }
  };

  const reset = () => {
    setForm(EMPTY_ADD_LINE_ITEM_FORM);
    setSelectedCatalogId('');
    setShowMore(false);
    setOpen(false);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.item_name.trim()) {
      notifyError('Enter an item name or pick one from the catalog.');
      return;
    }

    try {
      const body = addFormToCreatePayload(mirrorEventId, sectionName, form);
      if (clientMode && sessionToken) {
        await createItemPortal({ sessionToken, body }).unwrap();
      } else {
        await createItemStaff({ body }).unwrap();
      }
      reset();
    } catch (err) {
      notifyError(apiErrorMessage(err, 'Failed to add line item.'));
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          margin: '8px 12px',
          padding: '6px 10px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          font: '500 12px/1 var(--font-sans)',
          color: 'var(--accent-blue)',
        }}
      >
        <Plus size={13} /> Add line item
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      style={{
        margin: '8px 12px 12px',
        padding: 14,
        border: '1px solid var(--admin-border)',
        borderRadius: 10,
        background: 'var(--admin-surface)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <div>
          <div style={{ font: '600 13px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>
            New line item
          </div>
          <div style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)', marginTop: 2 }}>
            Pick from catalog or type a custom name
          </div>
        </div>
        {usingFullCatalog && pickerItems.length > 0 ? (
          <span style={{ font: '400 10px/1.3 var(--font-sans)', color: 'var(--admin-dim)', textAlign: 'right' }}>
            Full catalog
          </span>
        ) : null}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: 10 }}>
        <div>
          <label style={labelStyle} htmlFor={`catalog-${sectionName}`}>
            From catalog
          </label>
          <select
            id={`catalog-${sectionName}`}
            value={selectedCatalogId}
            onChange={(e) => onCatalogChange(e.target.value)}
            style={selectStyle}
          >
            <option value="">
              {pickerItems.length ? 'Optional — select item' : 'No catalog items'}
            </option>
            {pickerItems.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.item_name}
                {usingFullCatalog && item.beo_section ? ` (${item.beo_section})` : ''}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor={`name-${sectionName}`}>
            Item name <span style={{ color: '#e05a5a' }}>*</span>
          </label>
          <input
            id={`name-${sectionName}`}
            type="text"
            required
            placeholder="e.g. House Wine, Podium Microphone"
            value={form.item_name}
            onChange={(e) => {
              setSelectedCatalogId('');
              setField('item_name', e.target.value);
            }}
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div>
          <label style={labelStyle}>Quantity</label>
          <input
            type="number"
            min={0}
            step="any"
            placeholder="1"
            value={form.booked_quantity}
            onChange={(e) => setField('booked_quantity', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Unit price</label>
          <input
            type="number"
            min={0}
            step="0.01"
            placeholder="0.00"
            value={form.unit_price}
            onChange={(e) => setField('unit_price', e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowMore((v) => !v)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          alignSelf: 'flex-start',
          padding: 0,
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          font: '500 11px/1 var(--font-sans)',
          color: 'var(--admin-muted)',
        }}
      >
        <ChevronDown
          size={14}
          style={{
            transform: showMore ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s ease',
          }}
        />
        {showMore ? 'Hide details' : 'More details (optional)'}
      </button>

      {showMore ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              rows={2}
              placeholder="Notes for this item"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              style={{ ...inputStyle, resize: 'vertical', minHeight: 56 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={labelStyle}>Item type</label>
              <input
                type="text"
                value={form.item_type}
                onChange={(e) => setField('item_type', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Revenue classification</label>
              <input
                type="text"
                value={form.revenue_classification}
                onChange={(e) => setField('revenue_classification', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Serving unit</label>
              <input
                type="text"
                value={form.serving_unit}
                onChange={(e) => setField('serving_unit', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Sold by unit</label>
              <input
                type="text"
                value={form.sold_by_unit}
                onChange={(e) => setField('sold_by_unit', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Service start</label>
              <input
                type="text"
                placeholder="8:00 AM"
                value={form.service_start_time}
                onChange={(e) => setField('service_start_time', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Service end</label>
              <input
                type="text"
                placeholder="10:00 AM"
                value={form.service_end_time}
                onChange={(e) => setField('service_end_time', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Admin %</label>
              <input
                type="number"
                step="any"
                value={form.admin_charge}
                onChange={(e) => setField('admin_charge', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Gratuity %</label>
              <input
                type="number"
                step="any"
                value={form.gratuity}
                onChange={(e) => setField('gratuity', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Sort order</label>
              <input
                type="number"
                step={1}
                value={form.sort_order}
                onChange={(e) => setField('sort_order', e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          paddingTop: 4,
          borderTop: showMore ? '1px solid var(--admin-border)' : 'none',
        }}
      >
        <button
          type="button"
          onClick={reset}
          disabled={saving}
          style={{
            padding: '8px 14px',
            borderRadius: 6,
            border: '1px solid var(--admin-border)',
            background: 'var(--admin-bg)',
            font: '500 12px/1 var(--font-sans)',
            cursor: 'pointer',
            color: 'var(--admin-text)',
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || !form.item_name.trim()}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            border: 'none',
            background: 'var(--accent-blue)',
            color: '#fff',
            font: '600 12px/1 var(--font-sans)',
            cursor: saving ? 'wait' : 'pointer',
            opacity: saving || !form.item_name.trim() ? 0.7 : 1,
          }}
        >
          {saving ? 'Adding…' : 'Add item'}
        </button>
      </div>
    </form>
  );
};

export default EventDetailAddItemForm;
