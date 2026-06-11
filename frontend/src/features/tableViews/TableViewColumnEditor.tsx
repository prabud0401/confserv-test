import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, GripVertical, RotateCcw, Save } from 'lucide-react';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import {
  useGetTableViewQuery,
  useResetTableViewPreferenceMutation,
  useSaveTableViewPreferenceMutation,
} from '@/services/tableViewsApi';
import { clearCsBookingsColumnOrder } from '@/contexts/CsBookingsListContext';
import { BOOKING_TABLE_VIEW_KEY } from '@/features/bookings/bookingTableConfig';
import { buildColumnEditorState } from './buildColumnEditorState';
import { getTableViewColumnRegistry } from './registry';

export type TableViewColumnEditorProps = {
  viewKey: string;
  /** Called after successful save with the saved column order. */
  onSaved?: (columnOrder: string[]) => void;
};

const TableViewColumnEditor: React.FC<TableViewColumnEditorProps> = ({ viewKey, onSaved }) => {
  const { hidePropertyColumn, hidePropertyColumnInList } = useAdminPropertyFilter();
  const hidePropertyInEditor =
    viewKey === 'admin.bookings' ? hidePropertyColumnInList : hidePropertyColumn;
  const { data: detail, isLoading, isError } = useGetTableViewQuery(viewKey, {
    refetchOnMountOrArgChange: true,
  });
  const [save, { isLoading: saving }] = useSaveTableViewPreferenceMutation();
  const [reset, { isLoading: resetting }] = useResetTableViewPreferenceMutation();

  const [order, setOrder] = useState<string[]>([]);
  const [hidden, setHidden] = useState<Set<string>>(new Set());

  const catalog = detail?.columns ?? [];
  const lockedKeys = useMemo(
    () => new Set(catalog.filter((c) => c.is_locked).map((c) => c.column_key)),
    [catalog],
  );

  useEffect(() => {
    if (!detail) return;
    const { order: fullOrder, hidden: hid } = buildColumnEditorState(
      catalog,
      detail.preference,
      hidePropertyInEditor,
    );
    setOrder(fullOrder);
    setHidden(hid);
  }, [detail, catalog, hidePropertyInEditor]);

  useEffect(() => {
    if (order.length > 0 || isLoading) return;
    const reg = getTableViewColumnRegistry(viewKey);
    if (!reg) return;
    const keys = Object.keys(reg);
    setOrder(keys);
    setHidden(new Set());
  }, [order.length, isLoading, viewKey]);

  const labelByKey = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of catalog) m[c.column_key] = c.label;
    const reg = getTableViewColumnRegistry(viewKey);
    if (reg) {
      for (const [key, col] of Object.entries(reg)) {
        if (!m[key] && col.label) m[key] = String(col.label);
      }
    }
    return m;
  }, [catalog, viewKey]);

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...order];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    setOrder(next);
  };

  const toggleVisible = (key: string) => {
    if (lockedKeys.has(key)) return;
    setHidden((prev) => {
      const n = new Set(prev);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });
  };

  const onSave = async () => {
    const hiddenToSave = [...hidden].filter((k) => !lockedKeys.has(k));
    if (hidePropertyInEditor && !hiddenToSave.includes('property_name')) {
      hiddenToSave.push('property_name');
    }
    await save({
      viewKey,
      body: { column_order: order, hidden: hiddenToSave },
    }).unwrap();
    const visibleOrder = order.filter((k) => !hidden.has(k));
    onSaved?.(visibleOrder);
  };

  const onReset = async () => {
    await reset(viewKey).unwrap();
    if (viewKey === BOOKING_TABLE_VIEW_KEY) {
      clearCsBookingsColumnOrder();
    }
  };

  const visibleCount = order.filter((k) => !hidden.has(k)).length;

  if (isLoading) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <div
          className="animate-spin"
          style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            borderBottom: '2px solid var(--accent-blue)',
            margin: '0 auto 6px',
          }}
        />
        <span style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading…</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {isError ? (
        <div
          style={{
            padding: '10px 12px',
            font: '400 11px/1.4 var(--font-sans)',
            color: 'var(--admin-muted)',
            borderBottom: '1px solid var(--admin-border)',
          }}
        >
          Could not load column configuration from server. Showing default columns.
        </div>
      ) : null}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          minHeight: 0,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 8,
            padding: 12,
          }}
        >
          {order.map((key, idx) => {
            const isVisible = !hidden.has(key);
            const locked = lockedKeys.has(key);
            return (
              <div
                key={key}
                role={locked ? undefined : 'button'}
                tabIndex={locked ? undefined : 0}
                aria-pressed={locked ? undefined : isVisible}
                onClick={() => {
                  if (!locked) toggleVisible(key);
                }}
                onKeyDown={(e) => {
                  if (locked) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleVisible(key);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  minWidth: 0,
                  padding: '6px 8px',
                  borderRadius: 6,
                  border: '1px solid var(--admin-border)',
                  background: isVisible ? 'var(--admin-bg)' : 'transparent',
                  opacity: isVisible ? 1 : 0.45,
                  cursor: locked ? 'default' : 'pointer',
                }}
              >
                <GripVertical size={11} color="var(--admin-dim)" style={{ opacity: 0.35, flexShrink: 0 }} />
                <input
                  type="checkbox"
                  checked={isVisible}
                  disabled={locked}
                  readOnly
                  tabIndex={-1}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    accentColor: 'var(--accent-blue)',
                    width: 12,
                    height: 12,
                    flexShrink: 0,
                    pointerEvents: 'none',
                  }}
                />
                <span
                  title={labelByKey[key] ?? key}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    font: '500 10px/1.2 var(--font-sans)',
                    color: 'var(--admin-text)',
                    userSelect: 'none',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {labelByKey[key] ?? key}
                  {locked ? (
                    <span
                      style={{
                        marginLeft: 6,
                        font: '400 7px/1 var(--font-mono)',
                        color: 'var(--admin-dim)',
                        textTransform: 'uppercase',
                        letterSpacing: '.06em',
                        flexShrink: 0,
                      }}
                    >
                      LOCKED
                    </span>
                  ) : null}
                </span>
                <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      move(idx, -1);
                    }}
                    aria-label="Move earlier"
                    style={moveBtnStyle(idx === 0)}
                  >
                    <ChevronUp size={11} color="var(--admin-dim)" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === order.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      move(idx, 1);
                    }}
                    aria-label="Move later"
                    style={moveBtnStyle(idx === order.length - 1)}
                  >
                    <ChevronDown size={11} color="var(--admin-dim)" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          padding: '10px 16px',
          borderTop: '1px solid var(--admin-border)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexShrink: 0,
          background: 'var(--admin-surface)',
        }}
      >
        <span style={{ font: '400 10px/1 var(--font-sans)', color: 'var(--admin-dim)', flex: 1 }}>
          {visibleCount} of {order.length} columns visible
        </span>
        <button
          type="button"
          disabled={resetting}
          onClick={() => void onReset()}
          style={footerBtnStyle(false)}
        >
          <RotateCcw size={10} /> Reset
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void onSave()}
          style={footerBtnStyle(true)}
        >
          <Save size={10} /> {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
};

function moveBtnStyle(disabled: boolean): React.CSSProperties {
  return {
    width: 20,
    height: 20,
    borderRadius: 4,
    border: '1px solid var(--admin-border)',
    background: 'var(--admin-surface)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: disabled ? 0.25 : 0.7,
  };
}

function footerBtnStyle(primary: boolean): React.CSSProperties {
  return {
    font: '500 10px/1 var(--font-sans)',
    padding: primary ? '5px 12px' : '5px 10px',
    borderRadius: 5,
    border: primary ? 'none' : '1px solid var(--admin-border)',
    background: primary ? 'var(--accent-blue)' : 'var(--admin-bg)',
    color: primary ? '#fff' : 'var(--admin-text)',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  };
}

export default TableViewColumnEditor;
