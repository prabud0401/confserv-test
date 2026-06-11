import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  useGetBookingChangelogQuery,
  useGetPortalBookingChangelogQuery,
  useUpdateEventItemMutation,
  useUpdatePortalEventItemMutation,
  useApproveFieldChangeMutation,
  useRejectClientChangeMutation,
  useApprovePortalFieldChangeMutation,
  useRejectPortalFieldChangeMutation,
} from '@/services/bookingEventsApi';
import type { BookingEventItemFullRow, BookingEventRow, EventItemChangelogEntry } from '@/types/bookingMirror';
import {
  changelogEntryToUpdateBody,
  countUnreviewedForReviewer,
  filterChangelogByScope,
  groupChangelogByEventSectionItem,
  type HistoryScope,
} from '@/lib/eventItemChangelog';
import type { Reviewer } from '@/lib/fieldChangeReview';
import { apiErrorMessage, notifyError } from '@/lib/notify';
import FieldChangeReviewRow from './FieldChangeReviewRow';

type Props = {
  bookingId: number;
  events: BookingEventRow[];
  items: BookingEventItemFullRow[];
  enabled?: boolean;
  scope?: HistoryScope;
  clientMode?: boolean;
  sessionToken?: string;
  onEditField?: (itemId: number, fieldKey: string) => void;
};

const BookingFieldHistoryPanel: React.FC<Props> = ({
  bookingId,
  events,
  items,
  enabled = true,
  scope = { level: 'event' },
  clientMode = false,
  sessionToken,
  onEditField,
}) => {
  const reviewer: Reviewer = clientMode ? 'client' : 'admin';
  const { data: changelogStaff = [], isLoading: loadingStaff } = useGetBookingChangelogQuery(bookingId, {
    skip: !enabled || !bookingId || clientMode,
  });
  const { data: changelogPortal = [], isLoading: loadingPortal } = useGetPortalBookingChangelogQuery(
    sessionToken ?? '',
    { skip: !enabled || !clientMode || !sessionToken },
  );
  const changelog = clientMode ? changelogPortal : changelogStaff;
  const isLoading = clientMode ? loadingPortal : loadingStaff;
  const [updateItemStaff] = useUpdateEventItemMutation();
  const [updateItemPortal] = useUpdatePortalEventItemMutation();
  const [approveFieldStaff] = useApproveFieldChangeMutation();
  const [rejectFieldStaff] = useRejectClientChangeMutation();
  const [approveFieldPortal] = useApprovePortalFieldChangeMutation();
  const [rejectFieldPortal] = useRejectPortalFieldChangeMutation();
  const [expandedEvents, setExpandedEvents] = useState<Set<number>>(() => new Set());
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => new Set());
  const [expandedItems, setExpandedItems] = useState<Set<number>>(() => new Set());

  const scopedEntries = useMemo(
    () => filterChangelogByScope(changelog, scope, items),
    [changelog, scope, items],
  );

  const tree = useMemo(
    () => groupChangelogByEventSectionItem(scopedEntries, events, items),
    [scopedEntries, events, items],
  );

  React.useEffect(() => {
    if (!enabled || tree.length === 0) {
      setExpandedEvents(new Set());
      setExpandedSections(new Set());
      setExpandedItems(new Set());
      return;
    }

    const eventId = tree[0]?.eventId;
    if (eventId == null) return;

    if (scope.level === 'booking' || scope.level === 'event') {
      setExpandedEvents(new Set([eventId]));
      setExpandedSections(new Set());
      setExpandedItems(new Set());
      return;
    }

    if (scope.level === 'section') {
      setExpandedEvents(new Set([eventId]));
      setExpandedSections(new Set([`${eventId}:${scope.sectionName}`]));
      setExpandedItems(new Set());
      return;
    }

    const item = items.find((it) => it.id === scope.itemId);
    const sectionName = item?.beo_section?.trim() || 'Uncategorized';
    setExpandedEvents(new Set([eventId]));
    setExpandedSections(new Set([`${eventId}:${sectionName}`]));
    setExpandedItems(new Set([scope.itemId]));
  }, [enabled, tree, scope, items]);

  const toggle = <T,>(set: React.Dispatch<React.SetStateAction<Set<T>>>, key: T) => {
    set((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const onRestore = async (entry: EventItemChangelogEntry) => {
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

  const onApproveEntry = async (entry: EventItemChangelogEntry) => {
    try {
      if (clientMode && sessionToken) {
        await approveFieldPortal({ sessionToken, entryId: entry.id }).unwrap();
      } else {
        await approveFieldStaff({ entryId: entry.id }).unwrap();
      }
    } catch (err) {
      notifyError(apiErrorMessage(err, 'Failed to approve change.'));
    }
  };

  const onRejectEntry = async (entry: EventItemChangelogEntry) => {
    try {
      if (clientMode && sessionToken) {
        await rejectFieldPortal({ sessionToken, entryId: entry.id }).unwrap();
      } else {
        await rejectFieldStaff({ entryId: entry.id }).unwrap();
      }
    } catch (err) {
      notifyError(apiErrorMessage(err, 'Failed to reject change.'));
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: '16px 14px', font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
        Loading history…
      </div>
    );
  }

  if (tree.length === 0) {
    return (
      <div style={{ padding: '16px 14px', font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
        No field changes recorded for this event yet.
      </div>
    );
  }

  return (
    <div style={{ padding: '8px 0' }}>
      {tree.map((eventGroup) => {
        const eventOpen = expandedEvents.has(eventGroup.eventId);
        return (
          <div key={eventGroup.eventId} style={{ borderBottom: '1px solid var(--admin-border)' }}>
            <button
              type="button"
              onClick={() => toggle(setExpandedEvents, eventGroup.eventId)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 14px',
                background: 'var(--admin-bg)',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <ChevronDown
                size={14}
                color="var(--admin-muted)"
                style={{
                  flexShrink: 0,
                  transform: eventOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 0.15s ease',
                }}
              />
              <span style={{ font: '600 12px/1.3 var(--font-sans)', color: 'var(--admin-text)', flex: 1 }}>
                {eventGroup.eventName}
              </span>
              <span style={{ font: '500 10px/1 var(--font-mono)', color: 'var(--admin-muted)' }}>
                {eventGroup.entryCount}
              </span>
            </button>

            {eventOpen
              ? eventGroup.sections.map((section) => {
                  const sectionKey = `${eventGroup.eventId}:${section.sectionName}`;
                  const sectionOpen = expandedSections.has(sectionKey);
                  return (
                    <div key={sectionKey}>
                      <button
                        type="button"
                        onClick={() => toggle(setExpandedSections, sectionKey)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 14px 8px 28px',
                          background: 'var(--admin-surface)',
                          border: 'none',
                          borderTop: '1px solid var(--admin-border)',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <ChevronDown
                          size={12}
                          color="var(--admin-muted)"
                          style={{
                            flexShrink: 0,
                            transform: sectionOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                            transition: 'transform 0.15s ease',
                          }}
                        />
                        <span
                          style={{
                            font: '700 10px/1 var(--font-mono)',
                            letterSpacing: '.05em',
                            textTransform: 'uppercase',
                            color: 'var(--admin-muted)',
                            flex: 1,
                          }}
                        >
                          {section.sectionName}
                        </span>
                        <span style={{ font: '500 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
                          {section.entryCount}
                        </span>
                      </button>

                      {sectionOpen
                        ? section.items.map((itemGroup) => {
                            const itemOpen = expandedItems.has(itemGroup.itemId);
                            const pendingCount = countUnreviewedForReviewer(itemGroup.entries, reviewer);
                            return (
                              <div key={itemGroup.itemId}>
                                <button
                                  type="button"
                                  onClick={() => toggle(setExpandedItems, itemGroup.itemId)}
                                  style={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    padding: '7px 14px 7px 42px',
                                    background:
                                      pendingCount > 0 ? 'rgba(194,65,12,.06)' : 'var(--admin-bg)',
                                    border: 'none',
                                    borderTop: '1px solid var(--admin-border)',
                                    borderLeft:
                                      pendingCount > 0 ? '3px solid #c2410c' : '3px solid transparent',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  <ChevronDown
                                    size={12}
                                    color="var(--admin-muted)"
                                    style={{
                                      flexShrink: 0,
                                      transform: itemOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                                      transition: 'transform 0.15s ease',
                                    }}
                                  />
                                  <span
                                    style={{
                                      font: '500 12px/1.3 var(--font-sans)',
                                      color: 'var(--admin-text)',
                                      flex: 1,
                                      minWidth: 0,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {itemGroup.itemName}
                                  </span>
                                  {pendingCount > 0 ? (
                                    <span
                                      style={{
                                        font: '600 9px/1 var(--font-mono)',
                                        color: '#c2410c',
                                        background: 'rgba(194,65,12,.12)',
                                        padding: '2px 6px',
                                        borderRadius: 999,
                                        flexShrink: 0,
                                      }}
                                    >
                                      Review · {pendingCount}
                                    </span>
                                  ) : null}
                                  <span style={{ font: '500 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
                                    {itemGroup.entries.length}
                                  </span>
                                </button>

                                {itemOpen
                                  ? itemGroup.entries.map((entry) => (
                                      <div key={entry.id} style={{ paddingLeft: 42 }}>
                                        <FieldChangeReviewRow
                                          entry={entry}
                                          itemChangelog={itemGroup.entries}
                                          reviewer={reviewer}
                                          onRestore={onRestore}
                                          onApprove={onApproveEntry}
                                          onReject={onRejectEntry}
                                          onEdit={clientMode ? undefined : onEditField}
                                          showReviewActions
                                        />
                                      </div>
                                    ))
                                  : null}
                              </div>
                            );
                          })
                        : null}
                    </div>
                  );
                })
              : null}
          </div>
        );
      })}
    </div>
  );
};

export default BookingFieldHistoryPanel;
