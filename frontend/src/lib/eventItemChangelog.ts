import type { EventItemChangelogEntry, EventItemUpdatePayload } from '@/types/bookingMirror';

const NUMERIC_FIELDS = new Set([
  'booked_quantity',
  'unit_price',
  'admin_charge',
  'gratuity',
  'sort_order',
]);

export function changelogEntryToUpdateBody(
  entry: EventItemChangelogEntry,
): EventItemUpdatePayload {
  const key = entry.field_name as keyof EventItemUpdatePayload;
  const raw = entry.old_value ?? '';

  if (NUMERIC_FIELDS.has(entry.field_name)) {
    const trimmed = raw.trim();
    if (!trimmed) return { [key]: undefined };
    const n = Number(trimmed);
    return { [key]: Number.isFinite(n) ? n : undefined };
  }

  return { [key]: raw.trim() || undefined };
}

export function filterChangelogByItemIds(
  entries: EventItemChangelogEntry[],
  itemIds: Set<number> | number[],
): EventItemChangelogEntry[] {
  const ids = itemIds instanceof Set ? itemIds : new Set(itemIds);
  if (ids.size === 0) return [];
  return entries.filter((e) => ids.has(e.event_item_id));
}

export type HistoryScope =
  | { level: 'booking' }
  | { level: 'event' }
  | { level: 'section'; sectionName: string; itemIds?: number[] }
  | { level: 'item'; itemId: number }
  | { level: 'field'; itemId: number; fieldKey: string };

export function filterChangelogByScope(
  entries: EventItemChangelogEntry[],
  scope: HistoryScope,
  items: { id: number; beo_section: string | null }[],
): EventItemChangelogEntry[] {
  switch (scope.level) {
    case 'booking':
    case 'event':
      return filterChangelogByItemIds(
        entries,
        items.map((it) => it.id),
      );
    case 'section': {
      const ids =
        scope.itemIds && scope.itemIds.length > 0
          ? new Set(scope.itemIds)
          : new Set(
              items
                .filter((it) => (it.beo_section?.trim() || 'Uncategorized') === scope.sectionName)
                .map((it) => it.id),
            );
      return filterChangelogByItemIds(entries, ids);
    }
    case 'item':
      return entries.filter((e) => e.event_item_id === scope.itemId);
    case 'field':
      return entries.filter(
        (e) => e.event_item_id === scope.itemId && e.field_name === scope.fieldKey,
      );
  }
}

export function groupChangelogByEventSectionItem(
  entries: EventItemChangelogEntry[],
  events: { id: number; event_name: string }[],
  items: { id: number; mirror_event_id: number; item_name: string; beo_section: string | null }[],
): ChangelogHistoryEventGroup[] {
  if (entries.length === 0) return [];

  const itemById = new Map(items.map((it) => [it.id, it]));
  const eventNameById = new Map(events.map((ev) => [ev.id, ev.event_name]));
  const buckets = new Map<number, Map<string, Map<number, EventItemChangelogEntry[]>>>();

  for (const entry of entries) {
    const item = itemById.get(entry.event_item_id);
    const eventId = item?.mirror_event_id ?? 0;
    const sectionName = item?.beo_section?.trim() || 'Uncategorized';
    const itemId = entry.event_item_id;

    if (!buckets.has(eventId)) buckets.set(eventId, new Map());
    const eventBucket = buckets.get(eventId)!;
    if (!eventBucket.has(sectionName)) eventBucket.set(sectionName, new Map());
    const sectionBucket = eventBucket.get(sectionName)!;
    if (!sectionBucket.has(itemId)) sectionBucket.set(itemId, []);
    sectionBucket.get(itemId)!.push(entry);
  }

  const eventOrder = events.map((e) => e.id);

  return [...buckets.keys()]
    .sort((a, b) => {
      if (a === 0) return 1;
      if (b === 0) return -1;
      const ai = eventOrder.indexOf(a);
      const bi = eventOrder.indexOf(b);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    })
    .map((eventId) => {
      const sectionMap = buckets.get(eventId)!;
      const sections: ChangelogHistorySectionGroup[] = [...sectionMap.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([sectionName, itemMap]) => {
          const itemGroups: ChangelogHistoryItemGroup[] = [...itemMap.entries()]
            .map(([itemId, itemEntries]) => {
              const item = itemById.get(itemId);
              const name = item?.item_name || itemEntries[0]?.item_name || `Item #${itemId}`;
              return {
                itemId,
                itemName: name,
                entries: [...itemEntries].sort((a, b) => b.changed_at.localeCompare(a.changed_at)),
              };
            })
            .sort((a, b) => a.itemName.localeCompare(b.itemName));

          return {
            sectionName,
            items: itemGroups,
            entryCount: itemGroups.reduce((n, g) => n + g.entries.length, 0),
          };
        });

      return {
        eventId,
        eventName:
          eventId === 0
            ? 'Unknown event'
            : (eventNameById.get(eventId) ?? `Event #${eventId}`),
        sections,
        entryCount: sections.reduce((n, s) => n + s.entryCount, 0),
      };
    })
    .filter((g) => g.entryCount > 0);
}

export type ChangelogHistoryItemGroup = {
  itemId: number;
  itemName: string;
  entries: EventItemChangelogEntry[];
};

export type ChangelogHistorySectionGroup = {
  sectionName: string;
  items: ChangelogHistoryItemGroup[];
  entryCount: number;
};

export type ChangelogHistoryEventGroup = {
  eventId: number;
  eventName: string;
  sections: ChangelogHistorySectionGroup[];
  entryCount: number;
};

export type ItemReviewStatus = 'pending' | 'approved' | 'changes';

export {
  type Reviewer,
  type FieldReviewStatus,
  type ApprovalSlotStatus,
  CHANGELOG_SOURCE_LABELS,
  countUnreviewedForReviewer,
  countUnreviewedForReviewerInEntries,
  getFieldDualApproval,
  getFieldReviewStatusForViewer,
  hasRejectedChangesForViewer,
  hasUnreviewedForReviewer,
  isUnreviewedEntryForReviewer,
  reviewerForEntry,
} from '@/lib/fieldChangeReview';

import {
  countUnreviewedForReviewer,
  getFieldReviewStatusForViewer,
  hasRejectedChangesForViewer,
  hasUnreviewedForReviewer,
  isUnreviewedEntryForReviewer,
} from '@/lib/fieldChangeReview';

export function latestChangelogEntry(
  entries: EventItemChangelogEntry[],
): EventItemChangelogEntry | null {
  if (entries.length === 0) return null;
  return [...entries].sort((a, b) => b.changed_at.localeCompare(a.changed_at))[0] ?? null;
}

export function getItemReviewStatus(
  item: { accepted_at: string | null },
  itemChangelog: EventItemChangelogEntry[],
): ItemReviewStatus {
  const isAccepted = !!item.accepted_at;
  const lastChange = latestChangelogEntry(itemChangelog);

  if (!isAccepted) return 'pending';
  if (
    lastChange &&
    lastChange.changed_at > (item.accepted_at || '') &&
    lastChange.field_name !== 'accepted'
  ) {
    return 'changes';
  }
  return 'approved';
}

export function isUnreviewedClientEntry(
  entry: EventItemChangelogEntry,
  _item: { accepted_at: string | null },
  itemChangelog: EventItemChangelogEntry[] = [],
): boolean {
  return isUnreviewedEntryForReviewer(entry, itemChangelog, 'admin');
}

export function getFieldClientReviewStatus(
  fieldKey: string,
  _item: { accepted_at: string | null },
  itemChangelog: EventItemChangelogEntry[],
) {
  return getFieldReviewStatusForViewer(fieldKey, itemChangelog, 'client');
}

export function hasRejectedClientChanges(
  _item: { accepted_at: string | null },
  itemChangelog: EventItemChangelogEntry[],
): boolean {
  return hasRejectedChangesForViewer(itemChangelog, 'client');
}

export function countUnreviewedClientChanges(
  _item: { accepted_at: string | null },
  itemChangelog: EventItemChangelogEntry[],
): number {
  return countUnreviewedForReviewer(itemChangelog, 'admin');
}

export function hasUnreviewedClientChanges(
  _item: { accepted_at: string | null },
  itemChangelog: EventItemChangelogEntry[],
): boolean {
  return hasUnreviewedForReviewer(itemChangelog, 'admin');
}
