import React, { useMemo } from 'react';
import { ArrowDownAZ, ArrowUpAZ } from 'lucide-react';
import type { CsBookingsListFilters } from '@/contexts/CsBookingsListContext';
import { BOOKINGS_SORT_OPTIONS } from '@/features/bookings/csBookingsOwnerGroups';
import CsBookingsDateRangeFilter from './CsBookingsDateRangeFilter';
import CsBookingsInitiatedFilter from './CsBookingsInitiatedFilter';
import CsBookingsAssigneeFilter from './CsBookingsAssigneeFilter';
import CsInboxJobStatusFilter from './CsInboxJobStatusFilter';
import { formatUSDateShort } from '@/lib/dateFormat';

const sectionLabel: React.CSSProperties = {
  font: '600 9px/1 var(--font-mono)',
  color: 'var(--admin-dim)',
  letterSpacing: '.1em',
  flexShrink: 0,
};

const btnStyle = (active: boolean): React.CSSProperties => ({
  font: '500 10px/1 var(--font-sans)',
  padding: '4px 8px',
  borderRadius: 4,
  border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
  background: active ? 'rgba(74,158,255,.08)' : 'var(--admin-bg)',
  color: active ? 'var(--accent-blue)' : 'var(--admin-text)',
  cursor: 'pointer',
});

type Props = CsBookingsListFilters;

const CsBookingsToolbarRow2: React.FC<Props> = (f) => {
  const chips = useMemo(() => {
    const list: { key: string; label: string; onRemove: () => void }[] = [];
    const { start, end } = f.arrivalRange;
    if (start || end) {
      const label = start && end
        ? `${formatUSDateShort(start)} – ${formatUSDateShort(end)}`
        : start
          ? `${formatUSDateShort(start)} +`
          : `– ${formatUSDateShort(end!)}`;
      list.push({
        key: 'arrival',
        label: `Arrival: ${label}`,
        onRemove: () => f.onArrivalRangeChange({ start: null, end: null }),
      });
    }
    if (f.initiatedFilter !== 'all' && f.variant !== 'inbox') {
      const lbl =
        f.initiatedFilter === 'initiated' ? 'Initiated' : 'Not initiated';
      list.push({
        key: 'initiated',
        label: lbl,
        onRemove: () => f.onInitiatedFilterChange('all'),
      });
    }
    if (f.assignee) {
      const opt = f.assigneeOptions.find((o) => o.value === f.assignee);
      list.push({
        key: 'assignee',
        label: opt?.label ?? 'Assignee',
        onRemove: () => f.onAssigneeChange(null),
      });
    }
    if (f.columnFilterCount > 0) {
      list.push({
        key: 'cols',
        label: `Column filters (${f.columnFilterCount})`,
        onRemove: f.onClearColumnFilters,
      });
    }
    return list;
  }, [f]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: '8px 24px 10px',
        borderTop: '1px solid var(--admin-border)',
        background: 'var(--admin-surface)',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        <span style={sectionLabel}>FILTERS</span>
        <CsBookingsDateRangeFilter
          range={f.arrivalRange}
          onChange={f.onArrivalRangeChange}
          variant="inline"
        />
        {f.variant === 'inbox' ? (
          <CsInboxJobStatusFilter value={f.inboxJobStatus} onChange={f.onInboxJobStatusChange} />
        ) : (
          <CsBookingsInitiatedFilter
            value={f.initiatedFilter}
            onChange={f.onInitiatedFilterChange}
          />
        )}
        <CsBookingsAssigneeFilter
          options={f.assigneeOptions}
          value={f.assignee}
          onChange={f.onAssigneeChange}
        />
        {f.columnFilterCount > 0 ? (
          <button type="button" style={btnStyle(true)} onClick={f.onClearColumnFilters}>
            Clear column filters
          </button>
        ) : null}
        <button type="button" style={btnStyle(false)} onClick={f.onClearAllFilters}>
          Clear all filters
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        <span style={sectionLabel}>SORT & VIEW</span>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ font: '500 10px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
            Sort by
          </span>
          <select
            value={f.sortCol ?? 'arrival_date'}
            onChange={(e) => f.onSortChange(e.target.value, f.sortDir)}
            aria-label="Sort by column"
            style={{
              font: '500 11px/1 var(--font-sans)',
              height: 28,
              padding: '0 8px',
              borderRadius: 6,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              color: 'var(--admin-text)',
            }}
          >
            {BOOKINGS_SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          title={f.sortDir === 'asc' ? 'Ascending' : 'Descending'}
          aria-label="Toggle sort direction"
          onClick={() => f.onSortChange(f.sortCol ?? 'arrival_date', f.sortDir === 'asc' ? 'desc' : 'asc')}
          style={{
            ...btnStyle(false),
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            height: 28,
          }}
        >
          {f.sortDir === 'asc' ? <ArrowDownAZ size={12} /> : <ArrowUpAZ size={12} />}
          {f.sortDir === 'asc' ? 'Asc' : 'Desc'}
        </button>
        {f.variant !== 'inbox' ? (
          <>
            <button
              type="button"
              style={btnStyle(f.groupByOwner)}
              onClick={() => f.onGroupByOwnerChange(!f.groupByOwner)}
            >
              Group by owner
            </button>
            <button type="button" style={btnStyle(false)} onClick={f.onExpandAllGroups}>
              Expand all
            </button>
            <button type="button" style={btnStyle(false)} onClick={f.onCollapseAllGroups}>
              Collapse all
            </button>
          </>
        ) : null}
      </div>

      {chips.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={c.onRemove}
              style={{
                font: '500 10px/1 var(--font-sans)',
                padding: '3px 8px',
                borderRadius: 9999,
                border: '1px solid var(--accent-blue)',
                background: 'rgba(74,158,255,.08)',
                color: 'var(--accent-blue)',
                cursor: 'pointer',
              }}
            >
              {c.label} ×
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default CsBookingsToolbarRow2;
