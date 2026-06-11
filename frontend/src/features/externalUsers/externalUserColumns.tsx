import type { CSSProperties } from 'react';
import type { Column } from '@/components/internal/ui';
import type { TableViewRegistryEntry } from '@/features/tableViews/registry';
import type { ExternalUser } from '@/types';
import { formatUSDateTime } from '@/lib/dateFormat';

function statusBadgeStyle(status: string): CSSProperties {
  const approved = status === 'approved';
  const rejected = status === 'rejected';
  return {
    display: 'inline-block',
    font: '500 9px/1 var(--font-mono)',
    padding: '2px 6px',
    borderRadius: 4,
    letterSpacing: '.04em',
    textTransform: 'uppercase',
    background: approved
      ? 'rgba(34,197,94,.1)'
      : rejected
        ? 'rgba(239,68,68,.1)'
        : 'rgba(234,179,8,.1)',
    color: approved ? '#15803d' : rejected ? '#991b1b' : '#a16207',
    border: approved
      ? '1px solid rgba(34,197,94,.2)'
      : rejected
        ? '1px solid rgba(239,68,68,.2)'
        : '1px solid rgba(234,179,8,.2)',
  };
}

export const EXTERNAL_USER_COLUMNS: Column<ExternalUser>[] = [
  {
    key: '_row_num',
    label: '#',
    sortable: false,
    filterable: false,
    width: 32,
    render: (_row, ctx) =>
      String((ctx?.rowIndex ?? 0) + 1 + (ctx?.page ?? 0) * (ctx?.perPage ?? 0)),
  },
  {
    key: 'display_name',
    label: 'Name',
    sortable: true,
    width: 160,
    sortValue: (row) => (row.display_name || row.email || '').toLowerCase(),
    render: (row) => row.display_name || row.email || `User #${row.external_user_id}`,
  },
  {
    key: 'email',
    label: 'Email',
    sortable: true,
    width: 200,
    sortValue: (row) => (row.email || '').toLowerCase(),
    render: (row) =>
      row.email ? (
        row.email
      ) : (
        <span style={{ color: '#a16207' }}>No email</span>
      ),
  },
  {
    key: 'approval_status',
    label: 'Status',
    sortable: true,
    width: 96,
    sortValue: (row) => row.approval_status,
    render: (row) => (
      <span style={statusBadgeStyle(row.approval_status)}>{row.approval_status}</span>
    ),
  },
  {
    key: 'source',
    label: 'Source',
    sortable: true,
    width: 120,
    sortValue: (row) => row.source,
  },
  {
    key: 'last_seen_at',
    label: 'Last seen',
    sortable: true,
    width: 160,
    sortValue: (row) => row.last_seen_at ?? '',
    render: (row) => formatUSDateTime(row.last_seen_at) || '—',
  },
];

function cellText(row: ExternalUser, col: Column<ExternalUser>): string {
  if (col.key === 'display_name') {
    return (row.display_name || row.email || `User #${row.external_user_id}`).toLowerCase();
  }
  if (col.key === 'email') {
    return (row.email || 'no email').toLowerCase();
  }
  if (col.key === 'approval_status') {
    return row.approval_status.toLowerCase();
  }
  if (col.render) {
    const key = col.key as keyof ExternalUser;
    const v = row[key];
    return v == null ? '' : String(v);
  }
  const v = (row as Record<string, unknown>)[col.key];
  return v == null ? '' : String(v);
}

export function getAdminClientsColumnDefs(): TableViewRegistryEntry<ExternalUser> {
  const reg: TableViewRegistryEntry<ExternalUser> = {};
  for (const col of EXTERNAL_USER_COLUMNS) {
    reg[col.key] = col;
  }
  reg.account = {
    key: 'account',
    label: 'Account',
    sortable: true,
    sortValue: (row) => (row.display_name || row.email || '').toLowerCase(),
    render: (row) => row.display_name || row.email || `User #${row.external_user_id}`,
  };
  reg.contact = {
    key: 'contact',
    label: 'Contact',
    sortable: true,
    sortValue: (row) =>
      [row.first_name, row.last_name].filter(Boolean).join(' ').toLowerCase(),
    render: (row) =>
      [row.first_name, row.last_name].filter(Boolean).join(' ') || row.display_name || '—',
  };
  reg.bookings_count = {
    key: 'bookings_count',
    label: 'Bookings',
    sortable: false,
    width: 88,
    render: () => '—',
  };
  return reg;
}

export { cellText };
