import React, { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useListConfservPropertiesFullQuery,
  useSyncPropertyWorkbookFromDelphiMutation,
} from '@/services/bookingEventsApi';
import { formatUSDateTime } from '@/lib/dateFormat';
import ConfservDelphiFieldMapPanel from '@/features/internal/properties/ConfservDelphiFieldMapPanel';
import { Icon } from '@/components/ui/Icon';
import {
  AdminTable,
  IconButton,
} from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import type { ConfservPropertyRow } from '@/types/bookingMirror';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { staffSettingsPath } from '@/lib/staffContext';
import { filterByPropertySelection } from '@/lib/propertyScopeFilter';

type PropsTab = 'data' | 'mapping';

function buildColumns(basePath: string): Column<ConfservPropertyRow>[] {
  return [
  { key: 'id', label: 'ID', sortable: true, width: 50 },
  {
    key: '_detail',
    label: '',
    width: 52,
    render: (r) => (
      <Link
        to={staffSettingsPath(basePath, 'properties', String(r.id))}
        className="text-[10px] font-semibold"
        style={{ color: 'var(--accent-blue)' }}
      >
        Open
      </Link>
    ),
  },
  { key: 'salesforce_id', label: 'SF ID', sortable: true, className: 'font-mono text-[10px]' },
  { key: 'region_id', label: 'Region ID', sortable: true, width: 60 },
  {
    key: 'property_name',
    label: 'Name',
    sortable: true,
    render: (r) => <span className="font-medium">{r.property_name}</span>,
  },
  { key: 'property_address', label: 'Address (legacy)', className: 'max-w-[180px] truncate' },
  { key: 'property_contact', label: 'Contact' },
  { key: 'property_timezone', label: 'Timezone', sortable: true },
  {
    key: 'is_active',
    label: 'Active',
    sortable: true,
    render: (r) => (
      <span style={{ color: r.is_active ? 'var(--accent-green)' : 'var(--admin-dim)' }}>
        {r.is_active ? 'Yes' : 'No'}
      </span>
    ),
    sortValue: (r) => (r.is_active ? 1 : 0),
  },
  { key: 'abbreviation', label: 'Abbrev', sortable: true },
  { key: 'property_code', label: 'Code', sortable: true },
  { key: 'brand_name', label: 'Brand', sortable: true },
  { key: 'address_line_1', label: 'Addr 1', className: 'max-w-[180px] truncate' },
  { key: 'address_line_2', label: 'Addr 2', className: 'max-w-[140px] truncate' },
  { key: 'city', label: 'City', sortable: true },
  { key: 'postal_code', label: 'Postal', sortable: true },
  { key: 'country', label: 'Country', sortable: true },
  { key: 'region', label: 'Region', sortable: true },
  { key: 'phone', label: 'Phone' },
  { key: 'default_currency', label: 'Currency', sortable: true },
  { key: 'doc_merge_preview', label: 'Doc merge', className: 'max-w-[200px] truncate' },
  { key: 'created_at', label: 'Created', sortable: true, className: 'font-mono text-[10px]', render: (r) => formatUSDateTime(r.created_at) },
  { key: 'updated_at', label: 'Updated', sortable: true, className: 'font-mono text-[10px]', render: (r) => formatUSDateTime(r.updated_at) },
  ];
}

const tabStyle = (active: boolean): React.CSSProperties => ({
  padding: '2px 8px',
  fontSize: 10,
  fontWeight: 600,
  borderRadius: 3,
  border: active ? '1px solid var(--admin-border)' : '1px solid transparent',
  background: active ? 'var(--admin-surface)' : 'transparent',
  color: 'var(--admin-text)',
  cursor: 'pointer',
  opacity: active ? 1 : 0.7,
});

const PropertiesManager: React.FC = () => {
  const { basePath } = useStaffPrefix();
  const {
    selectedPropertyNames,
    allowedPropertyNames,
    isPropertyScoped,
  } = useAdminPropertyFilter();
  const columns = React.useMemo(() => buildColumns(basePath), [basePath]);
  const [tab, setTab] = useState<PropsTab>('data');
  const { data: rows = [], isLoading } = useListConfservPropertiesFullQuery();
  const filteredRows = React.useMemo(
    () =>
      filterByPropertySelection(
        rows,
        (r) => r.property_name,
        selectedPropertyNames,
        allowedPropertyNames,
        isPropertyScoped,
      ),
    [rows, selectedPropertyNames, allowedPropertyNames, isPropertyScoped],
  );
  const [syncWorkbook, syncState] = useSyncPropertyWorkbookFromDelphiMutation();

  const onPull = useCallback(async () => {
    try {
      const r = await syncWorkbook().unwrap();
      const warn =
        r.catalog_warnings?.length > 0
          ? `\n\nWarnings (${r.catalog_warnings.length}):\n${r.catalog_warnings.slice(0, 5).join('\n')}`
          : '';
      window.alert(
        `Sync complete — ${r.records_fetched} locations fetched, ${r.properties_upserted} properties upserted.\n` +
          `Full catalog pulled for ${r.properties_catalog_pulled ?? 0} properties ` +
          `(fields, document templates, item catalog, sections).${warn}`,
      );
    } catch (e: unknown) {
      let msg = 'Property sync failed';
      if (e && typeof e === 'object' && 'data' in e) {
        const d = (e as { data: unknown }).data;
        if (typeof d === 'string') msg = d;
        else if (d && typeof d === 'object' && 'detail' in d) msg = String((d as { detail: unknown }).detail);
        else msg = JSON.stringify(d);
      } else if (e instanceof Error) msg = e.message;
      window.alert(msg);
    }
  }, [syncWorkbook]);

  const toolbar = (
    <>
      <div
        className="inline-flex rounded p-0.5 gap-0.5"
        style={{ border: '1px solid var(--admin-border)', background: 'var(--admin-bg)' }}
      >
        <button type="button" style={tabStyle(tab === 'data')} onClick={() => setTab('data')}>Data</button>
        <button type="button" style={tabStyle(tab === 'mapping')} onClick={() => setTab('mapping')}>Delphi map</button>
      </div>
      {tab === 'data' && (
        <IconButton
          label="Sync from Delphi"
          title="Pull property workbook + full catalog (fields, templates, items, sections) for every property"
          onClick={() => void onPull()}
          disabled={syncState.isLoading}
          variant="primary"
        >
          <Icon.Refresh s={14} c="currentColor" />
        </IconButton>
      )}
    </>
  );

  if (tab === 'mapping') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 12px',
            borderBottom: '1px solid var(--admin-border)',
            flexShrink: 0,
            minHeight: 36,
            background: 'var(--admin-surface)',
          }}
        >
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{toolbar}</div>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <ConfservDelphiFieldMapPanel />
        </div>
      </div>
    );
  }

  return (
    <AdminTable
      columns={columns}
      rows={filteredRows}
      rowKey={(r) => r.id}
      loading={isLoading}
      emptyMessage="No properties match the selected filter. Clear PROPERTY selection or run Delphi pull."
      minWidth={1800}
      toolbarRight={toolbar}
    />
  );
};

export default PropertiesManager;
