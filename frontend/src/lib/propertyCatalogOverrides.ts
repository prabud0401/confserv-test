export type PropertyCatalogOverrides = {
  disabledItemIds: number[];
  disabledSectionIds: number[];
};

export const PROPERTY_CATALOG_OVERRIDES_EVENT = 'confserv-property-catalog-overrides-changed';

const STORAGE_PREFIX = 'confserv_property_catalog_overrides_v1';

function storageKey(propertyId: number): string {
  return `${STORAGE_PREFIX}_${propertyId}`;
}

function readOverrides(propertyId: number): PropertyCatalogOverrides {
  try {
    const raw = localStorage.getItem(storageKey(propertyId));
    if (!raw) return { disabledItemIds: [], disabledSectionIds: [] };
    const parsed = JSON.parse(raw) as Partial<PropertyCatalogOverrides>;
    return {
      disabledItemIds: Array.isArray(parsed.disabledItemIds)
        ? parsed.disabledItemIds.filter((n) => typeof n === 'number' && Number.isFinite(n))
        : [],
      disabledSectionIds: Array.isArray(parsed.disabledSectionIds)
        ? parsed.disabledSectionIds.filter((n) => typeof n === 'number' && Number.isFinite(n))
        : [],
    };
  } catch {
    return { disabledItemIds: [], disabledSectionIds: [] };
  }
}

function writeOverrides(propertyId: number, overrides: PropertyCatalogOverrides): void {
  localStorage.setItem(storageKey(propertyId), JSON.stringify(overrides));
  window.dispatchEvent(new CustomEvent(PROPERTY_CATALOG_OVERRIDES_EVENT));
}

export function getPropertyCatalogOverrides(propertyId: number): PropertyCatalogOverrides {
  if (!propertyId) return { disabledItemIds: [], disabledSectionIds: [] };
  return readOverrides(propertyId);
}

export function isPropertyCatalogItemDisabled(propertyId: number, itemId: number): boolean {
  return readOverrides(propertyId).disabledItemIds.includes(itemId);
}

export function isPropertyDocumentSectionDisabled(propertyId: number, sectionId: number): boolean {
  return readOverrides(propertyId).disabledSectionIds.includes(sectionId);
}

export function setPropertyCatalogItemDisabled(
  propertyId: number,
  itemId: number,
  disabled: boolean,
): PropertyCatalogOverrides {
  const current = readOverrides(propertyId);
  const set = new Set(current.disabledItemIds);
  if (disabled) set.add(itemId);
  else set.delete(itemId);
  const next = { ...current, disabledItemIds: [...set] };
  writeOverrides(propertyId, next);
  return next;
}

export function setPropertyDocumentSectionDisabled(
  propertyId: number,
  sectionId: number,
  disabled: boolean,
): PropertyCatalogOverrides {
  const current = readOverrides(propertyId);
  const set = new Set(current.disabledSectionIds);
  if (disabled) set.add(sectionId);
  else set.delete(sectionId);
  const next = { ...current, disabledSectionIds: [...set] };
  writeOverrides(propertyId, next);
  return next;
}
