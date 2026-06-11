import React, { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatUSDateTime } from '@/lib/dateFormat';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { staffSettingsPath } from '@/lib/staffContext';
import {
  useGetConfservPropertyQuery,
  useListDocumentTemplatesForPropertyQuery,
  useListPropertyItemsForPropertyQuery,
  useListDocumentSectionsForPropertyQuery,
  useListSectionRevClassesForPropertyQuery,
  usePullTemplatesForPropertyMutation,
} from '@/services/bookingEventsApi';
import type { DocumentSectionRow, DocumentTemplateRow, PropertyItemRow, SectionRevClassRow } from '@/types/bookingMirror';
import { Breadcrumb, IconButton } from '@/components/internal/ui';
import { InfoGrid } from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import { AdminTable } from '@/components/internal/ui';
import { Icon } from '@/components/ui/Icon';

const tmplColumns: Column<DocumentTemplateRow>[] = [
  { key: 'id', label: 'ID', sortable: true, width: 48 },
  { key: 'salesforce_id', label: 'Template SF ID', className: 'font-mono text-[10px]' },
  {
    key: 'template_name',
    label: 'Name',
    sortable: true,
    render: (r) => <span className="font-medium">{r.template_name ?? '—'}</span>,
  },
  { key: 'template_type', label: 'Type', sortable: true },
  {
    key: 'is_active',
    label: 'Active',
    sortable: true,
    sortValue: (r) => (r.is_active === true ? 2 : r.is_active === false ? 1 : 0),
    render: (r) => (
      <span style={{ color: r.is_active ? 'var(--accent-green)' : 'var(--admin-dim)' }}>
        {r.is_active == null ? '—' : r.is_active ? 'Yes' : 'No'}
      </span>
    ),
  },
  { key: 'file_extension', label: 'Ext' },
  {
    key: 'file_size_bytes',
    label: 'Size',
    sortable: true,
    sortValue: (r) => r.file_size_bytes ?? 0,
    render: (r) =>
      r.file_size_bytes != null ? `${Math.round(r.file_size_bytes / 1024)} KB` : '—',
  },
  {
    key: 'salesforce_modified_at',
    label: 'SF modified',
    sortable: true,
    className: 'font-mono text-[10px]',
  },
  {
    key: 'adls_file_path',
    label: 'ADLS path',
    className: 'font-mono text-[10px] max-w-[360px] truncate',
  },
  { key: 'synced_at', label: 'Synced', sortable: true, className: 'font-mono text-[10px]', render: (r) => formatUSDateTime(r.synced_at) },
];

const itemColumns: Column<PropertyItemRow>[] = [
  { key: 'id', label: 'ID', sortable: true, width: 52 },
  { key: 'salesforce_id', label: 'SF ID', sortable: true, className: 'font-mono text-[10px]' },
  {
    key: 'beo_section',
    label: 'Section',
    sortable: true,
    render: (r) => (
      <span className="text-[10px] font-semibold rounded px-1.5 py-0.5" style={{ border: '1px solid var(--admin-border)', background: 'var(--admin-bg)' }}>
        {r.beo_section ?? '—'}
      </span>
    ),
  },
  {
    key: 'item_name',
    label: 'Item',
    sortable: true,
    render: (r) => <span className="font-medium">{r.item_name ?? '—'}</span>,
    className: 'max-w-[220px]',
  },
  { key: 'item_type', label: 'Type', sortable: true, className: 'max-w-[120px] truncate' },
  { key: 'item_category_name', label: 'Category', sortable: true, className: 'max-w-[120px] truncate' },
  {
    key: 'unit_price',
    label: 'Price',
    sortValue: (r) => r.unit_price ?? 0,
    render: (r) => (r.unit_price != null ? r.unit_price.toFixed(2) : '—'),
  },
  {
    key: 'is_active',
    label: 'Active',
    sortable: true,
    sortValue: (r) => (r.is_active === true ? 2 : r.is_active === false ? 1 : 0),
    render: (r) => (
      <span style={{ color: r.is_active ? 'var(--accent-green)' : 'var(--admin-dim)' }}>
        {r.is_active == null ? '—' : r.is_active ? 'Yes' : 'No'}
      </span>
    ),
  },
  { key: 'synced_at', label: 'Synced', sortable: true, className: 'font-mono text-[10px]', render: (r) => formatUSDateTime(r.synced_at) },
];

const sectionColumns: Column<DocumentSectionRow>[] = [
  { key: 'id', label: 'ID', sortable: true, width: 48 },
  { key: 'salesforce_id', label: 'SF ID', className: 'font-mono text-[10px]' },
  {
    key: 'section_name',
    label: 'Section',
    sortable: true,
    render: (r) => <span className="font-medium">{r.section_name ?? '—'}</span>,
  },
  {
    key: 'template_name',
    label: 'Template',
    sortable: true,
    render: (r) => r.template_name ?? <span style={{ color: 'var(--admin-dim)' }}>{r.document_template_salesforce_id ?? '—'}</span>,
  },
  {
    key: 'is_guestroom_section',
    label: 'Guestroom',
    sortable: true,
    render: (r) => (r.is_guestroom_section == null ? '—' : r.is_guestroom_section ? 'Yes' : 'No'),
  },
  {
    key: 'is_packages_section',
    label: 'Packages',
    sortable: true,
    render: (r) => (r.is_packages_section == null ? '—' : r.is_packages_section ? 'Yes' : 'No'),
  },
  { key: 'synced_at', label: 'Synced', sortable: true, className: 'font-mono text-[10px]', render: (r) => formatUSDateTime(r.synced_at) },
];

const revClassColumns: Column<SectionRevClassRow>[] = [
  { key: 'id', label: 'ID', sortable: true, width: 48 },
  {
    key: 'section_name',
    label: 'Section',
    sortable: true,
    render: (r) => (
      <span className="text-[10px] font-semibold rounded px-1.5 py-0.5" style={{ border: '1px solid var(--admin-border)', background: 'var(--admin-bg)' }}>
        {r.section_name ?? '—'}
      </span>
    ),
  },
  {
    key: 'revenue_classification_name',
    label: 'Revenue Classification',
    sortable: true,
    render: (r) => <span className="font-medium">{r.revenue_classification_name ?? '—'}</span>,
  },
  { key: 'synced_at', label: 'Synced', sortable: true, className: 'font-mono text-[10px]', render: (r) => formatUSDateTime(r.synced_at) },
];

const PropertyDetailView: React.FC = () => {
  const { propertyId } = useParams<{ propertyId: string }>();
  const { basePath } = useStaffPrefix();
  const id = Number(propertyId);
  const [donePull, setDonePull] = useState(false);

  const { data: prop, isFetching: loadingProp, isError: errProp, refetch: refetchProp } =
    useGetConfservPropertyQuery(id, {
      skip: !id || Number.isNaN(id),
    });
  const {
    data: templates = [],
    isFetching: loadingTpl,
    refetch: refetchTpl,
  } = useListDocumentTemplatesForPropertyQuery(id, {
    skip: !id || Number.isNaN(id),
  });
  const {
    data: propertyItems = [],
    isFetching: loadingItems,
    refetch: refetchItems,
  } = useListPropertyItemsForPropertyQuery(id, {
    skip: !id || Number.isNaN(id),
  });
  const {
    data: sections = [],
    isFetching: loadingSections,
    refetch: refetchSections,
  } = useListDocumentSectionsForPropertyQuery(id, {
    skip: !id || Number.isNaN(id),
  });
  const {
    data: revClasses = [],
    isFetching: loadingRevClasses,
    refetch: refetchRevClasses,
  } = useListSectionRevClassesForPropertyQuery(id, {
    skip: !id || Number.isNaN(id),
  });
  const [pullTemplates, pullState] = usePullTemplatesForPropertyMutation();

  const onPull = useCallback(async () => {
    if (!id || Number.isNaN(id)) return;
    try {
      const r = await pullTemplates(id).unwrap();
      setDonePull(true);
      window.setTimeout(() => setDonePull(false), 2500);
      void refetchProp();
      void refetchTpl();
      void refetchItems();
      void refetchSections();
      void refetchRevClasses();
      const tmplLine = `Templates: queried ${r.templates_queried}, uploaded ${r.files_uploaded}, DB rows ${r.rows_upserted}`;
      const propLine =
        r.property_refreshed != null
          ? `Property:${r.property_refreshed ? ' refreshed from Delphi ✓' : ' SF row missing'}`
          : '';
      const itemLine =
        r.items_queried != null
          ? `Items catalog: queried ${r.items_queried}, upserted ${r.item_rows_upserted ?? 0}`
          : '';
      const sectionLine =
        r.sections_queried != null
          ? `Sections: ${r.section_rows_upserted ?? 0} upserted, Rev-class mappings: ${r.rev_class_rows_upserted ?? 0} upserted`
          : '';
      let msg = [propLine && propLine.trim(), tmplLine, itemLine && itemLine.trim(), sectionLine && sectionLine.trim()]
        .filter(Boolean)
        .join('\n');
      if (r.warnings?.length) msg += `\n\nTemplate warnings (${r.warnings.length}):\n${r.warnings.slice(0, 6).join('\n')}`;
      window.alert(msg);
    } catch (e: unknown) {
      let msg = 'Pull failed';
      if (e && typeof e === 'object' && 'data' in e) {
        const d = (e as { data: unknown }).data;
        if (typeof d === 'string') msg = d;
        else if (d && typeof d === 'object' && 'detail' in d) msg = String((d as { detail: unknown }).detail);
        else msg = JSON.stringify(d);
      } else if (e instanceof Error) msg = e.message;
      window.alert(msg);
    }
  }, [id, pullTemplates, refetchTpl, refetchProp, refetchItems, refetchSections, refetchRevClasses]);

  if (!id || Number.isNaN(id)) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-dim)' }}>
        Invalid property ID.{' '}
        <Link className="underline" style={{ color: 'var(--accent-blue)' }} to={staffSettingsPath(basePath, 'properties')}>
          Back
        </Link>
      </div>
    );
  }

  if (loadingProp) {
    return <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-muted)' }}>Loading…</div>;
  }

  if (errProp || !prop) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-dim)' }}>
        Property not found.{' '}
        <Link className="underline" style={{ color: 'var(--accent-blue)' }} to={staffSettingsPath(basePath, 'properties')}>
          Back
        </Link>
      </div>
    );
  }

  const infoItems = [
    { label: 'ID', value: prop.id.toString() },
    { label: 'SF Location ID', value: prop.salesforce_id },
    { label: 'Name', value: prop.property_name },
    { label: 'Active', value: prop.is_active ? 'Yes' : 'No' },
    { label: 'City', value: prop.city },
    { label: 'Region', value: prop.region },
    { label: 'Phone', value: prop.phone },
    { label: 'Brand', value: prop.brand_name },
    { label: 'Code', value: prop.property_code },
    { label: 'Updated', value: formatUSDateTime(prop.updated_at) },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          borderBottom: '1px solid var(--admin-border)',
          background: 'var(--admin-surface)',
          flexShrink: 0,
          flexWrap: 'wrap',
        }}
      >
        <Breadcrumb
          items={[
            { label: 'Properties', to: staffSettingsPath(basePath, 'properties') },
            { label: prop.property_name },
          ]}
        />
        <div style={{ flex: 1 }} />
        <IconButton
          label={donePull ? 'Pulled ✓' : pullState.isLoading ? 'Pulling…' : 'Pull from Delphi'}
          title="Refresh property fields, document templates (ADLS), and Item catalog from Salesforce"
          variant={donePull ? 'default' : 'primary'}
          disabled={pullState.isLoading}
          onClick={() => void onPull()}
        >
          {donePull ? <Icon.Check s={14} c="var(--accent-green)" /> : <Icon.Refresh s={14} c="currentColor" />}
        </IconButton>
      </div>

      <div className="flex-1 overflow-auto p-3 space-y-6">
        <section>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--admin-muted)' }}>
            Property
          </h3>
          <InfoGrid items={infoItems} collapsed={false} />
        </section>

        <section style={{ flex: 1, minHeight: 180 }}>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--admin-muted)' }}>
            Delphi document templates
          </h3>
          {loadingTpl && !templates.length ? (
            <p className="text-[11px]" style={{ color: 'var(--admin-muted)' }}>Loading templates…</p>
          ) : (
            <AdminTable<DocumentTemplateRow>
              columns={tmplColumns}
              rows={templates}
              rowKey={(r) => r.id}
              emptyMessage="No templates mirrored yet — run Pull from Delphi."
              minWidth={1200}
            />
          )}
        </section>

        <section style={{ flex: 1, minHeight: 220 }}>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--admin-muted)' }}>
            Property item catalog (nihrm__Item__c)
          </h3>
          {loadingItems && !propertyItems.length ? (
            <p className="text-[11px]" style={{ color: 'var(--admin-muted)' }}>Loading items…</p>
          ) : (
            <AdminTable<PropertyItemRow>
              columns={itemColumns}
              rows={propertyItems}
              rowKey={(r) => r.id}
              emptyMessage="No catalog items mirrored yet — run Pull from Delphi."
              minWidth={1100}
            />
          )}
        </section>

        <section style={{ flex: 1, minHeight: 160 }}>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--admin-muted)' }}>
            BEO document sections (nihrm__DocumentSection__c)
          </h3>
          {loadingSections && !sections.length ? (
            <p className="text-[11px]" style={{ color: 'var(--admin-muted)' }}>Loading sections…</p>
          ) : (
            <AdminTable<DocumentSectionRow>
              columns={sectionColumns}
              rows={sections}
              rowKey={(r) => r.id}
              emptyMessage="No document sections mirrored yet — run Pull from Delphi."
              minWidth={800}
            />
          )}
        </section>

        <section style={{ flex: 1, minHeight: 160 }}>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--admin-muted)' }}>
            Section → Revenue classification mappings (nihrm__DocumentSectionRevClass__c)
          </h3>
          {loadingRevClasses && !revClasses.length ? (
            <p className="text-[11px]" style={{ color: 'var(--admin-muted)' }}>Loading mappings…</p>
          ) : (
            <AdminTable<SectionRevClassRow>
              columns={revClassColumns}
              rows={revClasses}
              rowKey={(r) => r.id}
              emptyMessage="No section–revenue class mappings mirrored yet — run Pull from Delphi."
              minWidth={600}
            />
          )}
        </section>
      </div>
    </div>
  );
};

export default PropertyDetailView;
