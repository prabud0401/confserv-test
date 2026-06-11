import type {
  PropertyCatalogItemConfigRow,
  PropertyCatalogSectionConfigRow,
} from '@/types/bookingMirror';
import {
  canonicalSectionCompareKey,
  sectionNameMatches,
  type SectionCatalogBucket,
} from '@/lib/propertySectionCatalog';

export type CatalogPortalConfigMaps = {
  sectionByKey: Map<string, PropertyCatalogSectionConfigRow>;
  itemById: Map<number, PropertyCatalogItemConfigRow>;
};

export function buildCatalogPortalConfigMaps(
  sections: PropertyCatalogSectionConfigRow[],
  items: PropertyCatalogItemConfigRow[],
): CatalogPortalConfigMaps {
  return {
    sectionByKey: new Map(sections.map((s) => [s.section_key, s])),
    itemById: new Map(items.map((i) => [i.property_item_id, i])),
  };
}

export function sectionConfigForName(
  sectionName: string,
  maps: CatalogPortalConfigMaps,
  configs: PropertyCatalogSectionConfigRow[],
): PropertyCatalogSectionConfigRow | undefined {
  const key = canonicalSectionCompareKey(sectionName);
  const direct = maps.sectionByKey.get(key);
  if (direct) return direct;
  return configs.find(
    (c) => c.section_key === key || sectionNameMatches(c.section_name, sectionName),
  );
}

export function sortSectionBuckets(
  buckets: SectionCatalogBucket[],
  configs: PropertyCatalogSectionConfigRow[],
): SectionCatalogBucket[] {
  const maps = buildCatalogPortalConfigMaps(configs, []);
  const getOrder = (name: string): number => {
    if (name.toLowerCase() === 'other') return 99999;
    const cfg = sectionConfigForName(name, maps, configs);
    return cfg?.sort_order ?? 9999;
  };
  return [...buckets].sort((a, b) => {
    const oa = getOrder(a.sectionName);
    const ob = getOrder(b.sectionName);
    if (oa !== ob) return oa - ob;
    return a.sectionName.localeCompare(b.sectionName);
  });
}

export function isSectionVisibleForAudience(
  sectionName: string,
  maps: CatalogPortalConfigMaps,
  configs: PropertyCatalogSectionConfigRow[],
  audience: 'staff' | 'client',
): boolean {
  const cfg = sectionConfigForName(sectionName, maps, configs);
  if (!cfg) return true;
  if (cfg.disabled) return false;
  if (audience === 'client') return cfg.show_external;
  return cfg.show_internal;
}

export function isItemVisibleForAudience(
  itemId: number,
  maps: CatalogPortalConfigMaps,
  audience: 'staff' | 'client',
): boolean {
  const cfg = maps.itemById.get(itemId);
  if (!cfg) return true;
  if (cfg.disabled) return false;
  if (audience === 'client') return cfg.show_external;
  return cfg.show_internal;
}
