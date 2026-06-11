import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { DdlColumnMeta } from '@/services/ddlTablesApi';
import {
  useDdlTableCreateMutation,
  useDdlTableDeleteMutation,
  useDdlTablePageQuery,
  useDdlTablePatchMutation,
} from '@/services/ddlTablesApi';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/internal/ui';

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
};

const thCls = 'px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap';
const tdCls = 'px-3 py-1.5 text-left text-[11px] whitespace-nowrap align-top font-mono';

function isBitType(sqlType: string): boolean {
  return sqlType.split('(')[0].trim().toLowerCase() === 'bit';
}

function isNumeric(sqlType: string): boolean {
  const base = sqlType.split('(')[0].trim().toLowerCase();
  if (base === 'bit') return false;
  return (
    ['tinyint', 'smallint', 'int', 'bigint'].includes(base) ||
    ['decimal', 'numeric', 'float', 'real', 'money'].some((x) => base.startsWith(x))
  );
}

const pBtn: React.CSSProperties = {
  padding: '2px 8px',
  fontSize: 10,
  borderRadius: 3,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  cursor: 'pointer',
};

type Props = { slug: string };

const DdlTableManager: React.FC<Props> = ({ slug }) => {
  const [pageOff, setPageOff] = useState(0);
  const [limitState, setLimitState] = useState<number | undefined>(undefined);
  const { data, isLoading, isFetching, error } = useDdlTablePageQuery({
    slug,
    offset: pageOff,
    ...(limitState != null ? { limit: limitState } : {}),
  });
  const [createRow] = useDdlTableCreateMutation();
  const [patchRow] = useDdlTablePatchMutation();
  const [deleteRow] = useDdlTableDeleteMutation();

  const [createOpen, setCreateOpen] = useState(false);
  const [editRow, setEditRow] = useState<Record<string, unknown> | null>(null);
  const [createDraft, setCreateDraft] = useState<Record<string, unknown>>({});
  const [editDraft, setEditDraft] = useState<Record<string, unknown>>({});

  const columns = data?.columns ?? [];
  const pk = data?.pk ?? 'id';
  const writableCols = useMemo(() => columns.filter((c) => c.writable), [columns]);
  const visibleCols = useMemo(() => columns.filter((c) => !c.masked), [columns]);

  useEffect(() => { setPageOff(0); }, [slug]);

  useEffect(() => {
    if (editRow && data) {
      const d: Record<string, unknown> = {};
      data.columns.forEach((c) => {
        const v = editRow[c.name];
        d[c.name] = v === undefined ? (c.writable ? (isBitType(c.sql_type) ? false : '') : v) : v;
      });
      setEditDraft(d);
    }
  }, [editRow, data]);

  const openCreate = () => {
    const d: Record<string, unknown> = {};
    writableCols.forEach((c) => {
      if (isBitType(c.sql_type)) d[c.name] = false;
      else d[c.name] = '';
    });
    setCreateDraft(d);
    setCreateOpen(true);
  };

  const buildPayload = useCallback((draft: Record<string, unknown>, meta: DdlColumnMeta[]) => {
    const out: Record<string, unknown> = {};
    for (const col of meta) {
      if (!col.writable) continue;
      const raw = draft[col.name];
      if (raw === undefined) continue;
      if (isBitType(col.sql_type)) { out[col.name] = !!raw; continue; }
      if (typeof raw === 'number' && !Number.isNaN(raw)) { out[col.name] = raw; continue; }
      if (typeof raw === 'string' && raw.trim() === '' && col.is_nullable) continue;
      if (typeof raw === 'string' && raw.trim() === '' && !col.is_nullable) continue;
      if (typeof raw === 'string' && isNumeric(col.sql_type) && raw.trim() === '') continue;
      if (typeof raw === 'string') {
        const t = raw.trim();
        out[col.name] = t === '' && col.is_nullable ? null : t;
      } else {
        out[col.name] = raw;
      }
    }
    return out;
  }, []);

  const saveCreate = async () => {
    if (!data) return;
    try {
      await createRow({ slug, body: buildPayload(createDraft, columns) }).unwrap();
      setCreateOpen(false);
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'data' in e ? JSON.stringify((e as { data: unknown }).data) : 'Create failed.';
      window.alert(msg);
    }
  };

  const saveEdit = async () => {
    if (!data || !editRow) return;
    try {
      const body = buildPayload(editDraft, columns);
      delete body[pk];
      await patchRow({ slug, pk: String(editRow[pk]), body }).unwrap();
      setEditRow(null);
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'data' in e ? JSON.stringify((e as { data: unknown }).data) : 'Update failed.';
      window.alert(msg);
    }
  };

  const remove = (row: Record<string, unknown>) => {
    if (window.confirm(`Delete row ${String(row[pk])}?`)) void deleteRow({ slug, pk: String(row[pk]) });
  };

  const renderField = (
    col: DdlColumnMeta,
    draft: Record<string, unknown>,
    setDraft: React.Dispatch<React.SetStateAction<Record<string, unknown>>>,
    readOnly: boolean,
  ) => {
    const v = draft[col.name];
    if (col.masked) return <input readOnly value="••••" className="px-2 py-1 rounded text-[11px] w-full" style={{ ...inputStyle, opacity: 0.7 }} />;
    if (isBitType(col.sql_type)) return (
      <label className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--admin-dim)' }}>
        <input type="checkbox" disabled={readOnly} checked={!!v} onChange={(e) => setDraft((d) => ({ ...d, [col.name]: e.target.checked }))} />
        {col.name}
      </label>
    );
    if (col.text_wide) return (
      <textarea readOnly={readOnly} rows={3} value={v == null ? '' : String(v)}
        onChange={(e) => setDraft((d) => ({ ...d, [col.name]: e.target.value }))}
        className="px-2 py-1 rounded text-[11px] w-full font-mono resize-y" style={inputStyle} />
    );
    return (
      <input readOnly={readOnly} type={isNumeric(col.sql_type) ? 'number' : 'text'}
        value={v == null ? '' : String(v)}
        onChange={(e) => setDraft((d) => ({ ...d, [col.name]: e.target.value }))}
        className="px-2 py-1 rounded text-[11px] w-full font-mono" style={inputStyle} />
    );
  };

  if (error) {
    return <div className="p-4 text-sm" style={{ color: '#ef4444' }}>Could not load table.</div>;
  }

  if (isLoading || !data) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="text-sm" style={{ color: 'var(--admin-muted)' }}>Loading…</span>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit));
  const pageNum = Math.floor(data.offset / data.limit) + 1;
  const perPage = limitState ?? data.limit;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--admin-surface)' }}>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '4px 12px',
          borderBottom: '1px solid var(--admin-border)',
          flexShrink: 0,
          minHeight: 32,
        }}
      >
        <span className="text-[10px] font-mono" style={{ color: 'var(--admin-muted)' }}>
          {[data.db_schema, data.table].join('.')}
          {isFetching ? ' · refreshing…' : ''}
        </span>
        <div style={{ flex: 1 }} />
        {data.allow_insert && (
          <IconButton label="Add row" title="Add new row" onClick={openCreate} variant="primary">
            <Icon.Edit s={14} c="currentColor" />
          </IconButton>
        )}
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
        <table className="w-full border-collapse" style={{ minWidth: Math.max(800, visibleCols.length * 120) }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--admin-border)', position: 'sticky', top: 0, background: 'var(--admin-surface)', zIndex: 1 }}>
              {visibleCols.map((c) => (
                <th key={c.name} className={thCls} style={{ color: 'var(--admin-muted)' }}>{c.name}</th>
              ))}
              <th className={thCls} style={{ color: 'var(--admin-muted)', width: 80 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr
                key={String(row[pk])}
                style={{ borderBottom: '1px solid var(--admin-border)', color: 'var(--admin-text)' }}
              >
                {visibleCols.map((c) => (
                  <td key={c.name} className={`${tdCls} max-w-[200px] truncate`} title={String(row[c.name] ?? '')}>
                    {row[c.name] == null ? <span style={{ color: 'var(--admin-dim)' }}>null</span> : String(row[c.name])}
                  </td>
                ))}
                <td className={tdCls}>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => setEditRow(row)}
                      className="text-[10px] px-2 py-0.5 rounded cursor-pointer"
                      style={{ border: '1px solid var(--admin-border)', background: 'var(--admin-bg)', color: 'var(--admin-text)' }}>
                      Edit
                    </button>
                    {data.allow_delete && (
                      <button type="button" onClick={() => remove(row)}
                        className="text-[10px] px-2 py-0.5 rounded cursor-pointer"
                        style={{ border: '1px solid var(--admin-border)', background: 'var(--admin-bg)', color: 'var(--admin-dim)' }}>
                        Del
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.rows.length === 0 && (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--admin-dim)' }}>
            <span className="text-[12px]">No rows.</span>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 12px',
          height: 32,
          borderTop: '1px solid var(--admin-border)',
          flexShrink: 0,
        }}
      >
        <span className="text-[10px]" style={{ color: 'var(--admin-muted)' }}>{data.total} rows</span>
        <div className="flex items-center gap-2">
          <select
            value={perPage}
            onChange={(e) => { setLimitState(Number(e.target.value) || undefined); setPageOff(0); }}
            style={{ fontSize: 10, padding: '1px 3px', borderRadius: 3, border: '1px solid var(--admin-border)', background: 'var(--admin-bg)', color: 'var(--admin-text)' }}
          >
            {[25, 50, 100, 200, 500].map((n) => <option key={n} value={n}>{n}/pg</option>)}
          </select>
          <button type="button" disabled={data.offset <= 0}
            onClick={() => setPageOff(Math.max(0, data.offset - data.limit))}
            style={{ ...pBtn, opacity: data.offset <= 0 ? 0.3 : 1 }}>‹</button>
          <span className="text-[10px]" style={{ color: 'var(--admin-text)', minWidth: 44, textAlign: 'center' }}>
            {pageNum}/{totalPages}
          </span>
          <button type="button" disabled={data.offset + data.limit >= data.total}
            onClick={() => setPageOff(data.offset + data.limit)}
            style={{ ...pBtn, opacity: data.offset + data.limit >= data.total ? 0.3 : 1 }}>›</button>
        </div>
      </div>

      {/* Create modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.35)' }}
          role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setCreateOpen(false); }}>
          <div className="rounded-lg p-4 max-w-[680px] w-full max-h-[90vh] overflow-y-auto shadow-lg"
            style={{ background: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}>
            <h2 className="text-sm font-bold m-0 mb-3">New row · {slug}</h2>
            <div className="grid gap-3">
              {writableCols.map((col) => (
                <div key={col.name} className="flex flex-col gap-1">
                  <span className="text-[10px] font-semibold uppercase" style={{ color: 'var(--admin-dim)' }}>
                    {col.name} ({col.sql_type}){col.is_nullable ? '' : ' *'}
                  </span>
                  {renderField(col, createDraft, setCreateDraft, false)}
                </div>
              ))}
            </div>
            <div className="flex gap-2 justify-end pt-3">
              <button type="button" onClick={() => setCreateOpen(false)} className="px-3 py-1.5 rounded text-[11px]" style={inputStyle}>Cancel</button>
              <button type="button" onClick={() => void saveCreate()} className="px-4 py-1.5 rounded-lg text-[11px] font-semibold border-none"
                style={{ background: 'var(--accent-blue)', color: '#fff' }}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.35)' }}
          role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditRow(null); }}>
          <div className="rounded-lg p-4 max-w-[680px] w-full max-h-[90vh] overflow-y-auto shadow-lg"
            style={{ background: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}>
            <h2 className="text-sm font-bold m-0 mb-3">Edit row · PK {String(editRow[pk])}</h2>
            <div className="grid gap-3">
              {columns.map((col) => (
                <div key={col.name} className="flex flex-col gap-1">
                  <span className="text-[10px] font-semibold uppercase" style={{ color: 'var(--admin-dim)' }}>
                    {col.name} ({col.sql_type}){col.is_identity ? ' (identity)' : ''}
                  </span>
                  {renderField(col, editDraft, setEditDraft, !col.writable)}
                </div>
              ))}
            </div>
            <div className="flex gap-2 justify-end pt-3">
              <button type="button" onClick={() => setEditRow(null)} className="px-3 py-1.5 rounded text-[11px]" style={inputStyle}>Cancel</button>
              <button type="button" onClick={() => void saveEdit()} className="px-4 py-1.5 rounded-lg text-[11px] font-semibold border-none"
                style={{ background: 'var(--accent-blue)', color: '#fff' }}>Save changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DdlTableManager;
