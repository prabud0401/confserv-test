import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useGetExternalUsersQuery } from '@/services/api';
import type { ExternalUser, UserKind } from '@/types';
import { cs } from '@/features/bookings/csBookingsTableStyles';
import { useExternalUserPropertyScope } from '@/features/externalUsers/useExternalUserPropertyScope';
import { EXTERNAL_USER_COLUMNS, cellText } from '@/features/externalUsers/externalUserColumns';
import type { Column } from '@/components/internal/ui';

export type ExternalUserStatusTab = 'pending' | 'approved' | 'rejected' | 'all';

const STATUS_TABS: ExternalUserStatusTab[] = ['pending', 'approved', 'rejected', 'all'];
const PAGE_OPTIONS = [25, 50, 100, 200];

const tabStyle = (active: boolean): React.CSSProperties => ({
  padding: '7px 16px',
  font: '500 12px/1 var(--font-sans)',
  border: 'none',
  borderBottom: active ? '2px solid var(--accent-blue)' : '2px solid transparent',
  background: 'transparent',
  color: active ? 'var(--admin-text)' : 'var(--admin-muted)',
  cursor: 'pointer',
});

type Props = {
  userKind: UserKind;
  detailPath: (externalUserId: number) => string;
  rowLabel: string;
  emptyPending: string;
  emptyOther: (status: ExternalUserStatusTab) => string;
  navigateWhen?: (row: ExternalUser) => boolean;
};

function renderCell(row: ExternalUser, col: Column<ExternalUser>, ctx: { rowIndex: number; page: number; perPage: number }) {
  if (col.render) return col.render(row, ctx);
  const v = (row as Record<string, unknown>)[col.key];
  return v == null || v === '' ? '—' : String(v);
}

const ExternalUsersTableView: React.FC<Props> = ({
  userKind,
  detailPath,
  rowLabel,
  emptyPending,
  emptyOther,
  navigateWhen,
}) => {
  const navigate = useNavigate();
  const propertyId = useExternalUserPropertyScope();
  const [statusTab, setStatusTab] = useState<ExternalUserStatusTab>('pending');
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<string | null>('last_seen_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(50);

  const queryStatus = statusTab === 'all' ? undefined : statusTab;
  const { data: rawUsers, isLoading, isError, refetch } = useGetExternalUsersQuery({
    userKind,
    status: queryStatus,
    propertyId,
  });
  const users = Array.isArray(rawUsers) ? rawUsers : [];

  const columns = EXTERNAL_USER_COLUMNS;

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((row) =>
      columns.some((col) => cellText(row, col).toLowerCase().includes(q)),
    );
  }, [users, search, columns]);

  const sortedRows = useMemo(() => {
    if (!sortCol) return filteredRows;
    const col = columns.find((c) => c.key === sortCol);
    if (!col?.sortable) return filteredRows;
    const getVal =
      col.sortValue ??
      ((r: ExternalUser) => {
        const v = (r as Record<string, unknown>)[col.key];
        if (v == null) return '';
        return typeof v === 'number' ? v : String(v);
      });
    return [...filteredRows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      const cmp =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filteredRows, sortCol, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / perPage));
  const safePage = Math.min(page, totalPages - 1);
  const pageRows = sortedRows.slice(safePage * perPage, safePage * perPage + perPage);

  const toggleSort = (key: string) => {
    const col = columns.find((c) => c.key === key);
    if (!col?.sortable) return;
    if (sortCol === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortCol(key);
      setSortDir('asc');
    }
    setPage(0);
  };

  const emptyMessage =
    statusTab === 'pending' ? emptyPending : emptyOther(statusTab);

  if (isError) {
    return (
      <div style={cs.root}>
        <div style={{ ...cs.loading, flexDirection: 'column', gap: 10 }}>
          <span>Could not load {rowLabel}.</span>
          <button
            type="button"
            onClick={() => void refetch()}
            style={{
              font: '500 11px/1 var(--font-sans)',
              padding: '8px 14px',
              borderRadius: 6,
              border: 'none',
              background: 'var(--accent-blue)',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={cs.root} className="cs-bookings-table">
      <div style={{ borderBottom: '1px solid var(--admin-border)', display: 'flex', flexShrink: 0 }}>
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            type="button"
            style={tabStyle(statusTab === t)}
            onClick={() => {
              setStatusTab(t);
              setPage(0);
            }}
          >
            {t === 'all' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div style={cs.toolbar}>
        <input
          type="search"
          aria-label={`Filter ${rowLabel}`}
          placeholder="Filter rows…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          style={cs.search}
        />
        <div style={cs.toolbarSpacer} />
      </div>

      {isLoading ? (
        <div style={cs.loading}>Loading…</div>
      ) : (
        <>
          <div style={cs.scroll}>
            <table style={cs.table}>
              <thead style={cs.thead}>
                <tr>
                  {columns.map((col) => {
                    const isNum = col.key === '_row_num';
                    return (
                      <th
                        key={col.key}
                        style={{
                          ...cs.th,
                          ...(isNum
                            ? { width: 32, padding: '0 4px', textAlign: 'center' }
                            : { textAlign: 'left' }),
                          ...(col.width && !isNum ? { minWidth: col.width } : {}),
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          disabled={!col.sortable}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: 0,
                            border: 'none',
                            background: 'none',
                            cursor: col.sortable ? 'pointer' : 'default',
                          }}
                        >
                          <span style={cs.thLabel}>{col.label}</span>
                          {col.sortable &&
                            (sortCol === col.key ? (
                              sortDir === 'asc' ? (
                                <ChevronUp size={10} color="var(--admin-text)" />
                              ) : (
                                <ChevronDown size={10} color="var(--admin-text)" />
                              )
                            ) : (
                              <ChevronDown size={10} color="var(--admin-border)" />
                            ))}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} style={cs.empty}>
                      {emptyMessage}
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row, rowIndex) => {
                    const clickable = navigateWhen ? navigateWhen(row) : true;
                    return (
                    <tr
                      key={row.external_user_id}
                      style={clickable ? cs.trHover : undefined}
                      onClick={clickable ? () => navigate(detailPath(row.external_user_id)) : undefined}
                      onMouseEnter={clickable ? (e) => {
                        e.currentTarget.style.background = 'var(--admin-bg)';
                      } : undefined}
                      onMouseLeave={clickable ? (e) => {
                        e.currentTarget.style.background = '';
                      } : undefined}
                    >
                      {columns.map((col) => {
                        const isNum = col.key === '_row_num';
                        const isName = col.key === 'display_name';
                        const ctx = { rowIndex, page: safePage, perPage };
                        return (
                          <td
                            key={col.key}
                            style={
                              isNum
                                ? cs.tdNum
                                : isName && clickable
                                  ? { ...cs.td, ...cs.bookingLink, fontWeight: 500, color: 'var(--accent-blue)' }
                                  : cs.td
                            }
                          >
                            {renderCell(row, col, ctx)}
                          </td>
                        );
                      })}
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div style={cs.footer}>
            <span style={cs.footerText}>
              {sortedRows.length === 0
                ? `No ${rowLabel}`
                : `Showing ${safePage * perPage + 1}\u2013${Math.min((safePage + 1) * perPage, sortedRows.length)} of ${sortedRows.length} ${rowLabel}`}
              {' · '}
              Page {safePage + 1} of {totalPages}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(0);
                }}
                style={{
                  font: '400 11px/1 var(--font-sans)',
                  height: 'var(--ui-control-h)',
                  minHeight: 'var(--ui-control-h)',
                  boxSizing: 'border-box',
                  padding: '0 6px',
                  borderRadius: 4,
                  border: '1px solid var(--admin-border)',
                  background: 'var(--admin-bg)',
                  color: 'var(--admin-text)',
                }}
              >
                {PAGE_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n} / page
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={safePage <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                style={{
                  font: '500 11px/1 var(--font-sans)',
                  height: 'var(--ui-control-h)',
                  boxSizing: 'border-box',
                  padding: '0 10px',
                  borderRadius: 4,
                  border: '1px solid var(--admin-border)',
                  background: 'var(--admin-bg)',
                  opacity: safePage <= 0 ? 0.4 : 1,
                  cursor: safePage <= 0 ? 'default' : 'pointer',
                }}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                style={{
                  font: '500 11px/1 var(--font-sans)',
                  height: 'var(--ui-control-h)',
                  boxSizing: 'border-box',
                  padding: '0 10px',
                  borderRadius: 4,
                  border: '1px solid var(--admin-border)',
                  background: 'var(--admin-bg)',
                  opacity: safePage >= totalPages - 1 ? 0.4 : 1,
                  cursor: safePage >= totalPages - 1 ? 'default' : 'pointer',
                }}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ExternalUsersTableView;
