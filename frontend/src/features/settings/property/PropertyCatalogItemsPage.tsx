import React, { useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AdminTable } from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import {
  useListPropertyItemsForPropertyQuery,
} from '@/services/bookingEventsApi';
import type { PropertyItemRow } from '@/types/bookingMirror';
import {
  countDisabledCatalogItems,
  isCatalogNoteItem,
  isPropertyItemVisibleInPortal,
} from '@/lib/propertyCatalogVisibility';
import { setPropertyCatalogItemDisabled } from '@/lib/propertyCatalogOverrides';
import { usePropertySettingsToolbar } from '@/contexts/PropertySettingsToolbarContext';
import type { PropertySettingsOutletContext } from './propertySettingsContext';
import { useMultiPropertyEndpointQuery } from './useMultiPropertyEndpointQuery';
import { propertySettingsCardStyle } from './propertySettingsStyles';

const PropertyCatalogItemsPage: React.FC = () => {
  const { scope } = useOutletContext<PropertySettingsOutletContext>();
  const { search, setStatsLabel } = usePropertySettingsToolbar();
  const singleId = scope.isSingleProperty && scope.singleProperty ? scope.singleProperty.id : 0;
  const useSingle = scope.isSingleProperty && singleId > 0;

  const { data: itemsSingle = [], isLoading: singleLoading } = useListPropertyItemsForPropertyQuery(
    singleId,
    { skip: !useSingle },
  );
  const { rows: itemsMulti, isLoading: multiLoading } = useMultiPropertyEndpointQuery<PropertyItemRow>(
    'listPropertyItemsForProperty',
    useSingle ? [] : scope.propertyIds,
  );

  const items = useSingle ? itemsSingle : itemsMulti;
  const isLoading = useSingle ? singleLoading : multiLoading;
  const showPropertyColumn = !scope.isSingleProperty;

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => !isCatalogNoteItem(item))
      .filter((item) => {
        if (!q) return true;
        const propertyName = scope.propertyNameById.get(item.mirror_property_id) ?? '';
        return [item.item_name, item.beo_section, item.item_type, item.item_category_name, propertyName]
          .some((v) => (v ?? '').toLowerCase().includes(q));
      });
  }, [items, search, scope.propertyNameById]);

  const { visibleCount, disabledCount } = useMemo(() => {
    let visible = 0;
    let disabled = 0;
    for (const item of items) {
      if (isCatalogNoteItem(item)) continue;
      if (isPropertyItemVisibleInPortal(item.mirror_property_id, item)) visible += 1;
      if (countDisabledCatalogItems(item.mirror_property_id, [item]) > 0) disabled += 1;
    }
    return { visibleCount: visible, disabledCount: disabled };
  }, [items]);

  useEffect(() => {
    const suffix = scope.properties.length > 1 ? ` · ${scope.properties.length} properties` : '';
    setStatsLabel(`${visibleCount} visible · ${disabledCount} hidden${suffix}`);
  }, [visibleCount, disabledCount, scope.properties.length, setStatsLabel]);

  const columns: Column<PropertyItemRow>[] = useMemo(
    () => [
      {
        key: 'show_in_picker',
        label: 'Show',
        width: 72,
        render: (r) => {
          const delphiInactive = r.is_active === false;
          const checked = isPropertyItemVisibleInPortal(r.mirror_property_id, r);
          return (
            <input
              type="checkbox"
              checked={checked}
              disabled={delphiInactive}
              title={delphiInactive ? 'Inactive in Delphi — cannot enable here' : 'Show in Add line item picker'}
              onChange={(e) => setPropertyCatalogItemDisabled(r.mirror_property_id, r.id, !e.target.checked)}
            />
          );
        },
      },
      ...(showPropertyColumn
        ? [
            {
              key: 'property_name',
              label: 'Property',
              sortable: true,
              sortValue: (r: PropertyItemRow) => scope.propertyNameById.get(r.mirror_property_id) ?? '',
              render: (r: PropertyItemRow) => (
                <span style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
                  {scope.propertyNameById.get(r.mirror_property_id) ?? '—'}
                </span>
              ),
            } as Column<PropertyItemRow>,
          ]
        : []),
      {
        key: 'item_name',
        label: 'Item',
        sortable: true,
        render: (r) => <span style={{ fontWeight: 500 }}>{r.item_name ?? '—'}</span>,
      },
      { key: 'beo_section', label: 'Catalog section', sortable: true },
      { key: 'item_type', label: 'Type', sortable: true },
      { key: 'item_category_name', label: 'Category', sortable: true },
      {
        key: 'unit_price',
        label: 'Price',
        sortable: true,
        sortValue: (r) => r.unit_price ?? 0,
        render: (r) => (r.unit_price != null ? r.unit_price.toFixed(2) : '—'),
      },
      {
        key: 'is_active',
        label: 'Delphi',
        sortable: true,
        sortValue: (r) => (r.is_active === true ? 2 : r.is_active === false ? 1 : 0),
        render: (r) => (r.is_active === false ? 'Inactive' : r.is_active ? 'Active' : '—'),
      },
    ],
    [showPropertyColumn, scope.propertyNameById],
  );

  return (
    <div style={propertySettingsCardStyle}>
      <AdminTable
        columns={columns}
        rows={rows}
        rowKey={(r) => `${r.mirror_property_id}-${r.id}`}
        loading={isLoading}
        emptyMessage="No catalog items. Pull templates from Delphi sync first."
      />
    </div>
  );
};

export default PropertyCatalogItemsPage;
