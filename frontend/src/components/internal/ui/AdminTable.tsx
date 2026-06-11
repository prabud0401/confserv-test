import React, { useCallback, useMemo, useState } from 'react';

import {

  DndContext,

  PointerSensor,

  closestCenter,

  useSensor,

  useSensors,

  type DragEndEvent,

} from '@dnd-kit/core';

import {

  SortableContext,

  horizontalListSortingStrategy,

  useSortable,

} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';

import { GripVertical } from 'lucide-react';

import { Icon } from '@/components/ui/Icon';

import { ColumnHeaderFilter } from './ColumnHeaderFilter';

import {

  applyColumnFilters,

  buildColumnUniqueValues,

  getDefaultFilterText,

  isColumnFilterActive,

  reorderColumnKeys,

  type ColumnFiltersState,

} from './columnTableUtils';



const thCls =

  'admin-table-cell px-[12px] py-[8px] text-left text-[10px] font-semibold uppercase tracking-wider select-none';

const tdCls = 'admin-table-cell px-[12px] py-[6px] text-left text-[11px] align-top';



export type ColumnRenderContext = {

  rowIndex: number;

  page: number;

  perPage: number;

};



export type Column<T> = {

  key: string;

  label: string;

  render?: (row: T, ctx?: ColumnRenderContext) => React.ReactNode;

  className?: string;

  headerClassName?: string;

  width?: number | string;

  sortable?: boolean;

  sortValue?: (row: T) => string | number | null;

  /** When false, no Excel-style filter on this column. Default true when table filters enabled. */

  filterable?: boolean;

  /** When false, column cannot be drag-reordered. */

  reorderable?: boolean;

  /** Cell and header text alignment. */
  align?: 'left' | 'right' | 'center';

};



type SortDir = 'asc' | 'desc';



type Props<T> = {

  columns: Column<T>[];

  rows: T[];

  rowKey: (row: T) => string | number;

  onRowClick?: (row: T) => void;

  emptyMessage?: string;

  loading?: boolean;

  minWidth?: number;

  pageSize?: number;

  pageSizeOptions?: number[];

  renderExpandedRow?: (row: T) => React.ReactNode | null;

  toolbarLeft?: React.ReactNode;

  toolbarRight?: React.ReactNode;

  /** Drag column headers to reorder (Excel-style). */

  enableColumnReorder?: boolean;

  onColumnOrderChange?: (orderedKeys: string[]) => void;

  /** Keys pinned to the end (e.g. Action); not draggable. */

  pinnedColumnKeys?: string[];

  /** Per-column value filters in header. */

  enableColumnFilters?: boolean;

  getFilterText?: (row: T, col: Column<T>) => string;

};



function defaultSortValue<T>(row: T, key: string): string | number | null {

  const v = (row as Record<string, unknown>)[key];

  if (v == null) return null;

  if (typeof v === 'number') return v;

  return String(v);

}



const PAGE_OPTIONS = [25, 50, 100, 200];



const pBtn: React.CSSProperties = {

  padding: '2px 8px',

  fontSize: 10,

  borderRadius: 3,

  border: '1px solid var(--admin-border)',

  background: 'var(--admin-bg)',

  color: 'var(--admin-text)',

  cursor: 'pointer',

};



type SortableThProps<T> = {

  col: Column<T>;

  sortCol: string | null;

  sortDir: SortDir;

  onSort: (col: Column<T>) => void;

  enableColumnFilters: boolean;

  filterValues: string[];

  filterSelected: Set<string> | null;

  onFilterChange: (selected: Set<string> | null) => void;

  enableColumnReorder: boolean;

};



function SortableTh<T>({

  col,

  sortCol,

  sortDir,

  onSort,

  enableColumnFilters,

  filterValues,

  filterSelected,

  onFilterChange,

  enableColumnReorder,

}: SortableThProps<T>) {

  const canFilter = enableColumnFilters && col.filterable !== false;

  const canDrag = enableColumnReorder && col.reorderable !== false;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({

    id: col.key,

    disabled: !canDrag,

  });



  const style: React.CSSProperties = {

    color: 'var(--admin-muted)',

    width: col.width,

    transform: isDragging ? CSS.Translate.toString(transform) : undefined,

    transition: isDragging ? transition : undefined,

    opacity: isDragging ? 0.85 : 1,

    zIndex: isDragging ? 2 : undefined,

    background: 'var(--admin-surface)',

  };



  const sortIcon = () => {

    if (!col.sortable) return null;

    if (sortCol !== col.key) return <Icon.ChevronDown s={9} c="var(--admin-border)" />;

    return sortDir === 'asc' ? (

      <Icon.ChevronDown s={9} c="var(--admin-text)" style={{ transform: 'rotate(180deg)' }} />

    ) : (

      <Icon.ChevronDown s={9} c="var(--admin-text)" />

    );

  };



  return (

    <th

      ref={setNodeRef}

      className={`${thCls} ${col.headerClassName ?? ''}`}

      style={style}

    >

      <span className="inline-flex items-center gap-1 max-w-full">

        {canDrag && (

          <button

            type="button"

            aria-label={`Drag ${col.label}`}

            {...attributes}

            {...listeners}

            onClick={(e) => e.stopPropagation()}

            style={{

              display: 'inline-flex',

              padding: 0,

              border: 'none',

              background: 'none',

              cursor: 'grab',

              color: 'var(--admin-dim)',

              flexShrink: 0,

            }}

          >

            <GripVertical size={11} />

          </button>

        )}

        <button

          type="button"

          onClick={() => onSort(col)}

          disabled={!col.sortable}

          style={{

            display: 'inline-flex',

            alignItems: 'center',

            gap: 2,

            padding: 0,

            border: 'none',

            background: 'none',

            font: 'inherit',

            color: 'inherit',

            letterSpacing: 'inherit',

            textTransform: 'inherit',

            cursor: col.sortable ? 'pointer' : 'default',

          }}

        >

          {col.label}

          {sortIcon()}

        </button>

        {canFilter && (

          <ColumnHeaderFilter

            label={col.label}

            values={filterValues}

            selected={filterSelected}

            onChange={onFilterChange}

          />

        )}

      </span>

    </th>

  );

}



function StaticTh<T>({

  col,

  sortCol,

  sortDir,

  onSort,

  enableColumnFilters,

  filterValues,

  filterSelected,

  onFilterChange,

}: Omit<SortableThProps<T>, 'enableColumnReorder'>) {

  const canFilter = enableColumnFilters && col.filterable !== false;



  const sortIcon = () => {

    if (!col.sortable) return null;

    if (sortCol !== col.key) return <Icon.ChevronDown s={9} c="var(--admin-border)" />;

    return sortDir === 'asc' ? (

      <Icon.ChevronDown s={9} c="var(--admin-text)" style={{ transform: 'rotate(180deg)' }} />

    ) : (

      <Icon.ChevronDown s={9} c="var(--admin-text)" />

    );

  };



  return (

    <th

      className={`${thCls} ${col.headerClassName ?? ''} ${col.sortable ? 'cursor-pointer hover:opacity-80' : ''}`}

      style={{ color: 'var(--admin-muted)', width: col.width, background: 'var(--admin-surface)' }}

      onClick={() => onSort(col)}

    >

      <span className="inline-flex items-center gap-1">

        {col.label}

        {sortIcon()}

        {canFilter && (

          <span onClick={(e) => e.stopPropagation()}>

            <ColumnHeaderFilter

              label={col.label}

              values={filterValues}

              selected={filterSelected}

              onChange={onFilterChange}

            />

          </span>

        )}

      </span>

    </th>

  );

}



export function AdminTable<T>({

  columns,

  rows,

  rowKey,

  onRowClick,

  emptyMessage = 'No data.',

  loading,

  minWidth = 800,

  pageSize: defaultPageSize = 50,

  pageSizeOptions = PAGE_OPTIONS,

  renderExpandedRow,

  toolbarLeft,

  toolbarRight,

  enableColumnReorder = false,

  onColumnOrderChange,

  pinnedColumnKeys = [],

  enableColumnFilters = false,

  getFilterText,

}: Props<T>) {

  const [sortCol, setSortCol] = useState<string | null>(null);

  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const [page, setPage] = useState(0);

  const [perPage, setPerPage] = useState(defaultPageSize);

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>({});



  const pinnedSet = useMemo(() => new Set(pinnedColumnKeys), [pinnedColumnKeys]);

  const resolveFilterText = getFilterText ?? getDefaultFilterText;



  const fixedStartColumns = useMemo(

    () => columns.filter((c) => !pinnedSet.has(c.key) && c.reorderable === false),

    [columns, pinnedSet],

  );

  const fixedStartSet = useMemo(

    () => new Set(fixedStartColumns.map((c) => c.key)),

    [fixedStartColumns],

  );

  const reorderableColumns = useMemo(

    () => columns.filter((c) => !pinnedSet.has(c.key) && c.reorderable !== false),

    [columns, pinnedSet],

  );

  const pinnedColumns = useMemo(

    () => columns.filter((c) => pinnedSet.has(c.key)),

    [columns, pinnedSet],

  );



  const uniqueByColumn = useMemo(() => {

    const m = new Map<string, string[]>();

    if (!enableColumnFilters) return m;

    for (const col of columns) {

      if (col.filterable === false) continue;

      m.set(col.key, buildColumnUniqueValues(rows, col, resolveFilterText));

    }

    return m;

  }, [columns, rows, enableColumnFilters, resolveFilterText]);



  const filteredRows = useMemo(() => {

    if (!enableColumnFilters) return rows;

    return applyColumnFilters(rows, columns, columnFilters, resolveFilterText);

  }, [rows, columns, columnFilters, enableColumnFilters, resolveFilterText]);



  const activeFilterCount = useMemo(

    () => columns.filter((c) => isColumnFilterActive(columnFilters, c.key)).length,

    [columns, columnFilters],

  );



  const toggleSort = (col: Column<T>) => {

    if (!col.sortable) return;

    if (sortCol === col.key) {

      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));

    } else {

      setSortCol(col.key);

      setSortDir('asc');

    }

    setPage(0);

  };



  const sorted = useMemo(() => {

    if (!sortCol) return filteredRows;

    const col = columns.find((c) => c.key === sortCol);

    if (!col) return filteredRows;

    const getValue = col.sortValue ?? ((r: T) => defaultSortValue(r, col.key));

    return [...filteredRows].sort((a, b) => {

      const va = getValue(a);

      const vb = getValue(b);

      if (va == null && vb == null) return 0;

      if (va == null) return 1;

      if (vb == null) return -1;

      const cmp =

        typeof va === 'number' && typeof vb === 'number'

          ? va - vb

          : String(va).localeCompare(String(vb));

      return sortDir === 'asc' ? cmp : -cmp;

    });

  }, [filteredRows, sortCol, sortDir, columns]);



  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));

  const safePage = Math.min(page, totalPages - 1);

  const pageRows = sorted.slice(safePage * perPage, safePage * perPage + perPage);



  const sensors = useSensors(

    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),

  );



  const onDragEnd = useCallback(

    (event: DragEndEvent) => {

      const { active, over } = event;

      if (!over || active.id === over.id || !onColumnOrderChange) return;

      const keys = columns.map((c) => c.key);

      const next = reorderColumnKeys(

        keys,

        String(active.id),

        String(over.id),

        pinnedSet,

        fixedStartSet,

      );

      onColumnOrderChange(next);

    },

    [columns, onColumnOrderChange, pinnedSet, fixedStartSet],

  );



  const setFilterForColumn = (key: string, selected: Set<string> | null) => {

    setColumnFilters((prev) => {

      const next = { ...prev };

      if (selected == null) delete next[key];

      else next[key] = selected;

      return next;

    });

    setPage(0);

  };



  const clearAllColumnFilters = () => {

    setColumnFilters({});

    setPage(0);

  };



  const renderHeaderCells = () => {

    const common = (col: Column<T>) => ({

      col,

      sortCol,

      sortDir,

      onSort: toggleSort,

      enableColumnFilters,

      filterValues: uniqueByColumn.get(col.key) ?? [],

      filterSelected: columnFilters[col.key] ?? null,

      onFilterChange: (sel: Set<string> | null) => setFilterForColumn(col.key, sel),

    });



    if (enableColumnReorder && onColumnOrderChange) {

      return (

        <>

          {fixedStartColumns.map((col) => (

            <StaticTh key={col.key} {...common(col)} />

          ))}

          {reorderableColumns.map((col) => (

            <SortableTh

              key={col.key}

              {...common(col)}

              enableColumnReorder

            />

          ))}

          {pinnedColumns.map((col) => (

            <StaticTh key={col.key} {...common(col)} />

          ))}

        </>

      );

    }



    return columns.map((col) => <StaticTh key={col.key} {...common(col)} />);

  };



  return (

    <div

      style={{

        display: 'flex',

        flexDirection: 'column',

        height: '100%',

        background: 'var(--admin-surface)',

        borderTop: '1px solid var(--admin-border)',

      }}

    >

      {(toolbarLeft || toolbarRight) && (

        <div

          style={{

            display: 'flex',

            alignItems: 'center',

            gap: 8,

            padding: '6px 12px',

            borderBottom: '1px solid var(--admin-border)',

            flexShrink: 0,

            minHeight: 36,

          }}

        >

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>

            {toolbarLeft}

            {enableColumnFilters && activeFilterCount > 0 && (

              <button

                type="button"

                onClick={clearAllColumnFilters}

                style={{

                  font: '500 10px/1 var(--font-sans)',

                  padding: '4px 8px',

                  borderRadius: 4,

                  border: '1px solid var(--admin-border)',

                  background: 'var(--admin-bg)',

                  color: 'var(--accent-blue)',

                  cursor: 'pointer',

                }}

              >

                Clear column filters ({activeFilterCount})

              </button>

            )}

          </div>

          {toolbarRight && (

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>

              {toolbarRight}

            </div>

          )}

        </div>

      )}



      {loading ? (

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

          <span className="text-sm" style={{ color: 'var(--admin-muted)' }}>Loading…</span>

        </div>

      ) : (

        <>

          <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>

            {(() => {

              const table = (

            <table

              className="admin-data-table w-full border-collapse"

              style={{ minWidth }}

            >

              <colgroup>

                {columns.map((col) => (

                  <col

                    key={col.key}

                    style={{

                      width: col.width,

                      minWidth: col.width ?? 96,

                    }}

                  />

                ))}

              </colgroup>

              <thead>

                <tr

                  style={{

                    borderBottom: '1px solid var(--admin-border)',

                    position: 'sticky',

                    top: 0,

                    background: 'var(--admin-surface)',

                    zIndex: 1,

                  }}

                >

                  {enableColumnReorder && onColumnOrderChange ? (

                    <SortableContext

                      items={reorderableColumns.map((c) => c.key)}

                      strategy={horizontalListSortingStrategy}

                    >

                      {renderHeaderCells()}

                    </SortableContext>

                  ) : (

                    renderHeaderCells()

                  )}

                </tr>

              </thead>

              <tbody>

                {pageRows.map((row, rowIndex) => (

                  <React.Fragment key={rowKey(row)}>

                    <tr

                      onClick={onRowClick ? () => onRowClick(row) : undefined}

                      className={onRowClick ? 'cursor-pointer' : ''}

                      style={{ borderBottom: '1px solid var(--admin-border)', color: 'var(--admin-text)' }}

                      onMouseEnter={(e) => {

                        if (onRowClick) e.currentTarget.style.background = 'rgba(0,0,0,0.02)';

                      }}

                      onMouseLeave={(e) => {

                        if (onRowClick) e.currentTarget.style.background = '';

                      }}

                    >

                      {columns.map((col) => {

                        const ctx: ColumnRenderContext = {

                          rowIndex,

                          page: safePage,

                          perPage,

                        };

                        return (

                          <td key={col.key} className={`${tdCls} ${col.className ?? ''}`}>

                            {col.render

                              ? col.render(row, ctx)

                              : String((row as Record<string, unknown>)[col.key] ?? '—')}

                          </td>

                        );

                      })}

                    </tr>

                    {renderExpandedRow?.(row)}

                  </React.Fragment>

                ))}

              </tbody>

            </table>

              );

              if (enableColumnReorder && onColumnOrderChange) {

                return (

                  <DndContext

                    sensors={sensors}

                    collisionDetection={closestCenter}

                    onDragEnd={onDragEnd}

                  >

                    {table}

                  </DndContext>

                );

              }

              return table;

            })()}

            {sorted.length === 0 && (

              <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--admin-dim)' }}>

                <span className="text-[12px]">{emptyMessage}</span>

              </div>

            )}

          </div>



          <div

            style={{

              display: 'flex',

              alignItems: 'center',

              justifyContent: 'space-between',

              padding: '0 12px',

              height: 32,

              borderTop: '1px solid var(--admin-border)',

              flexShrink: 0,

              flexWrap: 'wrap',

              gap: 4,

            }}

          >

            <span className="text-[10px]" style={{ color: 'var(--admin-muted)' }}>

              {sorted.length} row{sorted.length !== 1 ? 's' : ''}

              {enableColumnFilters && activeFilterCount > 0 ? ' (filtered)' : ''}

            </span>

            <div className="flex items-center gap-2">

              <select

                value={perPage}

                onChange={(e) => {

                  setPerPage(Number(e.target.value));

                  setPage(0);

                }}

                style={{

                  fontSize: 10,

                  padding: '1px 3px',

                  borderRadius: 3,

                  border: '1px solid var(--admin-border)',

                  background: 'var(--admin-bg)',

                  color: 'var(--admin-text)',

                }}

              >

                {pageSizeOptions.map((n) => (

                  <option key={n} value={n}>

                    {n}/pg

                  </option>

                ))}

              </select>

              <button

                type="button"

                disabled={safePage <= 0}

                onClick={() => setPage((p) => Math.max(0, p - 1))}

                style={{ ...pBtn, opacity: safePage <= 0 ? 0.3 : 1 }}

              >

                ‹

              </button>

              <span

                className="text-[10px]"

                style={{ color: 'var(--admin-text)', minWidth: 44, textAlign: 'center' }}

              >

                {safePage + 1}/{totalPages}

              </span>

              <button

                type="button"

                disabled={safePage >= totalPages - 1}

                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}

                style={{ ...pBtn, opacity: safePage >= totalPages - 1 ? 0.3 : 1 }}

              >

                ›

              </button>

            </div>

          </div>

        </>

      )}

    </div>

  );

}


