import { useMemo } from 'react';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { useListConfservPropertiesFullQuery } from '@/services/bookingEventsApi';
import { propertyHeaderLabel } from '@/lib/propertyScopeFilter';
import type { ConfservPropertyRow } from '@/types/bookingMirror';

export type PropertySettingsScope = {
  isLoading: boolean;
  /** Breadcrumb / page title segment from sidebar filter */
  scopeLabel: string;
  isAllProperties: boolean;
  isSingleProperty: boolean;
  selectedPropertyNames: string[];
  properties: ConfservPropertyRow[];
  propertyIds: number[];
  singleProperty: ConfservPropertyRow | null;
  propertyNameById: Map<number, string>;
};

export function usePropertySettingsScope(): PropertySettingsScope {
  const {
    selectedPropertyNames,
    allowedPropertyNames,
    isPropertyScoped,
    properties: sidebarProperties,
  } = useAdminPropertyFilter();
  const { data: allProperties = [], isLoading } = useListConfservPropertiesFullQuery();

  const properties = useMemo(() => {
    let list = allProperties;
    if (isPropertyScoped && allowedPropertyNames.length > 0) {
      const allowed = new Set(allowedPropertyNames);
      list = list.filter((p) => allowed.has(p.property_name));
    }
    if (selectedPropertyNames.length > 0) {
      const sel = new Set(selectedPropertyNames);
      list = list.filter((p) => sel.has(p.property_name));
    }
    return list;
  }, [allProperties, isPropertyScoped, allowedPropertyNames, selectedPropertyNames]);

  const propertyIds = useMemo(() => properties.map((p) => p.id), [properties]);

  const propertyNameById = useMemo(
    () => new Map(properties.map((p) => [p.id, p.property_name])),
    [properties],
  );

  const scopeLabel = propertyHeaderLabel(
    sidebarProperties.length > 0 ? sidebarProperties : properties.map((p) => ({ name: p.property_name })),
    selectedPropertyNames,
  );

  const isAllProperties = selectedPropertyNames.length === 0;
  const isSingleProperty = selectedPropertyNames.length === 1;
  const singleProperty = isSingleProperty ? properties[0] ?? null : properties.length === 1 ? properties[0] : null;

  return {
    isLoading,
    scopeLabel,
    isAllProperties,
    isSingleProperty: isSingleProperty || properties.length === 1,
    selectedPropertyNames,
    properties,
    propertyIds,
    singleProperty,
    propertyNameById,
  };
}
