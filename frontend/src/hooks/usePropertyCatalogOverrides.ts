import { useCallback, useEffect, useState } from 'react';
import {
  getPropertyCatalogOverrides,
  PROPERTY_CATALOG_OVERRIDES_EVENT,
  setPropertyCatalogItemDisabled,
  setPropertyDocumentSectionDisabled,
  type PropertyCatalogOverrides,
} from '@/lib/propertyCatalogOverrides';

export function usePropertyCatalogOverrides(propertyId: number) {
  const [overrides, setOverrides] = useState<PropertyCatalogOverrides>(() =>
    getPropertyCatalogOverrides(propertyId),
  );

  useEffect(() => {
    setOverrides(getPropertyCatalogOverrides(propertyId));
  }, [propertyId]);

  useEffect(() => {
    const onChange = () => setOverrides(getPropertyCatalogOverrides(propertyId));
    window.addEventListener(PROPERTY_CATALOG_OVERRIDES_EVENT, onChange);
    return () => window.removeEventListener(PROPERTY_CATALOG_OVERRIDES_EVENT, onChange);
  }, [propertyId]);

  const isItemDisabled = useCallback(
    (itemId: number) => overrides.disabledItemIds.includes(itemId),
    [overrides.disabledItemIds],
  );

  const isSectionDisabled = useCallback(
    (sectionId: number) => overrides.disabledSectionIds.includes(sectionId),
    [overrides.disabledSectionIds],
  );

  const setItemDisabled = useCallback(
    (itemId: number, disabled: boolean) => {
      setOverrides(setPropertyCatalogItemDisabled(propertyId, itemId, disabled));
    },
    [propertyId],
  );

  const setSectionDisabled = useCallback(
    (sectionId: number, disabled: boolean) => {
      setOverrides(setPropertyDocumentSectionDisabled(propertyId, sectionId, disabled));
    },
    [propertyId],
  );

  return {
    overrides,
    isItemDisabled,
    isSectionDisabled,
    setItemDisabled,
    setSectionDisabled,
  };
}
