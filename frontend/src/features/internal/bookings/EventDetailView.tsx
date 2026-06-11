import React, { useCallback, useMemo, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { withoutPropertyInfoRows } from '@/lib/propertyColumnVisibility';
import {
  useListEventsForBookingQuery,
  useListItemsForEventQuery,
  useGetBookingDetailQuery,
  useGetBookingChangelogQuery,
  useGetBookingJobForBookingQuery,
  useListEmailsForJobQuery,
  useUpdateEventItemMutation,
} from '@/services/bookingEventsApi';
import { useTableView } from '@/features/tableViews/useTableView';
import {
  EVENT_DETAIL_EVENT_VIEW_KEY,
  EVENT_DETAIL_CS_HEADER_KEYS,
  EVENT_DETAIL_CS_REDUNDANT_KEYS,
  eventDetailValue,
} from '@/features/bookings/eventDetailSectionColumns';
import PullButton from './PullButton';
import {
  Breadcrumb,
  InfoGrid,
  StatusBadge,
} from '@/components/internal/ui';
import type { BookingEventRow } from '@/types/bookingMirror';
import {
  bookingDetailPath,
  type BookingDetailRoutes,
} from '@/features/bookings/bookingDetailRoutes';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { useCsBookingsList } from '@/contexts/CsBookingsListContext';
import SectionColumnsButton from '@/components/shell/SectionColumnsButton';
import SectionBeoPreviewButton from '@/components/shell/SectionBeoPreviewButton';
import SectionAiUploadButton from '@/components/shell/SectionAiUploadButton';
import SectionEmailsButton from '@/components/shell/SectionEmailsButton';
import SectionHistoryButton from '@/components/shell/SectionHistoryButton';
import SectionColumnsDrawer from '@/features/tableViews/SectionColumnsDrawer';
import EventDetailLineItemsPanel from './EventDetailLineItemsPanel';
import ChangelogHistoryButton from './ChangelogHistoryButton';
import BookingBeoPreviewDrawer from './BookingBeoPreviewDrawer';
import LandingWelcomeModal, { type AgendaUploadContext } from '@/pages/client/LandingWelcomeModal';
import BookingEmailsDrawer from './BookingEmailsDrawer';
import BookingFieldHistoryDrawer from './BookingFieldHistoryDrawer';
import { filterChangelogByItemIds, changelogEntryToUpdateBody } from '@/lib/eventItemChangelog';
import { apiErrorMessage, notifyError } from '@/lib/notify';
import { cs } from '@/features/bookings/csBookingsTableStyles';

type EventSectionDrawer = 'event';

const SECTION_DRAWERS: Record<
  EventSectionDrawer,
  { viewKey: string; title: string; subtitle: string }
> = {
  event: {
    viewKey: EVENT_DETAIL_EVENT_VIEW_KEY,
    title: 'Event detail fields',
    subtitle: 'Show, hide, and reorder event detail fields',
  },
};

type Props = {
  routes?: BookingDetailRoutes;
};

const EventDetailView: React.FC<Props> = ({ routes }) => {
  const location = useLocation();
  const { basePath } = useStaffPrefix();
  const defaultRoutes: BookingDetailRoutes = {
    listPath: `${basePath}/bookings`,
    bookingBasePath: `${basePath}/bookings`,
  };
  const r = routes || defaultRoutes;
  const { hidePropertyColumn } = useAdminPropertyFilter();
  const { setDetailHeader } = useCsBookingsList();
  const isCsView = location.pathname.includes('/bookings/events/');

  const { bookingId, eventId } = useParams<{ bookingId: string; eventId: string }>();
  const bId = Number(bookingId);
  const eId = Number(eventId);

  const { data: booking } = useGetBookingDetailQuery(bId, { skip: !bId || isNaN(bId) });
  const { data: events = [] } = useListEventsForBookingQuery(bId, { skip: !bId || isNaN(bId) });
  const event = events.find((e) => e.id === eId);
  const { data: items = [], isFetching: loadingItems } = useListItemsForEventQuery(eId, {
    skip: !eId || isNaN(eId),
  });

  const { data: bookingChangelog = [], isLoading: eventChangelogLoading } = useGetBookingChangelogQuery(
    bId,
    { skip: !bId || isNaN(bId) },
  );
  const { data: bookingJob } = useGetBookingJobForBookingQuery(bId, {
    skip: !bId || isNaN(bId),
  });
  const { data: jobEmails = [] } = useListEmailsForJobQuery(bookingJob?.id ?? 0, {
    skip: !bookingJob?.id,
  });
  const [updateItem] = useUpdateEventItemMutation();

  const eventChangelog = useMemo(() => {
    const ids = new Set(items.map((it) => it.id));
    return filterChangelogByItemIds(bookingChangelog, ids);
  }, [bookingChangelog, items]);

  const restoreEventChangelogEntry = async (
    entry: Parameters<typeof changelogEntryToUpdateBody>[0],
  ) => {
    try {
      await updateItem({
        itemId: entry.event_item_id,
        body: changelogEntryToUpdateBody(entry),
      }).unwrap();
    } catch (err) {
      notifyError(apiErrorMessage(err, 'Failed to restore value.'));
    }
  };

  const [infoCollapsed, setInfoCollapsed] = useState(isCsView);
  const [sectionDrawer, setSectionDrawer] = useState<EventSectionDrawer | null>(null);
  const [beoPreviewOpen, setBeoPreviewOpen] = useState(false);
  const [aiUploadOpen, setAiUploadOpen] = useState(false);
  const [emailsOpen, setEmailsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const agendaUploadContext = useMemo((): AgendaUploadContext | null => {
    if (!booking) return null;
    const token = bookingJob?.session_link;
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
      hotelName: booking.property_name ?? 'Hotel',
      hotelCity: '',
      coordinatorName:
        booking.service_manager_name || booking.owning_user_name || 'Your Coordinator',
      property: null,
    };
  }, [booking, events, bookingJob?.session_link]);

  const scopedEvents = useMemo(() => (event ? [event] : []), [event]);

  const eventView = useTableView<BookingEventRow>(EVENT_DETAIL_EVENT_VIEW_KEY);

  const onSectionColumnsSaved = useCallback(() => {
    if (sectionDrawer === 'event') void eventView.refetch();
  }, [sectionDrawer, eventView]);

  const openSectionColumns = isCsView
    ? () => setSectionDrawer('event')
    : () => () => {};

  const eventFieldColumns = useMemo(
    () => eventView.columns,
    [eventView.columns],
  );

  const headerInfoKeys = useMemo(
    () => new Set<string>(EVENT_DETAIL_CS_HEADER_KEYS),
    [],
  );

  const { headerInfoItems, detailInfoItems } = useMemo(() => {
    if (!event) return { headerInfoItems: [], detailInfoItems: [] };

    const all = eventFieldColumns.map((col) => ({
      key: String(col.key),
      label: col.label,
      value: eventDetailValue(event, String(col.key)),
    }));

    if (!isCsView) {
      return {
        headerInfoItems: [] as { label: string; value: string | null }[],
        detailInfoItems: all.map(({ label, value }) => ({ label, value })),
      };
    }

    const headerInfoItems = all
      .filter((item) => headerInfoKeys.has(item.key) && !EVENT_DETAIL_CS_REDUNDANT_KEYS.has(item.key))
      .map(({ label, value }) => ({ label, value }));

    const detailInfoItems = all
      .filter(
        (item) =>
          !headerInfoKeys.has(item.key) && !EVENT_DETAIL_CS_REDUNDANT_KEYS.has(item.key),
      )
      .map(({ label, value }) => ({ label, value }));

    return { headerInfoItems, detailInfoItems };
  }, [event, eventFieldColumns, isCsView, headerInfoKeys]);

  const propertyId = event?.mirror_property_id ?? booking?.mirror_property_id ?? 0;

  React.useEffect(() => {
    if (!isCsView || !event) return;
    setDetailHeader({
      bookingName: booking?.booking_name ?? '…',
      bookingStatus: booking?.custom_booking_status_name ?? null,
      jobStatus: null,
      eventName: event.event_name,
      bookingEventsPath: bookingDetailPath(r, bId),
    });
    return () => setDetailHeader(null);
  }, [isCsView, event, booking, bId, setDetailHeader, r]);

  if (!bId || !eId || isNaN(bId) || isNaN(eId)) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-dim)' }}>
        Invalid ID.{' '}
        <Link to={r.listPath} className="underline" style={{ color: 'var(--accent-blue)' }}>Back</Link>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-muted)' }}>
        {events.length === 0 ? 'Loading…' : 'Event not found.'}
      </div>
    );
  }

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
      {!isCsView && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderBottom: '1px solid var(--admin-border)',
            background: 'var(--admin-surface)',
            flexShrink: 0,
            flexWrap: 'wrap',
          }}
        >
          <Breadcrumb
            items={[
              { label: 'Bookings', to: r.listPath },
              {
                label: booking?.booking_name ?? 'Booking',
                to: bookingDetailPath(r, bId),
              },
              { label: event.event_name },
            ]}
          />
          {event.event_status && <StatusBadge status={event.event_status} />}
          <div style={{ flex: 1 }} />
          <PullButton context="event" />
        </div>
      )}

      <div style={{ flex: 1, minHeight: 0, minWidth: 0, overflowY: 'auto', overflowX: 'hidden' }}>
        {isCsView ? (
          <div
            style={{
              ...cs.toolbar,
              borderBottom: '1px solid var(--admin-border)',
            }}
          >
            <span style={{ ...cs.thLabel, fontSize: 11 }}>{event.event_name}</span>
            <div style={cs.toolbarSpacer} />
            <SectionBeoPreviewButton
              onClick={() => setBeoPreviewOpen(true)}
              ariaLabel="BEO Preview for this event"
            />
            <SectionAiUploadButton
              onClick={() => setAiUploadOpen(true)}
              ariaLabel="Upload agenda document"
            />
            <SectionEmailsButton
              onClick={() => setEmailsOpen(true)}
              emailCount={jobEmails.length}
              ariaLabel="Emails for this booking"
            />
            <SectionHistoryButton
              onClick={() => setHistoryOpen(true)}
              changeCount={eventChangelog.length}
              ariaLabel="View change history for this event"
            />
            <SectionColumnsButton
              onClick={openSectionColumns}
              ariaLabel="Configure event detail fields"
            />
          </div>
        ) : null}

        <div style={{ padding: '8px 12px' }}>
          <InfoGrid
            title={isCsView ? undefined : 'Event details'}
            headerItems={isCsView ? headerInfoItems : undefined}
            items={withoutPropertyInfoRows(detailInfoItems, hidePropertyColumn)}
            columns={4}
            collapsed={infoCollapsed}
            onToggle={() => setInfoCollapsed((v) => !v)}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          <div
            style={{
              ...cs.toolbar,
              borderTop: '1px solid var(--admin-border)',
            }}
          >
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
            />
            <div style={cs.toolbarSpacer} />
          </div>

          <EventDetailLineItemsPanel
            mirrorEventId={eId}
            mirrorBookingId={bId}
            propertyId={propertyId}
            items={items}
            loadingItems={loadingItems}
          />
        </div>
      </div>

      {isCsView && sectionDrawer ? (
        <SectionColumnsDrawer
          open
          onClose={() => setSectionDrawer(null)}
          viewKey={SECTION_DRAWERS[sectionDrawer].viewKey}
          title={SECTION_DRAWERS[sectionDrawer].title}
          subtitle={SECTION_DRAWERS[sectionDrawer].subtitle}
          onSaved={onSectionColumnsSaved}
        />
      ) : null}

      {isCsView && booking && event ? (
        <BookingBeoPreviewDrawer
          open={beoPreviewOpen}
          onClose={() => setBeoPreviewOpen(false)}
          booking={booking}
          bookingId={bId}
          events={scopedEvents}
        />
      ) : null}

      {isCsView ? (
        <LandingWelcomeModal
          open={aiUploadOpen}
          startInUpload
          context={agendaUploadContext}
          staffMode
          onStartForm={() => setAiUploadOpen(false)}
          onClose={() => setAiUploadOpen(false)}
        />
      ) : null}

      {isCsView && event ? (
        <BookingEmailsDrawer
          open={emailsOpen}
          onClose={() => setEmailsOpen(false)}
          bookingName={event.event_name}
          jobId={bookingJob?.id}
          booking={booking}
          jobStatus={bookingJob?.status}
        />
      ) : null}

      {isCsView && event ? (
        <BookingFieldHistoryDrawer
          open={historyOpen}
          onClose={() => setHistoryOpen(false)}
          bookingId={bId}
          events={scopedEvents}
          items={items}
          subtitle={`${event.event_name} — line item changes only`}
        />
      ) : null}
    </div>
  );
};

export default EventDetailView;
