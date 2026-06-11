import type { DocumentSectionRow, PropertyItemRow, SectionRevClassRow } from '@/types/bookingMirror';

export function normalizeSectionName(raw: string): string {
  let s = raw.trim();
  s = s.replace(/\s+items$/i, '').trim();
  return s;
}

export function sectionNameMatches(a: string, b: string): boolean {
  if (!a || !b) return false;
  const na = normalizeSectionName(a).toLowerCase();
  const nb = normalizeSectionName(b).toLowerCase();
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;
  return canonicalSectionCompareKey(a) === canonicalSectionCompareKey(b);
}

/** Loose key for collapsing AUDIO VISUAL / AUDIOVISUAL, etc. */
export function canonicalSectionCompareKey(name: string): string {
  return normalizeSectionName(name)
    .toLowerCase()
    .replace(/[\s&_/\-]+/g, '');
}

function pickCanonicalSectionDisplayName(a: string, b: string): string {
  const na = normalizeSectionName(a);
  const nb = normalizeSectionName(b);
  if (na.includes('&') && !nb.includes('&')) return na;
  if (nb.includes('&') && !na.includes('&')) return nb;
  if (/\s/.test(na) && !/\s/.test(nb)) return na;
  if (/\s/.test(nb) && !/\s/.test(na)) return nb;
  return na.length >= nb.length ? na : nb;
}

/**
 * Merge buckets whose section labels are the same or near-duplicates
 * (e.g. AUDIO VISUAL + AUDIOVISUAL, EVENT + EVENTS).
 */
export function mergeDuplicateSectionBuckets(buckets: SectionCatalogBucket[]): SectionCatalogBucket[] {
  const other = buckets.filter((b) => b.sectionName.toLowerCase() === 'other');
  const rest = buckets.filter((b) => b.sectionName.toLowerCase() !== 'other');

  const merged: SectionCatalogBucket[] = [];

  for (const bucket of rest) {
    const existing = merged.find(
      (m) =>
        sectionNameMatches(m.sectionName, bucket.sectionName) ||
        canonicalSectionCompareKey(m.sectionName) === canonicalSectionCompareKey(bucket.sectionName),
    );

    if (!existing) {
      merged.push({
        sectionName: bucket.sectionName,
        documentSections: [...bucket.documentSections],
        items: [...bucket.items],
      });
      continue;
    }

    existing.sectionName = pickCanonicalSectionDisplayName(existing.sectionName, bucket.sectionName);

    const secIds = new Set(existing.documentSections.map((s) => s.id));
    for (const s of bucket.documentSections) {
      if (!secIds.has(s.id)) {
        existing.documentSections.push(s);
        secIds.add(s.id);
      }
    }

    const itemIds = new Set(existing.items.map((i) => i.id));
    for (const item of bucket.items) {
      if (!itemIds.has(item.id)) {
        existing.items.push(item);
        itemIds.add(item.id);
      }
    }
  }

  if (other.length > 1) {
    const mergedOther: SectionCatalogBucket = {
      sectionName: 'Other',
      documentSections: other.flatMap((b) => b.documentSections),
      items: other.flatMap((b) => b.items),
    };
    return [...merged, mergedOther];
  }
  return [...merged, ...other];
}

/** Revenue-class keys linked to this BEO document section (via section rev class). */
export function revClassKeysForSection(sectionName: string, revClasses: SectionRevClassRow[]): Set<string> {
  const sec = normalizeSectionName(sectionName).toLowerCase();
  const keys = new Set<string>([sec]);
  for (const rc of revClasses) {
    const rcSec = normalizeSectionName(rc.section_name || '').toLowerCase();
    if (!sectionNameMatches(rcSec, sec)) continue;
    const rev = (rc.revenue_classification_name ?? '').trim().toLowerCase();
    if (rev) keys.add(rev);
  }
  return keys;
}

/**
 * Catalog item beo_section (NIHRM Beo Section) often differs from BEO document section names.
 * Match on beo_section, item_category, and revenue_classification.
 */
export function itemMatchesSection(
  item: PropertyItemRow,
  sectionName: string,
  revKeys: Set<string>,
): boolean {
  const sec = normalizeSectionName(sectionName).toLowerCase();
  if (!sec) return false;

  const itemSec = normalizeSectionName(item.beo_section ?? '').toLowerCase();
  if (itemSec && sectionNameMatches(itemSec, sec)) return true;

  const cat = normalizeSectionName(item.item_category_name ?? '').toLowerCase();
  if (cat && sectionNameMatches(cat, sec)) return true;

  const rev = (item.revenue_classification ?? '').trim().toLowerCase();
  if (rev) {
    for (const k of revKeys) {
      if (sectionNameMatches(rev, k)) return true;
    }
  }
  return false;
}

export function dedupeSectionNames(docSections: DocumentSectionRow[], catalog: PropertyItemRow[]): string[] {
  const seen = new Map<string, string>();
  for (const sec of docSections) {
    const display = normalizeSectionName(sec.section_name || '');
    if (!display) continue;
    const key = display.toLowerCase();
    if (!seen.has(key)) seen.set(key, display);
  }
  for (const item of catalog) {
    const display = normalizeSectionName(item.beo_section ?? '');
    if (!display) continue;
    const key = display.toLowerCase();
    if (!seen.has(key)) seen.set(key, display);
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

export type SectionCatalogBucket = {
  sectionName: string;
  documentSections: DocumentSectionRow[];
  items: PropertyItemRow[];
};

/** Group catalog items under document section names (same logic as Add line item picker). */
export function buildSectionCatalogBuckets(
  docSections: DocumentSectionRow[],
  catalog: PropertyItemRow[],
  revClasses: SectionRevClassRow[],
): SectionCatalogBucket[] {
  const sectionNames = dedupeSectionNames(docSections, catalog);
  const assignedItemIds = new Set<number>();

  const buckets: SectionCatalogBucket[] = sectionNames.map((sectionName) => {
    const revKeys = revClassKeysForSection(sectionName, revClasses);
    const items = catalog.filter((item) => {
      if (assignedItemIds.has(item.id)) return false;
      if (!itemMatchesSection(item, sectionName, revKeys)) return false;
      assignedItemIds.add(item.id);
      return true;
    });
    const normalized = normalizeSectionName(sectionName).toLowerCase();
    const documentSections = docSections.filter(
      (s) => normalizeSectionName(s.section_name ?? '').toLowerCase() === normalized,
    );
    return { sectionName, documentSections, items };
  });

  const unmatched = catalog.filter((item) => !assignedItemIds.has(item.id));
  if (unmatched.length > 0) {
    buckets.push({ sectionName: 'Other', documentSections: [], items: unmatched });
  }

  return mergeDuplicateSectionBuckets(buckets);
}
