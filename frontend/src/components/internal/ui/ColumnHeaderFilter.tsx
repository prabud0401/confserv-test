import React, { useMemo, useState } from 'react';
import { Filter } from 'lucide-react';
import { FilterPopover } from './FilterPopover';

type Props = {
  label: string;
  values: string[];
  selected: Set<string> | null;
  onChange: (selected: Set<string> | null) => void;
};

/** Excel-style column filter: search + value checkboxes. */
export const ColumnHeaderFilter: React.FC<Props> = ({ label, values, selected, onChange }) => {
  const [search, setSearch] = useState('');
  const active = selected != null && selected.size > 0;

  const filteredValues = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return values;
    return values.filter((v) => v.toLowerCase().includes(q));
  }, [values, search]);

  const allSelected = selected == null;
  const checked = (v: string) => allSelected || (selected?.has(v) ?? false);

  const toggle = (v: string) => {
    if (allSelected) {
      const n = new Set(values);
      n.delete(v);
      onChange(n);
      return;
    }
    const n = new Set(selected);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    onChange(n.size === 0 ? new Set() : n);
  };

  const selectAll = () => {
    onChange(null);
    setSearch('');
  };

  const clearFilter = () => {
    onChange(null);
    setSearch('');
  };

  return (
    <FilterPopover
      width={260}
      align="left"
      trigger={
        <button
          type="button"
          aria-label={`Filter ${label}`}
          title={`Filter ${label}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 18,
            height: 18,
            padding: 0,
            borderRadius: 4,
            border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
            background: active ? 'rgba(74,158,255,.12)' : 'var(--admin-bg)',
            color: active ? 'var(--accent-blue)' : 'var(--admin-dim)',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <Filter size={10} />
        </button>
      }
    >
      <div>
        <div
          style={{
            font: '600 10px/1 var(--font-mono)',
            letterSpacing: '.08em',
            textTransform: 'uppercase',
            color: 'var(--admin-dim)',
            marginBottom: 8,
          }}
        >
          Filter: {label}
        </div>
        <input
          type="search"
          placeholder="Search values…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            font: '500 11px/1 var(--font-sans)',
            padding: '6px 8px',
            borderRadius: 6,
            border: '1px solid var(--admin-border)',
            background: 'var(--admin-bg)',
            color: 'var(--admin-text)',
            marginBottom: 8,
          }}
        />
        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
          <button
            type="button"
            onClick={selectAll}
            style={{
              font: '500 10px/1 var(--font-sans)',
              padding: '4px 8px',
              borderRadius: 4,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              color: 'var(--admin-text)',
              cursor: 'pointer',
            }}
          >
            Select all
          </button>
          <button
            type="button"
            onClick={clearFilter}
            style={{
              font: '500 10px/1 var(--font-sans)',
              padding: '4px 8px',
              borderRadius: 4,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              color: 'var(--admin-muted)',
              cursor: 'pointer',
            }}
          >
            Clear filter
          </button>
        </div>
        <div
          style={{
            maxHeight: 220,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          {filteredValues.length === 0 ? (
            <span style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>No values</span>
          ) : (
            filteredValues.map((v) => (
              <label
                key={v}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  font: '400 11px/1.3 var(--font-sans)',
                  color: 'var(--admin-text)',
                  cursor: 'pointer',
                }}
              >
                <input type="checkbox" checked={checked(v)} onChange={() => toggle(v)} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{v}</span>
              </label>
            ))
          )}
        </div>
      </div>
    </FilterPopover>
  );
};
