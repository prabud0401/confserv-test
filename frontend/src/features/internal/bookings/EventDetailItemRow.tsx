import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Flag, Trash2, XCircle } from 'lucide-react';
import {
  useGetItemChangelogQuery,
  useUpdateEventItemMutation,
  useUpdatePortalEventItemMutation,
  useDeleteEventItemMutation,
  useDeletePortalEventItemMutation,
} from '@/services/bookingEventsApi';
import { apiErrorMessage, notifyError } from '@/lib/notify';
import { stripHtml } from '@/lib/eventLineItemCatalog';
import type { BookingEventItemFullRow, EventItemChangelogEntry, EventItemUpdatePayload } from '@/types/bookingMirror';
import FieldChangelogButton from './FieldChangelogButton';
import ChangelogHistoryButton from './ChangelogHistoryButton';
import {
  changelogEntryToUpdateBody,
  countUnreviewedForReviewer,
  getFieldReviewStatusForViewer,
  hasRejectedChangesForViewer,
  hasUnreviewedForReviewer,
  type HistoryScope,
} from '@/lib/eventItemChangelog';
import type { FieldReviewStatus, Reviewer } from '@/lib/fieldChangeReview';
import DualApprovalBadge from './DualApprovalBadge';

const labelStyle: React.CSSProperties = {
  font: '500 11px/1.3 var(--font-sans)',
  color: 'var(--admin-muted)',
  marginBottom: 3,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 4,
};

const inputStyle: React.CSSProperties = {
  font: '400 13px/1.4 var(--font-sans)',
  padding: '6px 8px',
  borderRadius: 6,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-surface)',
  color: 'var(--admin-text)',
  width: '100%',
  outline: 'none',
  boxSizing: 'border-box',
};

const inlineInputStyle: React.CSSProperties = {
  ...inputStyle,
  padding: '4px 6px',
  font: '400 12px/1.3 var(--font-sans)',
};

type FieldDef = {
  key: keyof EventItemUpdatePayload;
  label: string;
  type: 'text' | 'number';
  gridColumn?: string;
};

const PRIMARY_FIELDS: FieldDef[] = [
  { key: 'item_name', label: 'Item name', type: 'text' },
  { key: 'booked_quantity', label: 'Qty', type: 'number' },
  { key: 'unit_price', label: 'Unit price', type: 'number' },
];

const DETAIL_FIELDS: FieldDef[] = [
  { key: 'description', label: 'Description', type: 'text', gridColumn: '1 / -1' },
  { key: 'item_type', label: 'Item type', type: 'text' },
  { key: 'serving_unit', label: 'Serving unit', type: 'text' },
  { key: 'sold_by_unit', label: 'Sold by unit', type: 'text' },
  { key: 'revenue_classification', label: 'Revenue class', type: 'text', gridColumn: '1 / -1' },
  { key: 'service_start_time', label: 'Service start', type: 'text' },
  { key: 'service_end_time', label: 'Service end', type: 'text' },
  { key: 'admin_charge', label: 'Admin %', type: 'number' },
  { key: 'gratuity', label: 'Gratuity %', type: 'number' },
  { key: 'sort_order', label: 'Sort order', type: 'number' },
];

const ALL_FIELDS = [...PRIMARY_FIELDS, ...DETAIL_FIELDS];

function fieldDisplayValue(item: BookingEventItemFullRow, key: keyof EventItemUpdatePayload): string {
  if (key === 'description') {
    return stripHtml(item.rich_description || item.description || '');
  }
  const v = item[key as keyof BookingEventItemFullRow];
  if (v == null) return '';
  return String(v);
}

function buildLocalFromItem(item: BookingEventItemFullRow): Record<string, string> {
  const init: Record<string, string> = {};
  for (const f of ALL_FIELDS) {
    init[f.key] = fieldDisplayValue(item, f.key);
  }
  return init;
}

function parseFieldValue(
  key: keyof EventItemUpdatePayload,
  raw: string,
): string | number | undefined {
  if (
    key === 'booked_quantity' ||
    key === 'unit_price' ||
    key === 'admin_charge' ||
    key === 'gratuity' ||
    key === 'sort_order'
  ) {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : undefined;
  }
  const trimmed = raw.trim();
  return trimmed || undefined;
}

function sourceAbbrev(source: string): string {
  return source.charAt(0).toUpperCase();
}

function fieldReviewBadge(status: FieldReviewStatus) {
  if (status === 'pending') {
    return (
      <span style={{ font: '600 9px/1 var(--font-mono)', color: '#b45309' }}>Pending</span>
    );
  }
  if (status === 'rejected') {
    return (
      <span style={{ font: '600 9px/1 var(--font-mono)', color: '#be123c' }}>Rejected</span>
    );
  }
  if (status === 'approved') {
    return (
      <span style={{ font: '600 9px/1 var(--font-mono)', color: '#059669' }}>Accepted</span>
    );
  }
  return null;
}

type Props = {
  item: BookingEventItemFullRow;
  mirrorEventId: number;
  onOpenHistory?: (scope: HistoryScope) => void;
  clientMode?: boolean;
  sessionToken?: string;
  focusField?: string | null;
  onFocusFieldHandled?: () => void;
  itemChangelog?: EventItemChangelogEntry[];
};

const EventDetailItemRow: React.FC<Props> = ({
  item,
  mirrorEventId,
  onOpenHistory,
  clientMode = false,
  sessionToken,
  focusField,
  onFocusFieldHandled,
  itemChangelog,
}) => {
  const { data: changelogStaff = [], isLoading: changelogLoadingStaff } = useGetItemChangelogQuery(item.id, {
    skip: clientMode || itemChangelog != null,
  });
  const changelog = itemChangelog ?? changelogStaff;
  const changelogLoading = clientMode ? false : changelogLoadingStaff;
  const [updateItemStaff, { isLoading: savingStaff }] = useUpdateEventItemMutation();
  const [updateItemPortal, { isLoading: savingPortal }] = useUpdatePortalEventItemMutation();
  const [deleteItemStaff] = useDeleteEventItemMutation();
  const [deleteItemPortal] = useDeletePortalEventItemMutation();
  const saving = clientMode ? savingPortal : savingStaff;

  const reviewer: Reviewer = clientMode ? 'client' : 'admin';

  const pendingCount = useMemo(
    () => countUnreviewedForReviewer(changelog, reviewer),
    [changelog, reviewer],
  );
  const needsReview = hasUnreviewedForReviewer(changelog, reviewer);
  const hasRejectedFields = hasRejectedChangesForViewer(changelog, reviewer);

  const [expanded, setExpanded] = useState(false);
  const [local, setLocal] = useState<Record<string, string>>(() => buildLocalFromItem(item));
  const editingFieldRef = useRef<string | null>(null);
  const fieldInputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});

  useEffect(() => {
    if (!focusField || focusField === '__item__') return;
    setExpanded(true);
    const el = fieldInputRefs.current[focusField];
    if (el) {
      el.focus();
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      onFocusFieldHandled?.();
    }
  }, [focusField, onFocusFieldHandled]);

  useEffect(() => {
    if (focusField !== '__item__') return;
    setExpanded(true);
    onFocusFieldHandled?.();
  }, [focusField, onFocusFieldHandled]);

  const fieldHistoryOpener = (fieldKey: string) =>
    onOpenHistory
      ? () => onOpenHistory({ level: 'field', itemId: item.id, fieldKey })
      : undefined;

  const fieldStatusBadge = (fieldKey: string) => {
    const status = getFieldReviewStatusForViewer(fieldKey, changelog, reviewer);
    if (status === 'none') return null;
    if (!clientMode && status !== 'rejected' && status !== 'pending') return null;
    return fieldReviewBadge(status);
  };

  const serverFingerprint = useMemo(
    () => ALL_FIELDS.map((f) => `${f.key}:${fieldDisplayValue(item, f.key)}`).join('|'),
    [item],
  );

  useEffect(() => {
    setLocal((prev) => {
      const next = buildLocalFromItem(item);
      const editing = editingFieldRef.current;
      if (editing) {
        next[editing] = prev[editing] ?? next[editing];
      }
      return next;
    });
  }, [serverFingerprint, item.id]);

  const isDelphi = item.source === 'delphi';

  const saveField = useCallback(
    async (key: keyof EventItemUpdatePayload, raw: string) => {
      editingFieldRef.current = null;
      const prev = fieldDisplayValue(item, key);
      if (raw.trim() === prev.trim()) return;

      const parsed = parseFieldValue(key, raw);
      const body: EventItemUpdatePayload = { [key]: parsed };

      try {
        if (clientMode && sessionToken) {
          await updateItemPortal({ sessionToken, itemId: item.id, body }).unwrap();
        } else {
          await updateItemStaff({ itemId: item.id, body }).unwrap();
        }
      } catch (err) {
        notifyError(apiErrorMessage(err, 'Failed to save changes.'));
        setLocal((s) => ({ ...s, [key]: prev }));
      }
    },
    [item, clientMode, sessionToken, updateItemPortal, updateItemStaff],
  );

  const restoreField = useCallback(
    (key: keyof EventItemUpdatePayload, value: string | null) => {
      const next = value ?? '';
      setLocal((s) => ({ ...s, [key]: next }));
      void saveField(key, next);
    },
    [saveField],
  );

  const restoreFromEntry = useCallback(
    async (entry: EventItemChangelogEntry) => {
      const key = entry.field_name as keyof EventItemUpdatePayload;
      const value = entry.old_value ?? '';
      setLocal((s) => ({ ...s, [key]: value }));
      try {
        const body = changelogEntryToUpdateBody(entry);
        if (clientMode && sessionToken) {
          await updateItemPortal({ sessionToken, itemId: item.id, body }).unwrap();
        } else {
          await updateItemStaff({ itemId: item.id, body }).unwrap();
        }
      } catch (err) {
        notifyError(apiErrorMessage(err, 'Failed to restore value.'));
        setLocal(buildLocalFromItem(item));
      }
    },
    [item, clientMode, sessionToken, updateItemPortal, updateItemStaff],
  );

  const onDelete = async () => {
    if (!confirm(`Remove "${item.item_name}"?`)) return;
    try {
      if (clientMode && sessionToken) {
        await deleteItemPortal({ sessionToken, itemId: item.id }).unwrap();
      } else {
        await deleteItemStaff({
          itemId: item.id,
          mirrorEventId,
          mirrorBookingId: item.mirror_booking_id,
        }).unwrap();
      }
    } catch (err) {
      notifyError(apiErrorMessage(err, 'Cannot delete this item.'));
    }
  };

  const renderFieldInput = (f: FieldDef, style: React.CSSProperties = inputStyle) => (
    <input
      ref={(el) => {
        fieldInputRefs.current[f.key] = el;
      }}
      type={f.type}
      value={local[f.key] ?? ''}
      disabled={saving}
      onFocus={() => {
        editingFieldRef.current = f.key;
      }}
      onChange={(e) => setLocal((s) => ({ ...s, [f.key]: e.target.value }))}
      onBlur={(e) => void saveField(f.key, e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        }
      }}
      style={style}
    />
  );

  return (
    <div
      style={{
        borderBottom: '1px solid var(--admin-border)',
        background: needsReview
          ? 'rgba(194,65,12,.04)'
          : hasRejectedFields
            ? 'rgba(190,18,60,.04)'
            : 'var(--admin-surface)',
        borderLeft: needsReview
          ? '3px solid #c2410c'
          : hasRejectedFields
            ? '3px solid #be123c'
            : '3px solid transparent',
        opacity: saving ? 0.85 : 1,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          minHeight: 40,
        }}
      >
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse item' : 'Expand item'}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 2,
            color: 'var(--admin-muted)',
            flexShrink: 0,
            display: 'inline-flex',
          }}
        >
          <ChevronDown
            size={14}
            style={{
              transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
              transition: 'transform 0.15s ease',
            }}
          />
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          {expanded ? (
            <span style={{ font: '500 12px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>
              {local.item_name || 'Untitled item'}
            </span>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) 56px 72px',
                gap: 8,
                alignItems: 'center',
              }}
            >
              <div style={{ minWidth: 0 }}>
                {renderFieldInput(PRIMARY_FIELDS[0], { ...inlineInputStyle, fontWeight: 500 })}
              </div>
              <div>{renderFieldInput(PRIMARY_FIELDS[1], inlineInputStyle)}</div>
              <div>{renderFieldInput(PRIMARY_FIELDS[2], inlineInputStyle)}</div>
            </div>
          )}
        </div>

        {item.source ? (
          <span
            title={item.source}
            style={{
              font: '600 9px/1 var(--font-mono)',
              textTransform: 'uppercase',
              color: 'var(--admin-muted)',
              letterSpacing: '.04em',
              flexShrink: 0,
              width: 10,
              textAlign: 'center',
            }}
          >
            {sourceAbbrev(item.source)}
          </span>
        ) : null}

        {needsReview ? (
          <button
            type="button"
            title={`${pendingCount} change${pendingCount === 1 ? '' : 's'} need your review`}
            aria-label={`${pendingCount} change${pendingCount === 1 ? '' : 's'} need your review`}
            onClick={() => onOpenHistory?.({ level: 'item', itemId: item.id })}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 3,
              color: '#c2410c',
              opacity: 0.85,
              borderRadius: 4,
              flexShrink: 0,
              display: 'inline-flex',
            }}
          >
            <Flag size={13} />
          </button>
        ) : null}

        {hasRejectedFields ? (
          <button
            type="button"
            title="Some changes were rejected"
            aria-label="Some changes were rejected"
            onClick={() => onOpenHistory?.({ level: 'item', itemId: item.id })}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 3,
              color: '#be123c',
              opacity: 0.85,
              borderRadius: 4,
              flexShrink: 0,
              display: 'inline-flex',
            }}
          >
            <XCircle size={13} />
          </button>
        ) : null}

        <ChangelogHistoryButton
          title="Item history"
          entries={changelog}
          isLoading={changelogLoading}
          showFieldName
          iconSize={13}
          ariaLabel="All changes for this item"
          onRestore={(entry) => void restoreFromEntry(entry)}
          onOpenInPanel={
            onOpenHistory ? () => onOpenHistory({ level: 'item', itemId: item.id }) : undefined
          }
        />

        {!isDelphi ? (
          <button
            type="button"
            onClick={() => void onDelete()}
            title="Remove item"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 3,
              color: '#dc2626',
              opacity: 0.7,
              borderRadius: 4,
              flexShrink: 0,
            }}
          >
            <Trash2 size={13} />
          </button>
        ) : null}
      </div>

      {expanded ? (
        <div
          style={{
            padding: '0 12px 12px 34px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 100px', gap: 8 }}>
            <div>
              <label style={labelStyle}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Item name
                  {fieldStatusBadge('item_name')}
                  <DualApprovalBadge fieldKey="item_name" itemChangelog={changelog} />
                </span>
                <FieldChangelogButton
                  fieldKey="item_name"
                  entries={changelog}
                  isLoading={changelogLoading}
                  onRestore={(v) => restoreField('item_name', v)}
                  onOpenInPanel={fieldHistoryOpener('item_name')}
                />
              </label>
              {renderFieldInput(PRIMARY_FIELDS[0])}
            </div>
            <div>
              <label style={labelStyle}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Qty
                  {fieldStatusBadge('booked_quantity')}
                  <DualApprovalBadge fieldKey="booked_quantity" itemChangelog={changelog} />
                </span>
                <FieldChangelogButton
                  fieldKey="booked_quantity"
                  entries={changelog}
                  isLoading={changelogLoading}
                  onRestore={(v) => restoreField('booked_quantity', v)}
                  onOpenInPanel={fieldHistoryOpener('booked_quantity')}
                />
              </label>
              {renderFieldInput(PRIMARY_FIELDS[1])}
            </div>
            <div>
              <label style={labelStyle}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Price
                  {fieldStatusBadge('unit_price')}
                  <DualApprovalBadge fieldKey="unit_price" itemChangelog={changelog} />
                </span>
                <FieldChangelogButton
                  fieldKey="unit_price"
                  entries={changelog}
                  isLoading={changelogLoading}
                  onRestore={(v) => restoreField('unit_price', v)}
                  onOpenInPanel={fieldHistoryOpener('unit_price')}
                />
              </label>
              {renderFieldInput(PRIMARY_FIELDS[2])}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '8px 10px',
            }}
          >
            {DETAIL_FIELDS.map((f) => (
              <div key={f.key} style={{ gridColumn: f.gridColumn }}>
                <label style={labelStyle}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {f.label}
                    {fieldStatusBadge(f.key)}
                    <DualApprovalBadge fieldKey={f.key} itemChangelog={changelog} />
                  </span>
                  <FieldChangelogButton
                    fieldKey={f.key}
                    entries={changelog}
                    isLoading={changelogLoading}
                    onRestore={(v) => restoreField(f.key, v)}
                    onOpenInPanel={fieldHistoryOpener(f.key)}
                  />
                </label>
                {f.key === 'description' ? (
                  <textarea
                    ref={(el) => {
                      fieldInputRefs.current[f.key] = el;
                    }}
                    value={local[f.key] ?? ''}
                    disabled={saving}
                    rows={2}
                    onFocus={() => {
                      editingFieldRef.current = f.key;
                    }}
                    onChange={(e) => setLocal((s) => ({ ...s, [f.key]: e.target.value }))}
                    onBlur={(e) => void saveField(f.key, e.target.value)}
                    style={{ ...inputStyle, resize: 'vertical', minHeight: 52 }}
                  />
                ) : (
                  renderFieldInput(f)
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default EventDetailItemRow;
