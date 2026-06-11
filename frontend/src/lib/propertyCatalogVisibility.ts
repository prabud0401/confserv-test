import type { DocumentSectionRow, PropertyItemRow } from '@/types/bookingMirror';
import type { CatalogPortalConfigMaps } from '@/lib/catalogPortalConfig';
import { isItemVisibleForAudience, isSectionVisibleForAudience } from '@/lib/catalogPortalConfig';
import type { PropertyCatalogSectionConfigRow } from '@/types/bookingMirror';
import {
  getPropertyCatalogOverrides,
  isPropertyCatalogItemDisabled,
  isPropertyDocumentSectionDisabled,
} from './propertyCatalogOverrides';

/** BEO note templates in the catalog — not pickable line items. */
export function isCatalogNoteItem(item: PropertyItemRow): boolean {
  const name = (item.item_name ?? '').trim();
  return /^\*\*.+\*\*$/.test(name);
}

export type CatalogVisibilityOptions = {
  audience?: 'staff' | 'client';
  portalMaps?: CatalogPortalConfigMaps;
  sectionConfigs?: PropertyCatalogSectionConfigRow[];
};

export function isPropertyItemVisibleInPortal(
  propertyId: number,
  item: PropertyItemRow,
  mergeHiddenIds?: Set<number>,
  opts?: CatalogVisibilityOptions,
): boolean {
  if (!propertyId || !item.item_name?.trim()) return false;
  if (isCatalogNoteItem(item)) return false;
  if (item.is_active === false) return false;
  if (mergeHiddenIds?.has(item.id)) return false;
  if (opts?.portalMaps) {
    const audience = opts.audience ?? 'staff';
    if (!isItemVisibleForAudience(item.id, opts.portalMaps, audience)) return false;
    return true;
  }
  return !isPropertyCatalogItemDisabled(propertyId, item.id);
}

export function isDocumentSectionVisibleInPortal(
  propertyId: number,
  section: DocumentSectionRow,
  opts?: CatalogVisibilityOptions,
): boolean {
  if (!propertyId || !section.section_name?.trim()) return false;
  if (opts?.portalMaps && opts.sectionConfigs) {
    const audience = opts.audience ?? 'staff';
    if (!isSectionVisibleForAudience(section.section_name, opts.portalMaps, opts.sectionConfigs, audience)) {
      return false;
    }
    return true;
  }
  return !isPropertyDocumentSectionDisabled(propertyId, section.id);
}

export function filterVisiblePropertyCatalogItems(
  propertyId: number,
  items: PropertyItemRow[],
  mergeHiddenIds?: Set<number>,
  opts?: CatalogVisibilityOptions,
): PropertyItemRow[] {
  return items.filter((item) => isPropertyItemVisibleInPortal(propertyId, item, mergeHiddenIds, opts));
}

export function filterVisibleDocumentSections(
  propertyId: number,
  sections: DocumentSectionRow[],
  opts?: CatalogVisibilityOptions,
): DocumentSectionRow[] {
  return sections.filter((section) => isDocumentSectionVisibleInPortal(propertyId, section, opts));
}

export function countDisabledCatalogItems(propertyId: number, items: PropertyItemRow[]): number {
  const overrides = getPropertyCatalogOverrides(propertyId);
  return items.filter((item) => overrides.disabledItemIds.includes(item.id)).length;
}

export function countDisabledDocumentSections(
  propertyId: number,
  sections: DocumentSectionRow[],
): number {
  const overrides = getPropertyCatalogOverrides(propertyId);
  return sections.filter((section) => overrides.disabledSectionIds.includes(section.id)).length;
}
