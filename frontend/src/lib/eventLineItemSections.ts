import type {
  BookingEventItemFullRow,
  DocumentSectionRow,
  PropertyItemRow,
  SectionRevClassRow,
} from '@/types/bookingMirror';
import {
  buildSectionCatalogBuckets,
  canonicalSectionCompareKey,
  sectionNameMatches,
  type SectionCatalogBucket,
} from '@/lib/propertySectionCatalog';
import {
  isSectionVisibleForAudience,
  sortSectionBuckets,
  type CatalogPortalConfigMaps,
} from '@/lib/catalogPortalConfig';
import type { PropertyCatalogSectionConfigRow } from '@/types/bookingMirror';
import {
  filterVisibleDocumentSections,
  filterVisiblePropertyCatalogItems,
  isDocumentSectionVisibleInPortal,
  type CatalogVisibilityOptions,
} from '@/lib/propertyCatalogVisibility';

/** Enabled BEO document sections for event detail (matches Property → Catalog visibility). */
export function getEnabledSectionBuckets(
  propertyId: number,
  docSections: DocumentSectionRow[],
  catalog: PropertyItemRow[],
  revClasses: SectionRevClassRow[],
  mergeHiddenIds?: Set<number>,
  opts?: {
    sectionConfigs?: PropertyCatalogSectionConfigRow[];
    audience?: 'staff' | 'client';
    portalMaps?: CatalogPortalConfigMaps;
  },
): SectionCatalogBucket[] {
  if (!propertyId) return [];

  const visibilityOpts: CatalogVisibilityOptions = {
    audience: opts?.audience ?? 'staff',
    portalMaps: opts?.portalMaps,
    sectionConfigs: opts?.sectionConfigs,
  };

  const visibleSections = filterVisibleDocumentSections(propertyId, docSections, visibilityOpts);
  const visibleCatalog = filterVisiblePropertyCatalogItems(
    propertyId,
    catalog,
    mergeHiddenIds,
    visibilityOpts,
  );
  let buckets = buildSectionCatalogBuckets(visibleSections, visibleCatalog, revClasses);

  buckets = buckets.filter((bucket) => {
    if (opts?.portalMaps && opts.sectionConfigs) {
      return isSectionVisibleForAudience(
        bucket.sectionName,
        opts.portalMaps,
        opts.sectionConfigs,
        opts.audience ?? 'staff',
      );
    }
    return bucket.documentSections.length === 0
      ? true
      : bucket.documentSections.some((s) => isDocumentSectionVisibleInPortal(propertyId, s, visibilityOpts));
  });

  if (opts?.sectionConfigs?.length) {
    buckets = sortSectionBuckets(buckets, opts.sectionConfigs);
  }

  return buckets;
}

/** Map event line items onto merged canonical section buckets. */
export function itemsForSectionBucket(
  bucket: SectionCatalogBucket,
  matchedGroups: { name: string; items: BookingEventItemFullRow[] }[],
): BookingEventItemFullRow[] {
  const seen = new Set<number>();
  const out: BookingEventItemFullRow[] = [];

  for (const group of matchedGroups) {
    if (group.name.toLowerCase() === 'other') continue;
    if (
      !sectionNameMatches(bucket.sectionName, group.name) &&
      canonicalSectionCompareKey(bucket.sectionName) !== canonicalSectionCompareKey(group.name)
    ) {
      continue;
    }
    for (const it of group.items) {
      if (seen.has(it.id)) continue;
      seen.add(it.id);
      out.push(it);
    }
  }

  return out;
}
