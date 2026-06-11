import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useListMirrorBookingsFullQuery } from '@/services/bookingEventsApi';
import { Icon } from '@/components/ui/Icon';
import { AdminTable, FilterPopover, IconButton } from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import type { BookingMirrorFullRow } from '@/types/bookingMirror';
import { INTERNAL_BOOKING_COLUMNS } from './bookingMirrorColumns';
import CsBookingsTable from './CsBookingsTable';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { useDelphiSyncBookingsSettings } from '@/features/delphiSync/hooks/useDelphiSyncBookingsSettings';
import { useDelphiBookingsPull } from '@/features/delphiSync/hooks/useDelphiBookingsPull';
import { BOOKING_STATUS_SLUGS } from '@/features/delphiSync/presets';
import { addDays, ymdLocal } from '@/lib/dateFormat';

function cellText(row: BookingMirrorFullRow, col: Column<BookingMirrorFullRow>): string {
  if (col.render) {
    const key = col.key as keyof BookingMirrorFullRow;
    const v = row[key];
    return v == null ? '' : String(v);
  }
  const v = (row as Record<string, unknown>)[col.key];
  return v == null ? '' : String(v);
}

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  borderRadius: 6,
  padding: '5px 8px',
  fontSize: 11,
  width: 130,
};

const searchInputStyle: React.CSSProperties = {
  ...inputStyle,
  width: 200,
  minWidth: 140,
  flex: '1 1 160px',
  maxWidth: 320,
};

const tableFilterStyle: React.CSSProperties = {
  ...inputStyle,
  width: 180,
  minWidth: 120,
};

const STAGE_OPTIONS = BOOKING_STATUS_SLUGS.map((key) => ({
  key,
  label: key === 'turn_down' ? 'Turn down' : key.charAt(0).toUpperCase() + key.slice(1),
}));

export type BookingsTableVariant = 'internal' | 'admin';

type Props = {
  variant?: BookingsTableVariant;
};

const InternalBookingsTable: React.FC = () => {
  const navigate = useNavigate();
  const { basePath } = useStaffPrefix();
  const columns = INTERNAL_BOOKING_COLUMNS;
  const { data: rows = [], isFetching } = useListMirrorBookingsFullQuery();
  const { params, setParams } = useDelphiSyncBookingsSettings();
  const { pull, isLoading: pullLoading, paramsSummary } = useDelphiBookingsPull();
  const [tableFilter, setTableFilter] = useState('');

  const selectedSlugs = useMemo(
    () => STAGE_OPTIONS.filter((o) => params.statusOn[o.key as keyof typeof params.statusOn]).map((o) => o.key),
    [params.statusOn],
  );

  const filteredRows = useMemo(() => {
    const q = tableFilter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((col) => cellText(row, col).toLowerCase().includes(q)),
    );
  }, [rows, tableFilter, columns]);

  const onPull = useCallback(async () => {
    await pull();
  }, [pull]);

  const preset = (days: number) => {
    const t = new Date();
    setParams({
      ...params,
      preset: 'custom',
      arrivalStart: ymdLocal(t),
      arrivalEnd: days > 0 ? ymdLocal(addDays(t, days)) : '',
      bookingNameSearch: '',
    });
  };

  const presetAll = () => {
    const t = new Date();
    setParams({
      ...params,
      preset: 'custom',
      arrivalStart: ymdLocal(t),
      arrivalEnd: '',
      bookingNameSearch: '',
    });
  };

  const presetBtn: React.CSSProperties = {
    fontSize: 10,
    padding: '3px 8px',
    borderRadius: 4,
    border: '1px solid var(--admin-border)',
    background: 'transparent',
    color: 'var(--admin-muted)',
    cursor: 'pointer',
  };

  const toolbar = (
    <div className="flex items-center gap-2 flex-wrap justify-end">
      <input
        type="search"
        aria-label="Filter table"
        placeholder="Filter rows…"
        value={tableFilter}
        onChange={(e) => setTableFilter(e.target.value)}
        style={tableFilterStyle}
      />
      <FilterPopover
        trigger={
          <IconButton label="Pull settings" title="Delphi pull settings (shared with Settings → Delphi sync)">
            <Icon.Filter s={14} c="currentColor" />
          </IconButton>
        }
        width={420}
      >
        <div className="space-y-4">
          <p className="text-[11px] m-0 leading-snug" style={{ color: 'var(--admin-muted)' }}>
            Changes here update the global Delphi booking pull used across the portal.
          </p>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--admin-dim)' }}>
              Arrival date range
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={params.arrivalStart}
                style={inputStyle}
                onChange={(e) =>
                  setParams({ ...params, preset: 'custom', arrivalStart: e.target.value })
                }
              />
              <span className="text-[11px]" style={{ color: 'var(--admin-muted)' }}>to</span>
              <input
                type="date"
                value={params.arrivalEnd}
                style={inputStyle}
                placeholder="No limit"
                onChange={(e) =>
                  setParams({ ...params, preset: 'custom', arrivalEnd: e.target.value })
                }
              />
            </div>
            <div className="flex gap-1 mt-1.5">
              <button type="button" style={presetBtn} onClick={() => preset(30)}>30d</button>
              <button type="button" style={presetBtn} onClick={() => preset(90)}>90d</button>
              <button type="button" style={presetBtn} onClick={presetAll}>All</button>
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--admin-dim)' }}>
              Booking stages
            </div>
            <div className="flex flex-wrap gap-3">
              {STAGE_OPTIONS.map((o) => (
                <label key={o.key} className="flex items-center gap-2 text-[12px] cursor-pointer" style={{ color: 'var(--admin-text)' }}>
                  <input
                    type="checkbox"
                    checked={!!params.statusOn[o.key as keyof typeof params.statusOn]}
                    onChange={() =>
                      setParams({
                        ...params,
                        preset: 'custom',
                        statusOn: {
                          ...params.statusOn,
                          [o.key]: !params.statusOn[o.key as keyof typeof params.statusOn],
                        },
                      })
                    }
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      </FilterPopover>

      <input
        type="search"
        aria-label="Search booking name for Delphi pull"
        placeholder="Search booking name…"
        value={params.bookingNameSearch}
        onChange={(e) =>
          setParams({ ...params, preset: 'custom', bookingNameSearch: e.target.value })
        }
        style={searchInputStyle}
      />

      <IconButton
        label="Pull from Delphi"
        title={paramsSummary}
        onClick={() => void onPull()}
        disabled={pullLoading || selectedSlugs.length === 0}
        variant="primary"
      >
        <Icon.Refresh s={14} c="currentColor" />
      </IconButton>
    </div>
  );

  return (
    <AdminTable
      columns={columns}
      rows={filteredRows}
      rowKey={(r) => r.id}
      onRowClick={(r) => navigate(`${basePath}/bookings/${r.id}`)}
      loading={isFetching}
      emptyMessage="No bookings yet. Configure pull in Settings → Delphi sync, then Pull from Delphi."
      minWidth={2400}
      toolbarRight={toolbar}
    />
  );
};

const BookingsTableView: React.FC<Props> = ({ variant = 'internal' }) => {
  if (variant === 'admin') {
    return <CsBookingsTable />;
  }
  return <InternalBookingsTable />;
};

export default BookingsTableView;
