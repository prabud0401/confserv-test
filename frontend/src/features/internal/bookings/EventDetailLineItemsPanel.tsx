import React, { useMemo, useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import {
  useListDocumentSectionsForPropertyQuery,
  useListPropertyItemsForPropertyQuery,
  useListSectionRevClassesForPropertyQuery,
  useGetPropertyCatalogConfigQuery,
  usePullTemplatesForPropertyMutation,
  useGetBookingChangelogQuery,
  useGetPortalBookingChangelogQuery,
  useUpdateEventItemMutation,
  useUpdatePortalEventItemMutation,
  useClearEventItemsMutation,
} from '@/services/bookingEventsApi';
import { usePropertyCatalogOverrides } from '@/hooks/usePropertyCatalogOverrides';
import { usePropertyCatalogMergeHiddenIds } from '@/hooks/usePropertyCatalogMergeHiddenIds';
import { buildCatalogPortalConfigMaps } from '@/lib/catalogPortalConfig';
import { getEnabledSectionBuckets, itemsForSectionBucket } from '@/lib/eventLineItemSections';
import { catalogItemsForSection } from '@/lib/eventLineItemCatalog';
import EventDetailAddItemForm from './EventDetailAddItemForm';
import ChangelogHistoryButton from './ChangelogHistoryButton';
import { filterChangelogByItemIds, changelogEntryToUpdateBody, type HistoryScope } from '@/lib/eventItemChangelog';
import { apiErrorMessage, notifyError, notifySuccess } from '@/lib/notify';
import { matchItemsToSections } from '@/components/shared/EventFieldSections';
import { filterVisiblePropertyCatalogItems } from '@/lib/propertyCatalogVisibility';
import type { BookingEventItemFullRow } from '@/types/bookingMirror';
import EventDetailItemRow from './EventDetailItemRow';
import { cs } from '@/features/bookings/csBookingsTableStyles';

type SectionBlock = {
  sectionName: string;
  items: BookingEventItemFullRow[];
  isOther?: boolean;
  sectionSalesforceIds?: string;
};

function countDeletable(items: BookingEventItemFullRow[]): { deletable: number; delphi: number } {
  let deletable = 0;
  let delphi = 0;
  for (const it of items) {
    if (it.source === 'delphi') delphi += 1;
    else deletable += 1;
  }
  return { deletable, delphi };
}

type Props = {
  mirrorEventId: number;
  mirrorBookingId?: number;
  propertyId: number;
  items: BookingEventItemFullRow[];
  loadingItems?: boolean;
  onOpenHistory?: (scope: HistoryScope) => void;
  clientMode?: boolean;
  sessionToken?: string;
  editFieldTarget?: { itemId: number; fieldKey: string } | null;
  onClearEditFieldTarget?: () => void;
};

const EventDetailLineItemsPanel: React.FC<Props> = ({
  mirrorEventId,
  mirrorBookingId,
  propertyId,
  items,
  loadingItems,
  onOpenHistory,
  clientMode = false,
  sessionToken,
  editFieldTarget,
  onClearEditFieldTarget,
}) => {
  usePropertyCatalogOverrides(propertyId);
  const mergeHiddenIds = usePropertyCatalogMergeHiddenIds(propertyId);

  const { data: catalog = [], isLoading: catalogLoading } = useListPropertyItemsForPropertyQuery(
    propertyId,
    { skip: !propertyId },
  );
  const { data: docSections = [], isLoading: sectionsLoading } =
    useListDocumentSectionsForPropertyQuery(propertyId, { skip: !propertyId });
  const { data: revClasses = [] } = useListSectionRevClassesForPropertyQuery(propertyId, {
    skip: !propertyId,
  });
  const { data: portalConfig } = useGetPropertyCatalogConfigQuery(propertyId, { skip: !propertyId });
  const portalMaps = useMemo(
    () =>
      portalConfig
        ? buildCatalogPortalConfigMaps(portalConfig.sections, portalConfig.items)
        : undefined,
    [portalConfig],
  );
  const sectionConfigs = portalConfig?.sections;
  const visibilityAudience = clientMode ? 'client' : 'staff';

  const [pullTemplates, { isLoading: pulling }] = usePullTemplatesForPropertyMutation();
  const [updateItemStaff] = useUpdateEventItemMutation();
  const [updateItemPortal] = useUpdatePortalEventItemMutation();
  const [clearEventItems, { isLoading: clearingSection }] = useClearEventItemsMutation();

  const resolvedBookingId = mirrorBookingId ?? items[0]?.mirror_booking_id;
  const { data: bookingChangelogStaff = [], isLoading: changelogLoadingStaff } = useGetBookingChangelogQuery(
    resolvedBookingId!,
    { skip: !resolvedBookingId || clientMode },
  );
  const { data: bookingChangelogPortal = [], isLoading: changelogLoadingPortal } =
    useGetPortalBookingChangelogQuery(sessionToken!, { skip: !clientMode || !sessionToken });
  const bookingChangelog = clientMode ? bookingChangelogPortal : bookingChangelogStaff;
  const changelogLoading = clientMode ? changelogLoadingPortal : changelogLoadingStaff;

  const eventItemIds = useMemo(() => new Set(items.map((it) => it.id)), [items]);
  const eventChangelog = useMemo(
    () => filterChangelogByItemIds(bookingChangelog, eventItemIds),
    [bookingChangelog, eventItemIds],
  );

  const restoreChangelogEntry = async (entry: Parameters<typeof changelogEntryToUpdateBody>[0]) => {
    try {
      const body = changelogEntryToUpdateBody(entry);
      if (clientMode && sessionToken) {
        await updateItemPortal({ sessionToken, itemId: entry.event_item_id, body }).unwrap();
      } else {
        await updateItemStaff({ itemId: entry.event_item_id, body }).unwrap();
      }
    } catch (err) {
      notifyError(apiErrorMessage(err, 'Failed to restore value.'));
    }
  };

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const visibilityOpts = useMemo(
    () => ({
      audience: visibilityAudience as 'staff' | 'client',
      portalMaps,
      sectionConfigs,
    }),
    [visibilityAudience, portalMaps, sectionConfigs],
  );

  const visibleCatalog = useMemo(
    () => filterVisiblePropertyCatalogItems(propertyId, catalog, mergeHiddenIds, visibilityOpts),
    [propertyId, catalog, mergeHiddenIds, visibilityOpts],
  );

  const enabledBuckets = useMemo(
    () =>
      getEnabledSectionBuckets(propertyId, docSections, catalog, revClasses, mergeHiddenIds, {
        sectionConfigs,
        audience: visibilityAudience,
        portalMaps,
      }),
    [propertyId, docSections, catalog, revClasses, mergeHiddenIds, sectionConfigs, visibilityAudience, portalMaps],
  );

  const sectionBlocks = useMemo((): SectionBlock[] => {
    if (!propertyId) return [];

    const matched = matchItemsToSections(docSections, items);
    const placed = new Set<number>();

    const blocks: SectionBlock[] = enabledBuckets.map((bucket) => {
      const sectionItems = itemsForSectionBucket(bucket, matched);
      sectionItems.forEach((it) => placed.add(it.id));
      const sfIds = bucket.documentSections
        .map((s) => s.salesforce_id)
        .filter((id): id is string => Boolean(id))
        .join(',');
      return {
        sectionName: bucket.sectionName,
        items: sectionItems,
        sectionSalesforceIds: sfIds || undefined,
      };
    });

    const otherItems = items.filter((it) => !placed.has(it.id));
    if (otherItems.length > 0) {
      const existingOther = blocks.find((b) => b.sectionName.toLowerCase() === 'other');
      if (existingOther) {
        existingOther.items = [...existingOther.items, ...otherItems];
        existingOther.isOther = true;
      } else {
        blocks.push({ sectionName: 'Other', items: otherItems, isOther: true });
      }
    }

    return blocks;
  }, [propertyId, enabledBuckets, docSections, items]);

  React.useEffect(() => {
    if (sectionBlocks.length === 0) return;
    setExpanded((prev) => {
      if (prev.size > 0) return prev;
      return new Set(sectionBlocks.slice(0, 3).map((b) => b.sectionName));
    });
  }, [sectionBlocks]);

  const toggleSection = (name: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const loading = loadingItems || catalogLoading || sectionsLoading;

  if (!propertyId) {
    return (
      <div style={{ ...cs.empty, background: 'var(--admin-surface)' }}>
        Property not available — cannot load catalog.
      </div>
    );
  }

  if (loading) {
    return <div style={cs.loading}>Loading line items…</div>;
  }

  if (docSections.length === 0 && items.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          padding: '32px 20px',
          background: 'var(--admin-surface)',
        }}
      >
        <div style={{ font: '400 13px/1.4 var(--font-sans)', color: 'var(--admin-dim)', textAlign: 'center' }}>
          BEO sections have not been pulled for this property yet.
        </div>
        <button
          type="button"
          onClick={() => void pullTemplates(propertyId)}
          disabled={pulling}
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            background: 'var(--accent-blue)',
            color: '#fff',
            border: 'none',
            font: '600 12px/1 var(--font-sans)',
            cursor: pulling ? 'wait' : 'pointer',
            opacity: pulling ? 0.7 : 1,
          }}
        >
          {pulling ? 'Pulling sections…' : 'Pull BEO sections from Delphi'}
        </button>
      </div>
    );
  }

  if (enabledBuckets.length === 0 && items.length === 0) {
    return (
      <div style={{ ...cs.empty, background: 'var(--admin-surface)' }}>
        No enabled BEO sections. Enable sections on Property → Catalog.
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--admin-surface)' }}>
      {sectionBlocks.map((block) => {
        const isOpen = expanded.has(block.sectionName);
        const { filteredItems, usingFullCatalog } = catalogItemsForSection(
          block.isOther ? '' : block.sectionName,
          visibleCatalog,
          revClasses,
        );
        const pickerItems = block.isOther ? visibleCatalog : filteredItems;
        const sectionItemIds = new Set(block.items.map((it) => it.id));
        const sectionChangelog = filterChangelogByItemIds(eventChangelog, sectionItemIds);
        const { deletable: sectionDeletable, delphi: sectionDelphi } = countDeletable(block.items);

        const onClearSection = () => {
          if (clientMode || sectionDeletable === 0) return;
          const msg =
            `Remove ${sectionDeletable} line(s) from ${block.sectionName}?` +
            (sectionDelphi > 0 ? ` ${sectionDelphi} Delphi line(s) will be kept.` : '');
          if (!window.confirm(msg)) return;
          void clearEventItems({
            mirrorEventId,
            sectionName: block.isOther ? undefined : block.sectionName,
            sectionSalesforceIds: block.sectionSalesforceIds,
            mirrorBookingId: resolvedBookingId,
          })
            .unwrap()
            .then((res) => {
              notifySuccess(
                `Removed ${res.deleted_count} line(s)` +
                  (res.skipped_delphi_count > 0
                    ? ` · ${res.skipped_delphi_count} Delphi kept`
                    : ''),
              );
            })
            .catch((err) => notifyError(apiErrorMessage(err, 'Failed to clear section.')));
        };

        return (
          <div key={block.sectionName} style={{ borderBottom: '1px solid var(--admin-border)' }}>
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 12px',
                background: 'var(--admin-bg)',
              }}
            >
              <button
                type="button"
                onClick={() => toggleSection(block.sectionName)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: 0,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  minWidth: 0,
                }}
              >
                <ChevronDown
                  size={14}
                  color="var(--admin-muted)"
                  style={{
                    flexShrink: 0,
                    transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                    transition: 'transform .15s',
                  }}
                />
                <span
                  style={{
                    font: '700 10px/1 var(--font-mono)',
                    letterSpacing: '.06em',
                    textTransform: 'uppercase',
                    color: 'var(--admin-text)',
                    flex: 1,
                  }}
                >
                  {block.sectionName}
                </span>
                <span style={{ font: '500 10px/1 var(--font-mono)', color: 'var(--admin-muted)' }}>
                  {block.items.length} item{block.items.length === 1 ? '' : 's'}
                </span>
              </button>
              <ChangelogHistoryButton
                title={`${block.sectionName} history`}
                entries={sectionChangelog}
                isLoading={changelogLoading}
                showItemName
                showFieldName
                iconSize={13}
                ariaLabel={`History for ${block.sectionName} section`}
                onRestore={(entry) => void restoreChangelogEntry(entry)}
                onOpenInPanel={
                  onOpenHistory
                    ? () =>
                        onOpenHistory({
                          level: 'section',
                          sectionName: block.sectionName,
                          itemIds: [...sectionItemIds],
                        })
                    : undefined
                }
              />
              {!clientMode && !block.isOther && sectionDeletable > 0 ? (
                <button
                  type="button"
                  title={`Clear ${block.sectionName}`}
                  aria-label={`Clear ${block.sectionName}`}
                  disabled={clearingSection}
                  onClick={onClearSection}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 26,
                    height: 26,
                    padding: 0,
                    borderRadius: 6,
                    border: '1px solid var(--admin-border)',
                    background: 'var(--admin-surface)',
                    color: 'var(--admin-muted)',
                    cursor: clearingSection ? 'wait' : 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <Trash2 size={13} />
                </button>
              ) : null}
            </div>

            {isOpen ? (
              <div>
                {block.items.length === 0 ? (
                  <div
                    style={{
                      padding: '8px 12px',
                      font: '400 11px/1.3 var(--font-sans)',
                      color: 'var(--admin-dim)',
                      fontStyle: 'italic',
                    }}
                  >
                    No items yet
                  </div>
                ) : (
                  block.items.map((it) => (
                    <EventDetailItemRow
                      key={it.id}
                      item={it}
                      mirrorEventId={mirrorEventId}
                      onOpenHistory={onOpenHistory}
                      clientMode={clientMode}
                      sessionToken={sessionToken}
                      focusField={
                        editFieldTarget?.itemId === it.id ? editFieldTarget.fieldKey : null
                      }
                      onFocusFieldHandled={onClearEditFieldTarget}
                      itemChangelog={bookingChangelog.filter((entry) => entry.event_item_id === it.id)}
                    />
                  ))
                )}

                {!block.isOther ? (
                  <EventDetailAddItemForm
                    sectionName={block.sectionName}
                    mirrorEventId={mirrorEventId}
                    pickerItems={pickerItems}
                    usingFullCatalog={usingFullCatalog}
                    clientMode={clientMode}
                    sessionToken={sessionToken}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export default EventDetailLineItemsPanel;
