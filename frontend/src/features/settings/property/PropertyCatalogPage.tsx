import React, { useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { usePropertySettingsToolbar } from '@/contexts/PropertySettingsToolbarContext';
import {
  isCatalogNoteItem,
  isPropertyItemVisibleInPortal,
} from '@/lib/propertyCatalogVisibility';
import type { PropertySettingsOutletContext } from './propertySettingsContext';
import { Link } from 'react-router-dom';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { staffPropertyPath } from './propertyNav';
import PropertyCatalogPropertyPanel from './PropertyCatalogPropertyPanel';
import PropertyCatalogPullButton from './PropertyCatalogPullButton';
import { useMultiPropertyEndpointQuery } from './useMultiPropertyEndpointQuery';
import {
  useListPropertyItemsForPropertyQuery,
  useGetPropertyCatalogMergesQuery,
} from '@/services/bookingEventsApi';
import type { PropertyItemRow } from '@/types/bookingMirror';
import { propertySettingsCardStyle } from './propertySettingsStyles';

const PropertyCatalogPage: React.FC = () => {
  const { basePath } = useStaffPrefix();
  const syncPath = staffPropertyPath(basePath, 'sync');
  const { scope } = useOutletContext<PropertySettingsOutletContext>();
  const { search, setStatsLabel } = usePropertySettingsToolbar();
  const canMerge = scope.isSingleProperty && Boolean(scope.singleProperty);
  const singleId = scope.singleProperty?.id ?? 0;

  const { data: itemsSingle = [] } = useListPropertyItemsForPropertyQuery(singleId, { skip: !canMerge });
  const { data: mergeState } = useGetPropertyCatalogMergesQuery(singleId, { skip: !canMerge });
  const { rows: itemsMulti, isLoading: itemsMultiLoading } = useMultiPropertyEndpointQuery<PropertyItemRow>(
    'listPropertyItemsForProperty',
    canMerge ? [] : scope.propertyIds,
  );

  const allItems = canMerge ? itemsSingle : itemsMulti;
  const itemsLoading = canMerge ? false : itemsMultiLoading;
  const mergeHiddenIds = useMemo(() => new Set(mergeState?.hidden_item_ids ?? []), [mergeState?.hidden_item_ids]);

  const stats = useMemo(() => {
    let visible = 0;
    let hidden = 0;
    let merged = mergeHiddenIds.size;
    for (const item of allItems) {
      if (isCatalogNoteItem(item)) continue;
      if (mergeHiddenIds.has(item.id)) continue;
      if (isPropertyItemVisibleInPortal(item.mirror_property_id, item, mergeHiddenIds)) visible += 1;
      else hidden += 1;
    }
    return { visible, hidden, merged };
  }, [allItems, mergeHiddenIds]);

  useEffect(() => {
    if (itemsLoading) {
      setStatsLabel('Loading…');
      return;
    }
    const suffix = scope.properties.length > 1 ? ` · ${scope.properties.length} properties` : '';
    const mergedPart = stats.merged > 0 ? ` · ${stats.merged} merged` : '';
    setStatsLabel(`${stats.visible} visible · ${stats.hidden} hidden${mergedPart}${suffix}`);
  }, [stats, scope.properties.length, setStatsLabel, itemsLoading]);

  if (!canMerge && scope.properties.length > 1) {
    return (
      <>
        <p
          style={{
            font: '400 11px/1.45 var(--font-sans)',
            color: 'var(--admin-muted)',
            margin: '0 0 12px',
            padding: '8px 10px',
            borderRadius: 6,
            background: 'var(--admin-bg)',
            border: '1px solid var(--admin-border)',
          }}
        >
          {scope.properties.length} properties in scope. Expand a hotel to browse its catalog, or select one
          property in the sidebar to merge items. Bulk pulls are on{' '}
          <Link to={syncPath} style={{ color: 'var(--accent-blue)' }}>
            Delphi sync
          </Link>
          .
        </p>
        {scope.properties.map((property) => (
          <PropertyCatalogPropertyPanel
            key={property.id}
            propertyId={property.id}
            propertyName={property.property_name}
            search={search}
            canMerge={false}
            collapsible
            showPullButton
            defaultExpanded={false}
          />
        ))}
      </>
    );
  }

  if (!scope.singleProperty) {
    return (
      <div style={propertySettingsCardStyle}>
        <span style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
          Select a property in the sidebar to manage its catalog.
        </span>
      </div>
    );
  }

  return (
    <>
      <div
        style={{
          ...propertySettingsCardStyle,
          marginBottom: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
        }}
      >
        <PropertyCatalogPullButton propertyId={scope.singleProperty.id} />
      </div>
      <PropertyCatalogPropertyPanel
        propertyId={scope.singleProperty.id}
        propertyName=""
        search={search}
        canMerge
        defaultExpanded
      />
    </>
  );
};

export default PropertyCatalogPage;
