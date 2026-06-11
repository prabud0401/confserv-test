import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Eye, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import ClearEventItemsMenu from './ClearEventItemsMenu';
import VersionsTab from '@/components/shared/context-tabs/VersionsTab';
import {
  useGetBookingDetailQuery,
  useListEventsForBookingQuery,
  useListItemsForEventQuery,
  useGetBookingJobForBookingQuery,
  useGetBookingChangelogQuery,
  useListEmailsForJobQuery,
  useListPortalEmailsQuery,
  useUpdateEventItemMutation,
  useUpdatePortalEventItemMutation,
  useListEventItemsForBookingQuery,
  useGetPortalBookingChangelogQuery,
  useGetBookingExtractionSourceQuery,
  useGetPortalExtractionSourceQuery,
} from '@/services/bookingEventsApi';
import type { BookingMirrorFullRow } from '@/types/bookingMirror';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { withoutPropertyTableColumns, withoutPropertyInfoRows } from '@/lib/propertyColumnVisibility';
import { useTableView } from '@/features/tableViews/useTableView';
import {
  BOOKING_DETAIL_BOOKING_VIEW_KEY,
  BOOKING_DETAIL_CS_HEADER_KEYS,
  BOOKING_DETAIL_CS_REDUNDANT_KEYS,
  bookingDetailBookingValue,
} from '@/features/bookings/bookingDetailSectionColumns';
import {
  EVENT_DETAIL_EVENT_VIEW_KEY,
  EVENT_DETAIL_CS_HEADER_KEYS,
  EVENT_DETAIL_CS_REDUNDANT_KEYS,
  eventDetailValue,
} from '@/features/bookings/eventDetailSectionColumns';
import BookingJobStatusBadge from '@/features/internal/jobs/BookingJobStatusBadge';
import BookingJobActionCell from '@/features/bookings/BookingJobActionCell';
import { InfoGrid, BookingStageBar } from '@/components/internal/ui';
import { formatUSDateRange } from '@/lib/dateFormat';
import AgendaSidebar, { groupEvents } from '@/components/shared/AgendaSidebar';
import BeoDocumentView from '@/components/shared/BeoDocumentView';
import type { BookingDetailRoutes } from '@/features/bookings/bookingDetailRoutes';
import { useCsBookingsList } from '@/contexts/CsBookingsListContext';
import SectionColumnsButton from '@/components/shell/SectionColumnsButton';
import SectionAiUploadButton from '@/components/shell/SectionAiUploadButton';
import SectionEmailsButton from '@/components/shell/SectionEmailsButton';
import SectionHistoryButton from '@/components/shell/SectionHistoryButton';
import SectionSourceButton from '@/components/shell/SectionSourceButton';
import SourceDocTab from '@/components/shared/context-tabs/SourceDocTab';
import SectionBeoPreviewButton from '@/components/shell/SectionBeoPreviewButton';
import SectionColumnsDrawer from '@/features/tableViews/SectionColumnsDrawer';
import EmailThreadTab from '@/components/shared/context-tabs/EmailThreadTab';
import EventDetailLineItemsPanel from './EventDetailLineItemsPanel';
import ChangelogHistoryButton from './ChangelogHistoryButton';
import LandingWelcomeModal, { type AgendaUploadContext } from '@/pages/client/LandingWelcomeModal';
import BookingFieldHistoryPanel from './BookingFieldHistoryPanel';
import { EVENT_ITEM_FIELD_LABELS } from '@/lib/eventLineItemCatalog';
import { filterChangelogByItemIds, changelogEntryToUpdateBody, type HistoryScope } from '@/lib/eventItemChangelog';
import { countUnreviewedForReviewerInEntries, type Reviewer } from '@/lib/fieldChangeReview';
import { apiErrorMessage, notifyError } from '@/lib/notify';
import { downloadBeoAsPdf } from '@/lib/downloadBeoPdf';
import type { BookingJobEnriched } from '@/types/bookingJob';
import { cs } from '@/features/bookings/csBookingsTableStyles';
import { usePortalOptional } from '@/pages/client/PortalContext';

type CenterView = 'event' | 'beo';
type ContextTab = 'emails' | 'history' | 'source';

const CONTEXT_TAB_LABELS: Record<ContextTab, string> = {
  emails: 'Emails',
  history: 'History',
  source: 'Source',
};

const CONTEXT_PANEL_WIDTH = 400;
const CONTEXT_PANEL_RAIL_WIDTH = 52;

function historyScopeTitle(scope: HistoryScope, items: { id: number; item_name: string }[]): string {
  switch (scope.level) {
    case 'booking':
    case 'event':
      return 'History';
    case 'section':
      return `History · ${scope.sectionName}`;
    case 'item': {
      const item = items.find((it) => it.id === scope.itemId);
      return `History · ${item?.item_name ?? 'Item'}`;
    }
    case 'field':
      return `History · ${EVENT_ITEM_FIELD_LABELS[scope.fieldKey] ?? scope.fieldKey}`;
  }
}

type Props = {
  routes?: BookingDetailRoutes;
  initialActiveEventId?: number | null;
  /** Client portal: use portal payload instead of staff API queries */
  clientMode?: boolean;
  mirrorBookingId?: number;
};

const BookingEventsWorkspaceView: React.FC<Props> = ({
  routes,
  initialActiveEventId = null,
  clientMode = false,
  mirrorBookingId,
}) => {
  const portal = usePortalOptional();
  const isClient = clientMode || Boolean(portal);
  const { hidePropertyColumn } = useAdminPropertyFilter();
  const { setDetailHeader } = useCsBookingsList();
  const { bookingId } = useParams<{ bookingId: string }>();
  const id = mirrorBookingId ?? Number(bookingId);

  const { data: bookingStaff, isFetching: loadingBookingStaff, isError } = useGetBookingDetailQuery(id, {
    skip: !id || isNaN(id) || isClient,
  });
  const { data: eventsStaff = [], isFetching: loadingEventsStaff } = useListEventsForBookingQuery(id, {
    skip: !id || isNaN(id) || isClient,
  });
  const { data: bookingJob } = useGetBookingJobForBookingQuery(id, {
    skip: !id || isNaN(id) || isClient,
  });
  const { data: bookingChangelogStaff = [] } = useGetBookingChangelogQuery(id, {
    skip: !id || isNaN(id) || isClient,
  });
  const { data: extractionSourceStaff } = useGetBookingExtractionSourceQuery(id, {
    skip: !id || isNaN(id) || isClient,
  });
  const { data: extractionSourcePortal } = useGetPortalExtractionSourceQuery(portal?.sessionToken ?? '', {
    skip: !isClient || !portal?.sessionToken,
  });
  const extractionJobCount = isClient
    ? extractionSourcePortal?.jobs?.length ?? 0
    : extractionSourceStaff?.jobs?.length ?? 0;
  const hasExtractionJobs = extractionJobCount > 0;
  const { data: jobEmailsStaff = [] } = useListEmailsForJobQuery(bookingJob?.id ?? 0, {
    skip: !bookingJob?.id || isClient,
  });
  const { data: portalEmails = [] } = useListPortalEmailsQuery(portal?.sessionToken ?? '', {
    skip: !isClient || !portal?.sessionToken,
  });
  const jobEmails = isClient ? portalEmails : jobEmailsStaff;
  const clientJobId = portal?.jobId ?? null;
  const clientJobStatus = portal?.jobStatus ?? null;
  const { data: bookingItemsStaff = [] } = useListEventItemsForBookingQuery(id, {
    skip: !id || isNaN(id) || isClient,
  });

  const booking = isClient && portal ? portal.booking : bookingStaff;
  const events = isClient && portal ? portal.events : eventsStaff;
  const bookingItems = isClient && portal ? portal.items : bookingItemsStaff;
  const { data: bookingChangelogPortal = [] } = useGetPortalBookingChangelogQuery(portal?.sessionToken ?? '', {
    skip: !isClient || !portal?.sessionToken,
  });
  const bookingChangelog = isClient ? bookingChangelogPortal : bookingChangelogStaff;
  const loadingBooking = isClient ? false : loadingBookingStaff;
  const loadingEvents = isClient ? false : loadingEventsStaff;

  const [activeEventId, setActiveEventId] = useState<number | null>(initialActiveEventId);
  const [bookingInfoCollapsed, setBookingInfoCollapsed] = useState(true);
  const [eventInfoCollapsed, setEventInfoCollapsed] = useState(true);
  const [bookingColumnsOpen, setBookingColumnsOpen] = useState(false);
  const [eventColumnsOpen, setEventColumnsOpen] = useState(false);
  const [centerView, setCenterView] = useState<CenterView>('event');
  const [contextTab, setContextTab] = useState<ContextTab | null>(null);
  const hasAutoOpenedContextRef = useRef(false);
  const [contextPanelExpanded, setContextPanelExpanded] = useState(true);
  const [historyScope, setHistoryScope] = useState<HistoryScope>({ level: 'event' });
  const [editFieldTarget, setEditFieldTarget] = useState<{ itemId: number; fieldKey: string } | null>(
    null,
  );
  const [aiUploadOpen, setAiUploadOpen] = useState(false);
  const [historyPanelTab, setHistoryPanelTab] = useState<'changes' | 'versions'>('changes');
  const [beoExportBundle, setBeoExportBundle] = useState<{
    events: typeof events;
    elementId: string;
    filename: string;
  } | null>(null);
  const autoOpenedForReviewRef = useRef(false);

  const openAiUpload = useCallback(() => {
    setCenterView('event');
    setAiUploadOpen(true);
  }, []);

  const agendaUploadContext = useMemo((): AgendaUploadContext | null => {
    if (!booking) return null;
    const token = isClient ? portal?.sessionToken : bookingJob?.session_link;
    if (!token?.trim()) return null;

    const daySet = new Set<string>();
    for (const ev of events) {
      if (ev.start_date) daySet.add(ev.start_date.slice(0, 10));
    }
    const contactParts = (booking.booking_contact_name || 'Guest').trim().split(/\s+/);
    return {
      sessionToken: token.trim(),
      booking,
      events,
      eventDays: [...daySet].sort(),
      clientFirstName: contactParts[0] || 'Guest',
      hotelName: isClient
        ? portal?.hotelName ?? booking.property_name ?? 'Hotel'
        : booking.property_name ?? 'Hotel',
      hotelCity: isClient ? portal?.hotelCity ?? '' : '',
      coordinatorName:
        booking.service_manager_name || booking.owning_user_name || 'Your Coordinator',
      property: isClient ? portal?.property ?? null : null,
    };
  }, [booking, events, isClient, portal, bookingJob?.session_link]);

  const reviewer: Reviewer = isClient ? 'client' : 'admin';
  const pendingReviewCount = useMemo(
    () => countUnreviewedForReviewerInEntries(bookingChangelog, reviewer),
    [bookingChangelog, reviewer],
  );
  const hasPendingReview = pendingReviewCount > 0;

  const activeEvent = useMemo(
    () => events.find((ev) => ev.id === activeEventId) ?? null,
    [events, activeEventId],
  );

  useEffect(() => {
    if (events.length === 0) {
      setActiveEventId(null);
      return;
    }
    setActiveEventId((prev) => {
      if (prev != null && events.some((ev) => ev.id === prev)) return prev;
      if (initialActiveEventId != null && events.some((ev) => ev.id === initialActiveEventId)) {
        return initialActiveEventId;
      }
      return events[0]?.id ?? null;
    });
  }, [events, initialActiveEventId]);

  useEffect(() => {
    autoOpenedForReviewRef.current = false;
  }, [id]);

  useEffect(() => {
    if (hasPendingReview) {
      autoOpenedForReviewRef.current = true;
      setContextTab('history');
      setContextPanelExpanded(true);
      setHistoryScope({ level: 'booking' });
      return;
    }
    if (autoOpenedForReviewRef.current) {
      autoOpenedForReviewRef.current = false;
      setContextTab(null);
      setHistoryScope({ level: 'event' });
    }
  }, [hasPendingReview]);

  useEffect(() => {
    if (hasAutoOpenedContextRef.current || contextTab !== null) return;
    if (hasExtractionJobs) {
      hasAutoOpenedContextRef.current = true;
      setContextTab('source');
    }
  }, [hasExtractionJobs, contextTab]);

  useEffect(() => {
    setCenterView('event');
    setEditFieldTarget(null);
    if (hasPendingReview) {
      setContextTab('history');
      setContextPanelExpanded(true);
    }
  }, [activeEventId, hasPendingReview]);

  const eId = activeEvent?.id ?? 0;
  const { data: itemsStaff = [], isFetching: loadingItemsStaff } = useListItemsForEventQuery(eId, {
    skip: !eId || isClient,
  });
  const items = isClient && portal
    ? portal.items.filter((it) => it.mirror_event_id === eId)
    : itemsStaff;
  const loadingItems = isClient ? false : loadingItemsStaff;
  const { isLoading: eventChangelogLoading } = useGetBookingChangelogQuery(id, {
    skip: !id || isNaN(id) || isClient,
  });
  const [updateItemStaff] = useUpdateEventItemMutation();
  const [updateItemPortal] = useUpdatePortalEventItemMutation();

  const eventChangelog = useMemo(() => {
    const ids = new Set(items.map((it) => it.id));
    return filterChangelogByItemIds(bookingChangelog, ids);
  }, [bookingChangelog, items]);

  const scopedEvents = useMemo(
    () => (activeEvent ? [activeEvent] : []),
    [activeEvent],
  );

  const historyPanelEvents = historyScope.level === 'booking' ? events : scopedEvents;
  const historyPanelItems = historyScope.level === 'booking' ? bookingItems : items;

  const bookingView = useTableView<BookingMirrorFullRow>(BOOKING_DETAIL_BOOKING_VIEW_KEY);
  const eventFieldView = useTableView(EVENT_DETAIL_EVENT_VIEW_KEY);

  const bookingFieldColumns = useMemo(
    () => withoutPropertyTableColumns(bookingView.columns, hidePropertyColumn),
    [bookingView.columns, hidePropertyColumn],
  );

  const headerInfoKeys = useMemo(() => new Set<string>(BOOKING_DETAIL_CS_HEADER_KEYS), []);
  const eventHeaderInfoKeys = useMemo(() => new Set<string>(EVENT_DETAIL_CS_HEADER_KEYS), []);

  const { headerInfoItems, detailInfoItems } = useMemo(() => {
    if (!booking) return { headerInfoItems: [], detailInfoItems: [] };
    const all = bookingFieldColumns.map((col) => ({
      key: String(col.key),
      label: col.label,
      value: bookingDetailBookingValue(booking, String(col.key)),
    }));
    return {
      headerInfoItems: all
        .filter((item) => headerInfoKeys.has(item.key) && !BOOKING_DETAIL_CS_REDUNDANT_KEYS.has(item.key))
        .map(({ label, value }) => ({ label, value })),
      detailInfoItems: all
        .filter(
          (item) =>
            !headerInfoKeys.has(item.key) && !BOOKING_DETAIL_CS_REDUNDANT_KEYS.has(item.key),
        )
        .map(({ label, value }) => ({ label, value })),
    };
  }, [booking, bookingFieldColumns, headerInfoKeys]);

  const { eventHeaderInfoItems, eventDetailInfoItems } = useMemo(() => {
    if (!activeEvent) return { eventHeaderInfoItems: [], eventDetailInfoItems: [] };
    const all = eventFieldView.columns.map((col) => ({
      key: String(col.key),
      label: col.label,
      value: eventDetailValue(activeEvent, String(col.key)),
    }));
    return {
      eventHeaderInfoItems: all
        .filter((item) => eventHeaderInfoKeys.has(item.key) && !EVENT_DETAIL_CS_REDUNDANT_KEYS.has(item.key))
        .map(({ label, value }) => ({ label, value })),
      eventDetailInfoItems: all
        .filter(
          (item) =>
            !eventHeaderInfoKeys.has(item.key) && !EVENT_DETAIL_CS_REDUNDANT_KEYS.has(item.key),
        )
        .map(({ label, value }) => ({ label, value })),
    };
  }, [activeEvent, eventFieldView.columns, eventHeaderInfoKeys]);

  useEffect(() => {
    if (isClient || !booking) return;
    setDetailHeader({
      bookingName: booking.booking_name,
      bookingStatus: booking.custom_booking_status_name,
      jobStatus: bookingJob?.status ?? null,
      eventName: activeEvent?.event_name ?? null,
    });
    return () => setDetailHeader(null);
  }, [booking, bookingJob?.status, activeEvent?.event_name, setDetailHeader, isClient]);

  const restoreEventChangelogEntry = useCallback(
    async (entry: Parameters<typeof changelogEntryToUpdateBody>[0]) => {
      try {
        const body = changelogEntryToUpdateBody(entry);
        if (isClient && portal?.sessionToken) {
          await updateItemPortal({ sessionToken: portal.sessionToken, itemId: entry.event_item_id, body }).unwrap();
        } else {
          await updateItemStaff({ itemId: entry.event_item_id, body }).unwrap();
        }
      } catch (err) {
        notifyError(apiErrorMessage(err, 'Failed to restore value.'));
      }
    },
    [isClient, portal?.sessionToken, updateItemPortal, updateItemStaff],
  );

  const openHistoryPanel = useCallback((scope: HistoryScope) => {
    setCenterView('event');
    setContextTab('history');
    setContextPanelExpanded(true);
    setHistoryScope(scope);
  }, []);

  const handleEditField = useCallback(
    (itemId: number, fieldKey: string) => {
      setCenterView('event');
      setContextTab('history');
      setContextPanelExpanded(true);
      setHistoryScope({ level: 'field', itemId, fieldKey });
      setEditFieldTarget({ itemId, fieldKey });
    },
    [],
  );

  const eventGroups = useMemo(
    () => groupEvents(events, booking?.arrival_date ?? null),
    [events, booking?.arrival_date],
  );

  const hasBeoNumbers = useMemo(() => events.some((ev) => ev.beo_number != null), [events]);

  const beoGroupEvents = useMemo(() => {
    if (!activeEvent) return [];
    if (activeEvent.beo_number == null) return [activeEvent];
    return events.filter((ev) => ev.beo_number === activeEvent.beo_number);
  }, [events, activeEvent]);

  const downloadBeoGroupPdf = useCallback(
    (groupEvents: typeof events, label: string) => {
      if (!booking || groupEvents.length === 0) return;
      const primary = groupEvents[0]!;
      if (groupEvents.length === 1 && !primary.beo_number) {
        void downloadBeoAsPdf(
          'beo-document',
          `BEO_${booking.booking_name?.replace(/[^\w.-]+/g, '_') || 'document'}.pdf`,
        );
        return;
      }
      setBeoExportBundle({
        events: groupEvents,
        elementId: 'beo-export-bundle',
        filename: `BEO_${label.replace(/[^\w.-]+/g, '_')}.pdf`,
      });
    },
    [booking],
  );

  useEffect(() => {
    if (!beoExportBundle) return;
    const timer = window.setTimeout(() => {
      void downloadBeoAsPdf(beoExportBundle.elementId, beoExportBundle.filename).finally(() => {
        setBeoExportBundle(null);
      });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [beoExportBundle]);

  const propertyId = activeEvent?.mirror_property_id ?? booking?.mirror_property_id ?? 0;

  if (isClient && !portal) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-muted)' }}>
        Loading portal…
      </div>
    );
  }

  if (!id || isNaN(id)) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-dim)' }}>
        Invalid booking ID.
      </div>
    );
  }

  if (loadingBooking) {
    return <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-muted)' }}>Loading…</div>;
  }

  if (isError || !booking) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-dim)' }}>
        Booking not found.
        {!isClient ? (
          <>
            {' '}
            <Link to={routes?.listPath ?? '/cs/bookings'} className="underline" style={{ color: 'var(--accent-blue)' }}>
              Back
            </Link>
          </>
        ) : null}
      </div>
    );
  }

  const jobStatus = bookingJob?.status ?? 'PENDING';
  const sessionToken = bookingJob?.session_link;
  const onPreviewLink = () => {
    if (sessionToken) window.open(`/client/${sessionToken}`, '_blank');
  };

  const jobAsEnriched: BookingJobEnriched | undefined = bookingJob
    ? {
        ...bookingJob,
        booking_name: booking.booking_name,
        account_name: booking.account_name,
        property_name: booking.property_name,
        arrival_date: booking.arrival_date,
        departure_date: booking.departure_date,
        custom_booking_status_name: booking.custom_booking_status_name,
        event_count: booking.event_count,
        booking_created_at: booking.created_at,
      }
    : undefined;

  const dateRange = formatUSDateRange(booking.arrival_date, booking.departure_date);

  const sourcePanelItemId =
    historyScope.level === 'item' || historyScope.level === 'field' ? historyScope.itemId : null;

  const contextPanelTitle =
    centerView === 'beo'
      ? 'BEO Preview'
      : contextTab
        ? contextTab === 'history'
          ? historyScopeTitle(historyScope, items)
          : CONTEXT_TAB_LABELS[contextTab]
        : 'Event details';

  const openContextTab = (tab: ContextTab) => {
    setCenterView('event');
    setContextTab(tab);
    setContextPanelExpanded(true);
    if (tab === 'history') setHistoryScope({ level: 'event' });
  };

  const bookingInfoHeaderActions = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <SectionAiUploadButton
        onClick={openAiUpload}
        active={aiUploadOpen}
        ariaLabel="Upload agenda document"
        comingSoon={false}
      />
      {!isClient ? (
        <SectionColumnsButton
          onClick={() => setBookingColumnsOpen(true)}
          ariaLabel="Configure booking detail fields"
        />
      ) : null}
    </div>
  );

  const toggleBeoPreview = () => {
    if (centerView === 'beo') {
      setCenterView('event');
      return;
    }
    setCenterView('beo');
    setContextTab(null);
  };

  const contextPanelToggleStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
    padding: 0,
    borderRadius: 9999,
    background: 'transparent',
    border: '1px solid var(--admin-border)',
    color: 'var(--admin-dim)',
    cursor: 'pointer',
    flexShrink: 0,
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        overflow: 'hidden',
      }}
    >
      {/* Booking header — staff only */}
      {!isClient ? (
      <div style={{ flexShrink: 0, overflowY: 'auto', maxHeight: '42%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 12px',
            borderBottom: '1px solid var(--admin-border)',
            background: 'var(--admin-surface)',
          }}
        >
          <div style={{ flex: 1, minWidth: 0, maxWidth: 520 }}>
            <BookingStageBar
              bookingStatus={booking.custom_booking_status_name}
              jobStatus={bookingJob?.status}
              compact
            />
          </div>
          <BookingJobStatusBadge status={jobStatus} />
          {sessionToken ? (
            <button
              type="button"
              onClick={onPreviewLink}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 9999,
                background: 'transparent',
                border: '1px solid var(--admin-border)',
                font: '500 11px/1 var(--font-sans)',
                color: 'var(--admin-dim)',
                cursor: 'pointer',
              }}
            >
              <Eye size={12} color="currentColor" /> Preview Link
            </button>
          ) : null}
          <div style={{ flex: 1, minWidth: 8 }} />
          <BookingJobActionCell
            job={jobAsEnriched}
            mirrorBookingId={id}
            alwaysShowWorkflow
          />
        </div>

        <div style={{ padding: '8px 12px' }}>
          <InfoGrid
            headerItems={headerInfoItems}
            items={detailInfoItems}
            columns={4}
            collapsed={bookingInfoCollapsed}
            onToggle={() => setBookingInfoCollapsed((v) => !v)}
            headerActions={bookingInfoHeaderActions}
          />
        </div>
      </div>
      ) : (
      <div style={{ flexShrink: 0, padding: '8px 12px', borderBottom: '1px solid var(--admin-border)', background: 'var(--admin-surface)' }}>
        <InfoGrid
          headerItems={headerInfoItems}
          items={detailInfoItems}
          columns={4}
          collapsed={bookingInfoCollapsed}
          onToggle={() => setBookingInfoCollapsed((v) => !v)}
          headerActions={bookingInfoHeaderActions}
        />
      </div>
      )}

      {/* 3-panel workspace body */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
        <AgendaSidebar
          accountName={booking.account_name || booking.booking_name}
          dateRange={dateRange}
          propertyName={hidePropertyColumn ? null : booking.property_name}
          groups={eventGroups}
          activeEventId={activeEvent?.id ?? null}
          activeBeoNumber={activeEvent?.beo_number ?? null}
          isBeoTab={false}
          onSelect={setActiveEventId}
          totalEvents={events.length}
          compact
          headerActions={
            isClient ? undefined : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {hasBeoNumbers ? (
                <button
                  type="button"
                  title="Download all BEOs as PDF"
                  aria-label="Download all BEOs as PDF"
                  onClick={() => downloadBeoGroupPdf(events, booking.booking_name || 'all_events')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 26,
                    height: 26,
                    padding: 0,
                    borderRadius: 6,
                    border: '1px solid var(--admin-border)',
                    background: 'var(--admin-bg)',
                    color: 'var(--admin-text)',
                    cursor: 'pointer',
                  }}
                >
                  <Download size={13} />
                </button>
              ) : null}
              <SectionHistoryButton
                onClick={() => openHistoryPanel({ level: 'booking' })}
                active={contextTab === 'history' && historyScope.level === 'booking'}
                changeCount={pendingReviewCount || bookingChangelog.length}
                ariaLabel="View field change history"
              />
              <SectionColumnsButton
                onClick={() => setEventColumnsOpen(true)}
                ariaLabel="Configure event detail fields"
              />
            </div>
            )
          }
          onDownloadBeoGroup={
            isClient
              ? undefined
              : (beoNum, groupEvents) =>
                  downloadBeoGroupPdf(groupEvents, `BEO_${beoNum}`)
          }
        />

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0, background: 'var(--admin-bg)' }}>
          {loadingEvents ? (
            <div style={{ padding: 24, font: '400 13px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
              Loading events…
            </div>
          ) : !activeEvent ? (
            <div style={{ padding: 24, font: '400 13px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>
              No events for this booking.
            </div>
          ) : centerView === 'beo' ? (
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
              <div
                style={{
                  background: '#fff',
                  margin: 10,
                  border: '1px solid var(--admin-border)',
                  borderRadius: 8,
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,.05)',
                }}
              >
                <BeoDocumentView
                  booking={booking}
                  activeEvent={activeEvent}
                  beoGroupEvents={
                    activeEvent.beo_number != null && beoGroupEvents.length > 1
                      ? beoGroupEvents
                      : undefined
                  }
                  bookingId={id}
                />
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
              <div style={{ padding: '8px 12px' }}>
                <InfoGrid
                  headerItems={eventHeaderInfoItems}
                  items={withoutPropertyInfoRows(eventDetailInfoItems, hidePropertyColumn)}
                  columns={4}
                  collapsed={eventInfoCollapsed}
                  onToggle={() => setEventInfoCollapsed((v) => !v)}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div style={{ ...cs.toolbar, borderTop: '1px solid var(--admin-border)' }}>
                  <span style={{ ...cs.thLabel, fontSize: 11 }}>Line items ({items.length})</span>
                  <ChangelogHistoryButton
                    title="Event line item history"
                    entries={eventChangelog}
                    isLoading={eventChangelogLoading}
                    showItemName
                    showFieldName
                    iconSize={14}
                    ariaLabel="History for all line items in this event"
                    onRestore={(entry) => void restoreEventChangelogEntry(entry)}
                    onOpenInPanel={() => openHistoryPanel({ level: 'event' })}
                  />
                  <div style={cs.toolbarSpacer} />
                  {!isClient && activeEvent ? (
                    <ClearEventItemsMenu
                      mirrorEventId={eId}
                      mirrorBookingId={id}
                      eventItems={items}
                      bookingItems={bookingItems}
                    />
                  ) : null}
                </div>
                <EventDetailLineItemsPanel
                  mirrorEventId={eId}
                  mirrorBookingId={id}
                  propertyId={propertyId}
                  items={items}
                  loadingItems={loadingItems}
                  onOpenHistory={openHistoryPanel}
                  clientMode={isClient}
                  sessionToken={portal?.sessionToken}
                  editFieldTarget={editFieldTarget}
                  onClearEditFieldTarget={() => setEditFieldTarget(null)}
                />
              </div>
            </div>
          )}
        </div>

        <aside
          style={{
            width: contextPanelExpanded ? CONTEXT_PANEL_WIDTH : CONTEXT_PANEL_RAIL_WIDTH,
            maxWidth: contextPanelExpanded ? '38vw' : undefined,
            flexShrink: 0,
            borderLeft: '1px solid var(--admin-border)',
            background: 'var(--admin-bg)',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            transition: 'width 0.2s ease',
          }}
        >
          {contextPanelExpanded ? (
            <>
              <div
                style={{
                  padding: '10px 14px',
                  borderBottom: '1px solid var(--admin-border)',
                  background: 'var(--admin-surface)',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <button
                  type="button"
                  aria-label="Minimize context panel"
                  title="Minimize"
                  onClick={() => setContextPanelExpanded(false)}
                  style={contextPanelToggleStyle}
                >
                  <ChevronRight size={14} color="currentColor" />
                </button>
                <span style={{ ...cs.thLabel, fontSize: 11, flex: 1, minWidth: 0 }}>
                  {contextPanelTitle}
                </span>
                <SectionBeoPreviewButton
                  onClick={toggleBeoPreview}
                  active={centerView === 'beo'}
                  ariaLabel="BEO Preview"
                />
                {centerView !== 'beo' && !isClient && activeEvent ? (
                  <ClearEventItemsMenu
                    mirrorEventId={eId}
                    mirrorBookingId={id}
                    eventItems={items}
                    bookingItems={bookingItems}
                  />
                ) : null}
                <SectionEmailsButton
                  onClick={() => openContextTab('emails')}
                  active={contextTab === 'emails'}
                  emailCount={jobEmails.length}
                  ariaLabel="Emails for this booking"
                />
                <SectionHistoryButton
                  onClick={() => openContextTab('history')}
                  active={contextTab === 'history'}
                  changeCount={pendingReviewCount || eventChangelog.length}
                  ariaLabel="View change history for this event"
                />
                {hasExtractionJobs ? (
                  <SectionSourceButton
                    onClick={() => openContextTab('source')}
                    active={contextTab === 'source'}
                    ariaLabel="View extraction source document"
                  />
                ) : null}
              </div>
              <div
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflow: contextTab === 'emails' ? 'hidden' : 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {centerView === 'beo' ? null : contextTab === 'emails' ? (
                  <div
                    style={{
                      padding: '10px 12px',
                      flex: 1,
                      minHeight: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                    }}
                  >
                    {(isClient ? clientJobId : bookingJob?.id) ? (
                      <EmailThreadTab
                        jobId={(isClient ? clientJobId : bookingJob?.id)!}
                        booking={booking}
                        jobStatus={isClient ? clientJobStatus : bookingJob?.status}
                        clientMode={isClient}
                        sessionToken={portal?.sessionToken}
                        assignedStaffEmail={portal?.assignedStaffEmail}
                        coordinatorName={portal?.coordinatorName}
                      />
                    ) : (
                      <div
                        style={{
                          padding: 24,
                          textAlign: 'center',
                          font: '400 13px/1.5 var(--font-sans)',
                          color: 'var(--admin-dim)',
                        }}
                      >
                        {isClient
                          ? 'Messages with your conference coordinator will appear here.'
                          : 'No ConfServ job linked to this booking yet. Emails appear after initiation.'}
                      </div>
                    )}
                  </div>
                ) : contextTab === 'history' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        gap: 4,
                        padding: '8px 12px 0',
                        borderBottom: '1px solid var(--admin-border)',
                        flexShrink: 0,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setHistoryPanelTab('changes')}
                        style={{
                          padding: '6px 10px',
                          border: 'none',
                          borderRadius: 6,
                          cursor: 'pointer',
                          font: '600 10px/1 var(--font-mono)',
                          letterSpacing: '.06em',
                          textTransform: 'uppercase',
                          background: historyPanelTab === 'changes' ? 'var(--admin-surface)' : 'transparent',
                          color: historyPanelTab === 'changes' ? 'var(--admin-text)' : 'var(--admin-muted)',
                          borderBottom:
                            historyPanelTab === 'changes'
                              ? '2px solid var(--accent-blue)'
                              : '2px solid transparent',
                        }}
                      >
                        Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setHistoryPanelTab('versions')}
                        style={{
                          padding: '6px 10px',
                          border: 'none',
                          borderRadius: 6,
                          cursor: 'pointer',
                          font: '600 10px/1 var(--font-mono)',
                          letterSpacing: '.06em',
                          textTransform: 'uppercase',
                          background: historyPanelTab === 'versions' ? 'var(--admin-surface)' : 'transparent',
                          color: historyPanelTab === 'versions' ? 'var(--admin-text)' : 'var(--admin-muted)',
                          borderBottom:
                            historyPanelTab === 'versions'
                              ? '2px solid var(--accent-blue)'
                              : '2px solid transparent',
                        }}
                      >
                        Versions
                      </button>
                    </div>
                    <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
                      {historyPanelTab === 'versions' ? (
                        <div style={{ padding: '10px 12px' }}>
                          <VersionsTab bookingId={id} />
                        </div>
                      ) : (
                        <BookingFieldHistoryPanel
                          bookingId={id}
                          events={historyPanelEvents}
                          items={historyPanelItems}
                          enabled={contextTab === 'history'}
                          scope={historyScope}
                          clientMode={isClient}
                          sessionToken={portal?.sessionToken}
                          onEditField={isClient ? undefined : handleEditField}
                        />
                      )}
                    </div>
                  </div>
                ) : contextTab === 'source' ? (
                  <div style={{ padding: '10px 12px', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                    <SourceDocTab
                      bookingId={id}
                      selectedItemId={sourcePanelItemId}
                      clientMode={isClient}
                      sessionToken={portal?.sessionToken}
                    />
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                padding: '10px 0',
                flex: 1,
              }}
            >
              <button
                type="button"
                aria-label="Expand context panel"
                title="Expand"
                onClick={() => setContextPanelExpanded(true)}
                style={contextPanelToggleStyle}
              >
                <ChevronLeft size={14} color="currentColor" />
              </button>
              <SectionBeoPreviewButton
                onClick={toggleBeoPreview}
                active={centerView === 'beo'}
                ariaLabel="BEO Preview"
              />
              {!isClient && activeEvent ? (
                <ClearEventItemsMenu
                  mirrorEventId={eId}
                  mirrorBookingId={id}
                  eventItems={items}
                  bookingItems={bookingItems}
                />
              ) : null}
              <SectionEmailsButton
                onClick={() => openContextTab('emails')}
                active={contextTab === 'emails'}
                emailCount={jobEmails.length}
                ariaLabel="Emails for this booking"
              />
              <SectionHistoryButton
                onClick={() => openContextTab('history')}
                active={contextTab === 'history'}
                changeCount={pendingReviewCount || eventChangelog.length}
                ariaLabel="View change history for this event"
              />
              {hasExtractionJobs ? (
                <SectionSourceButton
                  onClick={() => openContextTab('source')}
                  active={contextTab === 'source'}
                  ariaLabel="View extraction source document"
                />
              ) : null}
            </div>
          )}
        </aside>
      </div>

      <LandingWelcomeModal
        open={aiUploadOpen}
        startInUpload
        context={agendaUploadContext}
        staffMode={!isClient}
        onStartForm={() => setAiUploadOpen(false)}
        onClose={() => setAiUploadOpen(false)}
      />

      {beoExportBundle && booking ? (
        <div
          aria-hidden
          style={{
            position: 'fixed',
            left: -10000,
            top: 0,
            width: '8.5in',
            pointerEvents: 'none',
            opacity: 0,
          }}
        >
          <div id={beoExportBundle.elementId}>
            {beoExportBundle.events.length === 1 ||
            (beoExportBundle.events[0]?.beo_number != null &&
              beoExportBundle.events.every(
                (ev) => ev.beo_number === beoExportBundle.events[0]?.beo_number,
              )) ? (
              <BeoDocumentView
                booking={booking}
                activeEvent={beoExportBundle.events[0]!}
                beoGroupEvents={
                  beoExportBundle.events.length > 1 ? beoExportBundle.events : undefined
                }
                bookingId={id}
                documentElementId="beo-export-bundle-doc"
              />
            ) : (
              beoExportBundle.events.map((ev, idx) => (
                <div
                  key={ev.id}
                  style={idx > 0 ? { breakBefore: 'page', pageBreakBefore: 'always' } : undefined}
                >
                  <BeoDocumentView
                    booking={booking}
                    activeEvent={ev}
                    bookingId={id}
                    documentElementId={`beo-export-${ev.id}`}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {!isClient ? (
      <>
      <SectionColumnsDrawer
        open={bookingColumnsOpen}
        onClose={() => setBookingColumnsOpen(false)}
        viewKey={BOOKING_DETAIL_BOOKING_VIEW_KEY}
        title="Booking details fields"
        subtitle="Show, hide, and reorder booking detail fields"
        onSaved={() => void bookingView.refetch()}
      />

      <SectionColumnsDrawer
        open={eventColumnsOpen}
        onClose={() => setEventColumnsOpen(false)}
        viewKey={EVENT_DETAIL_EVENT_VIEW_KEY}
        title="Event detail fields"
        subtitle="Show, hide, and reorder event detail fields"
        onSaved={() => void eventFieldView.refetch()}
      />
      </>
      ) : null}
    </div>
  );
};

export default BookingEventsWorkspaceView;
