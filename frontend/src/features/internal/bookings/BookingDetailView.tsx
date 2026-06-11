import React, { useCallback, useMemo, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye } from 'lucide-react';
import {
  useGetBookingDetailQuery,
  useListEventsForBookingQuery,
  useListEventItemsForBookingQuery,
  useListBeoDocumentsForBookingQuery,
  useGetBookingJobForBookingQuery,
  useGetBookingChangelogQuery,
  useListEmailsForJobQuery,
} from '@/services/bookingEventsApi';
import type { BookingEventRow, BookingEventItemFullRow, BookingMirrorFullRow } from '@/types/bookingMirror';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { withoutPropertyTableColumns } from '@/lib/propertyColumnVisibility';
import { useTableView } from '@/features/tableViews/useTableView';
import {
  BOOKING_DETAIL_BOOKING_VIEW_KEY,
  BOOKING_DETAIL_CS_HEADER_KEYS,
  BOOKING_DETAIL_CS_REDUNDANT_KEYS,
  BOOKING_DETAIL_EVENTS_VIEW_KEY,
  BOOKING_DETAIL_JOB_VIEW_KEY,
  bookingDetailBookingValue,
} from '@/features/bookings/bookingDetailSectionColumns';
import PullButton from './PullButton';
import BookingJobStatusBadge from '@/features/internal/jobs/BookingJobStatusBadge';
import BookingJobActionCell from '@/features/bookings/BookingJobActionCell';
import {
  Breadcrumb,
  InfoGrid,
  StatusBadge,
  BookingStageBar,
  type Column,
} from '@/components/internal/ui';
import {
  eventDetailPath,
  type BookingDetailRoutes,
} from '@/features/bookings/bookingDetailRoutes';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { useCsBookingsList } from '@/contexts/CsBookingsListContext';
import SectionColumnsButton from '@/components/shell/SectionColumnsButton';
import SectionHistoryButton from '@/components/shell/SectionHistoryButton';
import SectionBeoPreviewButton from '@/components/shell/SectionBeoPreviewButton';
import SectionAiUploadButton from '@/components/shell/SectionAiUploadButton';
import SectionEmailsButton from '@/components/shell/SectionEmailsButton';
import SectionAddButton from '@/components/shell/SectionAddButton';
import SectionColumnsDrawer from '@/features/tableViews/SectionColumnsDrawer';
import MockAddRecordDrawer from '@/features/tableViews/MockAddRecordDrawer';
import BookingFieldHistoryDrawer from './BookingFieldHistoryDrawer';
import BookingBeoPreviewDrawer from './BookingBeoPreviewDrawer';
import LandingWelcomeModal, { type AgendaUploadContext } from '@/pages/client/LandingWelcomeModal';
import BookingEmailsDrawer from './BookingEmailsDrawer';
import { cs } from '@/features/bookings/csBookingsTableStyles';
import type { BookingJobEnriched } from '@/types/bookingJob';

type DetailSectionDrawer = 'job' | 'booking' | 'events';

const DETAIL_SECTION_DRAWERS: Record<
  DetailSectionDrawer,
  { viewKey: string; title: string; subtitle: string }
> = {
  job: {
    viewKey: BOOKING_DETAIL_JOB_VIEW_KEY,
    title: 'ConfServ job fields',
    subtitle: 'Show, hide, and reorder job panel fields',
  },
  booking: {
    viewKey: BOOKING_DETAIL_BOOKING_VIEW_KEY,
    title: 'Booking details fields',
    subtitle: 'Show, hide, and reorder booking detail fields',
  },
  events: {
    viewKey: BOOKING_DETAIL_EVENTS_VIEW_KEY,
    title: 'Events table columns',
    subtitle: 'Show, hide, and reorder event columns',
  },
};

function groupItemsByEventId(items: BookingEventItemFullRow[]): Record<number, BookingEventItemFullRow[]> {
  const g: Record<number, BookingEventItemFullRow[]> = {};
  for (const it of items) {
    const k = it.mirror_event_id;
    if (!g[k]) g[k] = [];
    g[k].push(it);
  }
  return g;
}

const itemCell = 'px-2 py-1.5 text-[10px] whitespace-nowrap';

type Props = {
  routes?: BookingDetailRoutes;
};

const BookingDetailView: React.FC<Props> = ({ routes }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { basePath } = useStaffPrefix();
  const defaultRoutes: BookingDetailRoutes = {
    listPath: `${basePath}/bookings`,
    bookingBasePath: `${basePath}/bookings`,
  };
  const r = routes || defaultRoutes;
  const { hidePropertyColumn } = useAdminPropertyFilter();
  const { setDetailHeader } = useCsBookingsList();
  const isCsEventsView = location.pathname.includes('/bookings/events/');
  const { bookingId } = useParams<{ bookingId: string }>();
  const id = Number(bookingId);

  const { data: booking, isFetching: loadingBooking, isError } = useGetBookingDetailQuery(id, {
    skip: !id || isNaN(id),
  });
  const { data: events = [], isFetching: loadingEvents } = useListEventsForBookingQuery(id, {
    skip: !id || isNaN(id),
  });
  const { data: items = [], isFetching: loadingItems } = useListEventItemsForBookingQuery(id, {
    skip: !id || isNaN(id),
  });
  const showBeoDocuments = r.showBeoDocuments !== false;
  const { data: beoDocs = [], isFetching: loadingDocs } = useListBeoDocumentsForBookingQuery(id, {
    skip: !id || isNaN(id) || !showBeoDocuments,
  });
  const { data: bookingJob } = useGetBookingJobForBookingQuery(id, {
    skip: !id || isNaN(id),
  });
  const { data: bookingChangelog = [] } = useGetBookingChangelogQuery(id, {
    skip: !id || isNaN(id),
  });
  const { data: jobEmails = [] } = useListEmailsForJobQuery(bookingJob?.id ?? 0, {
    skip: !bookingJob?.id,
  });

  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());
  const [infoCollapsed, setInfoCollapsed] = useState(isCsEventsView);
  const [sectionDrawer, setSectionDrawer] = useState<DetailSectionDrawer | null>(null);
  const [addEventOpen, setAddEventOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [beoPreviewOpen, setBeoPreviewOpen] = useState(false);
  const [aiUploadOpen, setAiUploadOpen] = useState(false);
  const [emailsOpen, setEmailsOpen] = useState(false);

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

  const openSectionColumns = isCsEventsView
    ? (section: DetailSectionDrawer) => () => setSectionDrawer(section)
    : () => () => {};

  const toggleExpand = useCallback((evId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(evId)) next.delete(evId);
      else next.add(evId);
      return next;
    });
  }, []);

  const bookingView = useTableView<BookingMirrorFullRow>(BOOKING_DETAIL_BOOKING_VIEW_KEY);
  const eventsView = useTableView<BookingEventRow>(BOOKING_DETAIL_EVENTS_VIEW_KEY);

  const onSectionColumnsSaved = useCallback(() => {
    if (sectionDrawer === 'events') void eventsView.refetch();
    else if (sectionDrawer === 'booking') void bookingView.refetch();
  }, [sectionDrawer, eventsView, bookingView]);

  const bookingFieldColumns = useMemo(
    () => withoutPropertyTableColumns(bookingView.columns, hidePropertyColumn),
    [bookingView.columns, hidePropertyColumn],
  );

  const eventColumns = useMemo(() => {
    return eventsView.columns.map((col) => {
      if (col.key !== '_expand') return col;
      return {
        ...col,
        render: (ev: BookingEventRow) => {
          const cnt = ev.item_count;
          if (cnt <= 0) return null;
          return (
            <span
              className="cursor-pointer select-none text-[11px]"
              style={{ color: 'var(--admin-muted)' }}
              onClick={(e) => toggleExpand(ev.id, e)}
            >
              {expanded.has(ev.id) ? '▾' : '▸'}
            </span>
          );
        },
      };
    });
  }, [eventsView.columns, expanded, toggleExpand]);

  React.useEffect(() => {
    if (!isCsEventsView) return;
    if (booking) {
      setDetailHeader({
        bookingName: booking.booking_name,
        bookingStatus: booking.custom_booking_status_name,
        jobStatus: bookingJob?.status ?? null,
      });
    }
    return () => setDetailHeader(null);
  }, [isCsEventsView, booking, bookingJob?.status, setDetailHeader]);

  const itemsByEventId = useMemo(() => groupItemsByEventId(items), [items]);

  const headerInfoKeys = useMemo(
    () => new Set<string>(BOOKING_DETAIL_CS_HEADER_KEYS),
    [],
  );

  const { headerInfoItems, detailInfoItems } = useMemo(() => {
    if (!booking) return { headerInfoItems: [], detailInfoItems: [] };

    const all = bookingFieldColumns.map((col) => ({
      key: String(col.key),
      label: col.label,
      value: bookingDetailBookingValue(booking, String(col.key)),
    }));

    if (!isCsEventsView) {
      return {
        headerInfoItems: [] as { label: string; value: string | null }[],
        detailInfoItems: all.map(({ label, value }) => ({ label, value })),
      };
    }

    const headerInfoItems = all
      .filter((item) => headerInfoKeys.has(item.key) && !BOOKING_DETAIL_CS_REDUNDANT_KEYS.has(item.key))
      .map(({ label, value }) => ({ label, value }));

    const detailInfoItems = all
      .filter(
        (item) =>
          !headerInfoKeys.has(item.key) && !BOOKING_DETAIL_CS_REDUNDANT_KEYS.has(item.key),
      )
      .map(({ label, value }) => ({ label, value }));

    return { headerInfoItems, detailInfoItems };
  }, [booking, bookingFieldColumns, isCsEventsView, headerInfoKeys]);

  if (!id || isNaN(id)) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-dim)' }}>
        Invalid booking ID.{' '}
        <Link to={r.listPath} className="underline" style={{ color: 'var(--accent-blue)' }}>Back</Link>
      </div>
    );
  }

  if (loadingBooking) {
    return <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-muted)' }}>Loading…</div>;
  }

  if (isError || !booking) {
    return (
      <div className="py-10 text-center text-sm" style={{ color: 'var(--admin-dim)' }}>
        Booking not found.{' '}
        <Link to={r.listPath} className="underline" style={{ color: 'var(--accent-blue)' }}>Back</Link>
      </div>
    );
  }

  const jobStatus = bookingJob?.status ?? 'PENDING';
  const sessionToken = bookingJob?.session_link;
  const onPreviewLink = () => {
    if (sessionToken) {
      window.open(`/client/${sessionToken}`, '_blank');
    }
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
      {!isCsEventsView && (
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
              { label: booking.booking_name },
            ]}
          />
          <StatusBadge status={booking.custom_booking_status_name} />
          <div style={{ flex: 1 }} />
          <PullButton context="booking" />
        </div>
      )}

      {/* Scrollable body */}
      <div style={{ flex: 1, minHeight: 0, minWidth: 0, overflowY: 'auto', overflowX: 'hidden' }}>
        {/* Compact job strip + stage bar + action buttons (CS view only) */}
        {isCsEventsView && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 12px',
              borderBottom: '1px solid var(--admin-border)',
              background: 'var(--admin-surface)',
              flexShrink: 0,
            }}
          >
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
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', minWidth: 0 }}>
              <BookingStageBar
                bookingStatus={booking.custom_booking_status_name}
                jobStatus={bookingJob?.status}
                compact
              />
            </div>
            <BookingJobActionCell
              job={jobAsEnriched}
              mirrorBookingId={id}
              alwaysShowWorkflow
            />
          </div>
        )}

        {/* Old-style job panel for /manage/ view */}
        {!isCsEventsView && (
          <div style={{ padding: '8px 12px 0' }}>
            <div
              className="rounded-lg border p-3 space-y-2"
              style={{ borderColor: 'var(--admin-border)', background: 'var(--admin-surface)' }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-[10px] font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--admin-muted)' }}
                >
                  ConfServ job
                </span>
                <BookingJobStatusBadge status={jobStatus} />
                {bookingJob && (
                  <span className="text-[10px] font-mono" style={{ color: 'var(--admin-dim)' }}>
                    job #{bookingJob.id}
                  </span>
                )}
              </div>
              {bookingJob && (
                <>
                  <div className="text-[11px]" style={{ color: 'var(--admin-text)' }}>
                    <span style={{ color: 'var(--admin-muted)' }}>Session link </span>
                    {sessionToken ? (
                      <a href={sessionToken} target="_blank" rel="noreferrer" className="underline break-all" style={{ color: 'var(--accent-blue)' }}>
                        {sessionToken}
                      </a>
                    ) : (
                      <span style={{ color: 'var(--admin-dim)' }}>Not set</span>
                    )}
                  </div>
                  <div className="text-[10px]" style={{ color: 'var(--admin-dim)' }}>
                    Updated {bookingJob.updated_at ?? '—'}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {!isCsEventsView && (
          <div style={{ padding: '10px 12px 0' }}>
            <BookingStageBar
              bookingStatus={booking.custom_booking_status_name}
              jobStatus={bookingJob?.status}
            />
          </div>
        )}

        {/* Info grid */}
        <div style={{ padding: '8px 12px' }}>
          <InfoGrid
            title={isCsEventsView ? undefined : 'Booking details'}
            headerItems={isCsEventsView ? headerInfoItems : undefined}
            items={detailInfoItems}
            columns={4}
            collapsed={infoCollapsed}
            onToggle={() => setInfoCollapsed((v) => !v)}
            headerActions={
              isCsEventsView ? (
                <SectionColumnsButton
                  onClick={openSectionColumns('booking')}
                  ariaLabel="Configure booking detail fields"
                />
              ) : undefined
            }
          />
        </div>

        {/* Events — same style as CsBookingsTable */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          {/* Events toolbar (matches /cs/bookings toolbar bar) */}
          <div
            style={{
              ...cs.toolbar,
              borderTop: '1px solid var(--admin-border)',
            }}
          >
            <span style={{ ...cs.thLabel, fontSize: 11 }}>Events ({events.length})</span>
            <div style={cs.toolbarSpacer} />
            {isCsEventsView ? (
              <>
                <SectionBeoPreviewButton
                  onClick={() => setBeoPreviewOpen(true)}
                  ariaLabel="BEO Preview"
                />
                <SectionAiUploadButton
                  onClick={() => setAiUploadOpen(true)}
                  ariaLabel="Upload agenda document"
                />
                <SectionEmailsButton
                  onClick={() => setEmailsOpen(true)}
                  emailCount={jobEmails.length}
                  ariaLabel="Emails"
                />
                <SectionHistoryButton
                  onClick={() => setHistoryOpen(true)}
                  changeCount={bookingChangelog.length}
                  ariaLabel="View field change history"
                />
                <SectionAddButton
                  onClick={() => setAddEventOpen(true)}
                  ariaLabel="Add event"
                />
                <SectionColumnsButton
                  onClick={openSectionColumns('events')}
                  ariaLabel="Configure events table columns"
                />
              </>
            ) : null}
          </div>

          {(loadingEvents || loadingItems) ? (
            <div style={cs.loading}>Loading events…</div>
          ) : events.length === 0 ? (
            <div style={{ ...cs.empty, background: 'var(--admin-surface)' }}>
              No events for this booking.
            </div>
          ) : (
            <div style={{ overflowX: 'auto', minWidth: 0, background: 'var(--admin-surface)' }}>
              <table style={cs.table}>
                <thead style={cs.thead}>
                  <tr>
                    {eventColumns.map((col) => (
                      <th
                        key={col.key}
                        style={{
                          ...cs.th,
                          width: col.width,
                          textAlign: (col.align as 'left' | 'right' | 'center') ?? 'left',
                        }}
                      >
                        <span style={cs.thLabel}>{col.label}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => {
                    const evItems = itemsByEventId[ev.id] ?? [];
                    const isExpanded = expanded.has(ev.id);
                    return (
                      <React.Fragment key={ev.id}>
                        <tr
                          style={cs.trHover}
                          onClick={() => navigate(eventDetailPath(r, id, ev.id))}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'var(--admin-bg)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '';
                          }}
                        >
                          {eventColumns.map((col) => {
                            const align = (col.align as string) ?? 'left';
                            const tdStyle =
                              align === 'right'
                                ? cs.tdRight
                                : align === 'center'
                                  ? cs.tdCenter
                                  : cs.td;
                            return (
                              <td
                                key={col.key}
                                style={{
                                  ...tdStyle,
                                  ...(col.width ? { width: col.width, minWidth: col.width } : {}),
                                  borderBottom: isExpanded ? 'none' : cs.td.borderBottom,
                                }}
                              >
                                {col.render
                                  ? col.render(ev)
                                  : String((ev as Record<string, unknown>)[col.key] ?? '—')}
                              </td>
                            );
                          })}
                        </tr>
                        {isExpanded && evItems.length > 0 && (
                          <tr>
                            <td
                              colSpan={eventColumns.length}
                              className="p-0"
                              style={{ borderBottom: '1px solid var(--admin-border)' }}
                            >
                              <div className="pl-10 pr-3 py-2" style={{ background: 'var(--admin-bg)' }}>
                                <table className="w-full border-collapse">
                                  <thead>
                                    <tr style={{ color: 'var(--admin-dim)' }}>
                                      <th className={`${itemCell} font-semibold uppercase tracking-wider`}>Section</th>
                                      <th className={`${itemCell} font-semibold uppercase tracking-wider`}>Item</th>
                                      <th className={`${itemCell} font-semibold uppercase tracking-wider`}>Qty</th>
                                      <th className={`${itemCell} font-semibold uppercase tracking-wider`}>Unit</th>
                                      <th className={`${itemCell} font-semibold uppercase tracking-wider`}>Price</th>
                                      <th className={`${itemCell} font-semibold uppercase tracking-wider`}>Time</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {evItems.map((it) => (
                                      <tr key={it.id} style={{ borderBottom: '1px solid var(--admin-border)', color: 'var(--admin-text)' }}>
                                        <td className={itemCell}>{it.beo_section ?? '—'}</td>
                                        <td className={`${itemCell} max-w-[240px] truncate`} title={it.item_name}>{it.item_name}</td>
                                        <td className={itemCell}>{it.booked_quantity ?? it.actual_quantity ?? '—'}</td>
                                        <td className={itemCell}>{it.serving_unit ?? '—'}</td>
                                        <td className={itemCell}>{it.unit_price != null ? `$${it.unit_price.toFixed(2)}` : '—'}</td>
                                        <td className={itemCell}>
                                          {it.service_start_time ?? ''}{it.service_start_time && it.service_end_time ? ' – ' : ''}{it.service_end_time ?? ''}
                                          {!it.service_start_time && !it.service_end_time ? '—' : ''}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showBeoDocuments && (
          <>
            <div style={{ padding: '12px 12px 4px' }}>
              <div className="text-[12px] font-semibold" style={{ color: 'var(--admin-text)', marginBottom: 4 }}>
                BEO Documents ({beoDocs.length})
              </div>
            </div>

            {loadingDocs ? (
              <div className="text-center py-6 text-sm" style={{ color: 'var(--admin-muted)' }}>Loading BEO documents…</div>
            ) : beoDocs.length === 0 ? (
              <div style={{ padding: '0 12px 12px' }}>
                <div
                  className="text-center py-6 text-sm"
                  style={{ color: 'var(--admin-dim)', border: '1px solid var(--admin-border)', background: 'var(--admin-surface)' }}
                >
                  No BEO documents for this booking.
                </div>
              </div>
            ) : (
              <div style={{ borderTop: '1px solid var(--admin-border)', overflowX: 'auto', minWidth: 0 }}>
                <table className="w-full border-collapse" style={{ minWidth: 1400 }}>
                  <thead>
                    <tr
                      style={{
                        borderBottom: '1px solid var(--admin-border)',
                        position: 'sticky',
                        top: 0,
                        background: 'var(--admin-surface)',
                        zIndex: 1,
                      }}
                    >
                      {(
                        [
                          '#', 'Type', 'Status', 'Event date', 'Revised', 'Done',
                          'Last revised', 'Last sent', 'Setup comments', 'Food comments',
                          'Bev. comments', 'AV comments', 'SF ID',
                        ] as const
                      ).map((h) => (
                        <th key={h} style={{ ...cs.th }}><span style={cs.thLabel}>{h}</span></th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {beoDocs.map((doc) => (
                      <tr key={doc.id} style={{ color: 'var(--admin-text)' }}>
                        <td style={cs.td}>{doc.document_number ?? '—'}</td>
                        <td style={cs.td}>
                          <span
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                            style={{
                              background: doc.document_type === 'BEO' ? '#dbeafe' : doc.document_type === 'Banquet Check' ? '#fef3c7' : '#f0f4f8',
                              color: doc.document_type === 'BEO' ? '#1e40af' : doc.document_type === 'Banquet Check' ? '#92400e' : '#475569',
                            }}
                          >
                            {doc.document_type ?? '—'}
                          </span>
                        </td>
                        <td style={cs.td}><StatusBadge status={doc.document_status} /></td>
                        <td style={cs.td}>{doc.event_date ?? '—'}</td>
                        <td style={cs.td}>{doc.is_revised == null ? '—' : doc.is_revised ? 'Yes' : 'No'}</td>
                        <td style={cs.td}>{doc.is_done == null ? '—' : doc.is_done ? 'Yes' : 'No'}</td>
                        <td style={{ ...cs.td, fontFamily: 'var(--font-mono)', fontSize: 10 }}>{doc.last_revised_date ?? '—'}</td>
                        <td style={{ ...cs.td, fontFamily: 'var(--font-mono)', fontSize: 10 }}>{doc.last_sent_date ?? '—'}</td>
                        <td style={{ ...cs.td, maxWidth: 180 }} title={doc.comments_setup ?? ''}>{doc.comments_setup ?? '—'}</td>
                        <td style={{ ...cs.td, maxWidth: 180 }} title={doc.comments_food ?? ''}>{doc.comments_food ?? '—'}</td>
                        <td style={{ ...cs.td, maxWidth: 180 }} title={doc.comments_beverage ?? ''}>{doc.comments_beverage ?? '—'}</td>
                        <td style={{ ...cs.td, maxWidth: 180 }} title={doc.comments_audio_visual ?? ''}>{doc.comments_audio_visual ?? '—'}</td>
                        <td style={{ ...cs.td, fontFamily: 'var(--font-mono)', fontSize: 10 }}>{doc.salesforce_id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {isCsEventsView && sectionDrawer ? (
        <SectionColumnsDrawer
          open
          onClose={() => setSectionDrawer(null)}
          viewKey={DETAIL_SECTION_DRAWERS[sectionDrawer].viewKey}
          title={DETAIL_SECTION_DRAWERS[sectionDrawer].title}
          subtitle={DETAIL_SECTION_DRAWERS[sectionDrawer].subtitle}
          onSaved={onSectionColumnsSaved}
        />
      ) : null}

      {isCsEventsView ? (
        <MockAddRecordDrawer
          open={addEventOpen}
          onClose={() => setAddEventOpen(false)}
          title="Add event"
          subtitle="Mock form — fields match Events table columns (not saved)"
          columns={eventColumns as Column<unknown>[]}
          mockEntityLabel="event"
        />
      ) : null}

      {isCsEventsView && booking ? (
        <BookingBeoPreviewDrawer
          open={beoPreviewOpen}
          onClose={() => setBeoPreviewOpen(false)}
          booking={booking}
          bookingId={id}
          events={events}
        />
      ) : null}

      {isCsEventsView ? (
        <LandingWelcomeModal
          open={aiUploadOpen}
          startInUpload
          context={agendaUploadContext}
          staffMode
          onStartForm={() => setAiUploadOpen(false)}
          onClose={() => setAiUploadOpen(false)}
        />
      ) : null}

      {isCsEventsView ? (
        <BookingEmailsDrawer
          open={emailsOpen}
          onClose={() => setEmailsOpen(false)}
          bookingName={booking?.booking_name}
          jobId={bookingJob?.id}
          booking={booking}
          jobStatus={bookingJob?.status}
        />
      ) : null}

      {isCsEventsView ? (
        <BookingFieldHistoryDrawer
          open={historyOpen}
          onClose={() => setHistoryOpen(false)}
          bookingId={id}
          events={events}
          items={items}
        />
      ) : null}
    </div>
  );
};

export default BookingDetailView;
