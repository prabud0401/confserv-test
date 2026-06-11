import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Mail, History, Clock,
  Check, X, Pencil, AlertTriangle, Send,
} from 'lucide-react';
import {
  useGetBookingDetailQuery,
  useGetBookingJobForBookingQuery,
  useListEventsForBookingQuery,
  useListEmailsForJobQuery,
  useGetBookingChangelogQuery,
  useListItemsForEventQuery,
  useUpdateEventItemMutation,
  useAcceptEventItemMutation,
  useUnacceptEventItemMutation,
} from '@/services/bookingEventsApi';
import { formatUSDateRange } from '@/lib/dateFormat';
import { deferBooking } from '@/lib/deferredBookings';
import { workflowStepIndex, WORKFLOW_STEP_LABELS } from '@/lib/bookingJobWorkflow';
import { errorMessage, notifyError, notifySuccess } from '@/lib/notify';
import BookingAssignUserPopover from '@/features/bookings/BookingAssignUserPopover';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import type { BookingEventItemFullRow, EventItemUpdatePayload } from '@/types/bookingMirror';
import BeoDocumentView from '@/components/shared/BeoDocumentView';
import { useInitiatePortalLink } from '@/contexts/InitiatePortalLinkContext';
import AgendaSidebar, { groupEvents } from '@/components/shared/AgendaSidebar';
import EventFieldSections from '@/components/shared/EventFieldSections';
import SourceDocTab from '@/components/shared/context-tabs/SourceDocTab';
import EmailThreadTab from '@/components/shared/context-tabs/EmailThreadTab';
import ActivityLogTab from '@/components/shared/context-tabs/ActivityLogTab';
import VersionsTab from '@/components/shared/context-tabs/VersionsTab';
import ComparisonTab from '@/components/shared/context-tabs/ComparisonTab';

const LayoutGrid = ({ size, color }: { size?: number; color?: string }) => (
  <svg width={size || 16} height={size || 16} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
);

/* ── Sub-components ──────────────────────────────────────────── */

function bookingJobShowsWorkflowStepper(status: string | null | undefined): boolean {
  const s = (status || 'PENDING').toUpperCase();
  return s === 'INITIATED' || s === 'ENGAGED' || s === 'URGENT';
}

function WorkflowStepper({ current = 0 }: { current?: number }) {
  const stageColors = ['#b45309', '#2563eb', '#059669', '#7c3aed', '#7c3aed'];
  const stages = WORKFLOW_STEP_LABELS.map((label, i) => ({
    k: label.toLowerCase().replace(/\s+/g, '_'),
    label,
    c: stageColors[i] ?? '#2563eb',
  }));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
      {stages.map((s, i) => {
        const done = i < current, cur = i === current;
        return (
          <React.Fragment key={s.k}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <div style={{ width: 18, height: 18, borderRadius: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? s.c : 'var(--admin-surface)', border: `1.5px solid ${done || cur ? s.c : 'var(--admin-border)'}`, color: done ? '#fff' : cur ? s.c : 'var(--admin-muted)', font: '600 8px/1 var(--font-sans)' }}>{done ? '\u2713' : i + 1}</div>
              <span style={{ font: '700 8px/1 var(--font-mono)', letterSpacing: '.04em', textTransform: 'uppercase', color: cur ? s.c : 'var(--admin-muted)', whiteSpace: 'nowrap' }}>{s.label}</span>
            </div>
            {i < stages.length - 1 && <div style={{ width: 20, height: 1, background: done ? s.c : 'var(--admin-border)', margin: '0 4px', flexShrink: 0 }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

type MiddlePanelTab = 'form' | 'beo';

/* ── Edit Item Modal ──────────────────────────────────────────── */

function EditItemModal({
  item,
  onClose,
  onSave,
  saving,
}: {
  item: BookingEventItemFullRow;
  onClose: () => void;
  onSave: (payload: EventItemUpdatePayload) => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<EventItemUpdatePayload>({
    item_name: item.item_name ?? '',
    description: item.description ?? '',
    booked_quantity: item.booked_quantity ?? undefined,
    unit_price: item.unit_price ?? undefined,
    serving_unit: item.serving_unit ?? '',
    service_start_time: item.service_start_time ?? '',
    service_end_time: item.service_end_time ?? '',
  });

  const fields: { key: keyof EventItemUpdatePayload; label: string; type: 'text' | 'number' }[] = [
    { key: 'item_name', label: 'Item Name', type: 'text' },
    { key: 'description', label: 'Description', type: 'text' },
    { key: 'booked_quantity', label: 'Quantity', type: 'number' },
    { key: 'unit_price', label: 'Unit Price', type: 'number' },
    { key: 'serving_unit', label: 'Serving Unit', type: 'text' },
    { key: 'service_start_time', label: 'Start Time', type: 'text' },
    { key: 'service_end_time', label: 'End Time', type: 'text' },
  ];

  return (
    <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, zIndex: 950, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.3)' }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 420, maxWidth: '92vw', background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', borderRadius: 12, boxShadow: 'var(--shadow-xl)', padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <span style={{ font: '600 13px/1 var(--font-sans)' }}>Edit Item</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={14} color="var(--admin-muted)" />
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {fields.map((f) => (
            <label key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{f.label}</span>
              <input
                type={f.type}
                value={(form[f.key] as string | number) ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, [f.key]: f.type === 'number' ? (e.target.value === '' ? undefined : parseFloat(e.target.value)) : e.target.value }))}
                style={{ padding: '7px 10px', border: '1px solid var(--admin-border)', borderRadius: 6, font: '400 12px/1.3 var(--font-sans)', background: 'var(--admin-bg)' }}
              />
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button onClick={onClose} style={{ padding: '7px 14px', borderRadius: 6, background: 'transparent', border: '1px solid var(--admin-border)', font: '600 11px/1 var(--font-sans)', cursor: 'pointer', color: 'var(--admin-muted)' }}>Cancel</button>
          <button
            onClick={() => {
              const payload: EventItemUpdatePayload = {};
              for (const f of fields) {
                const v = form[f.key];
                if (v !== undefined && v !== '' && v !== (item as Record<string, unknown>)[f.key]) {
                  (payload as Record<string, unknown>)[f.key] = v;
                }
              }
              if (Object.keys(payload).length > 0) onSave(payload);
              else onClose();
            }}
            disabled={saving}
            style={{ padding: '7px 14px', borderRadius: 6, background: 'var(--charcoal)', border: '1px solid var(--charcoal)', font: '600 11px/1 var(--font-sans)', color: '#fff', cursor: saving ? 'wait' : 'pointer', opacity: saving ? 0.6 : 1 }}
          >
            {saving ? 'Saving\u2026' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════ */
/*  Main component                                               */
/* ══════════════════════════════════════════════════════════════ */

type Props = {
  bookingId: number;
  navigatePrefix?: string;
  initialActiveEventId?: number | null;
};

const BookingWorkspace: React.FC<Props> = ({
  bookingId,
  navigatePrefix = '/cs',
  initialActiveEventId = null,
}) => {
  const navigate = useNavigate();
  const { hidePropertyColumn } = useAdminPropertyFilter();
  const [contextTab, setContextTab] = useState('email');
  const [contextOpen, setContextOpen] = useState(true);
  const [contextPopup, setContextPopup] = useState(false);
  const [middlePanelTab, setMiddlePanelTab] = useState<MiddlePanelTab>('form');
  const [activeEventId, setActiveEventId] = useState<number | null>(null);
  const { openInitiatePortalLink } = useInitiatePortalLink();
  const [editingItem, setEditingItem] = useState<BookingEventItemFullRow | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignAnchor, setAssignAnchor] = useState<DOMRect | null>(null);
  const assignBtnRef = React.useRef<HTMLButtonElement>(null);
  const [updateEventItem, { isLoading: updatingItem }] = useUpdateEventItemMutation();
  const [acceptEventItem] = useAcceptEventItemMutation();
  const [unacceptEventItem] = useUnacceptEventItemMutation();

  const { data: booking, isFetching: loadingBooking, isError } = useGetBookingDetailQuery(bookingId, {
    skip: !bookingId,
  });
  const { data: bookingJobQuery } = useGetBookingJobForBookingQuery(bookingId, {
    skip: !bookingId,
  });
  const [resolvedJob, setResolvedJob] = useState<typeof bookingJobQuery | null>(null);
  const bookingJob = resolvedJob ?? bookingJobQuery;

  useEffect(() => {
    setMiddlePanelTab('form');
    setResolvedJob(null);
    setSelectedItemId(null);
  }, [bookingId]);

  useEffect(() => {
    if (bookingJobQuery) setResolvedJob(null);
  }, [bookingJobQuery]);

  const { data: jobEmails = [] } = useListEmailsForJobQuery(bookingJob?.id ?? 0, {
    skip: !bookingJob?.id,
  });
  const { data: bookingChangelog = [] } = useGetBookingChangelogQuery(bookingId, {
    skip: !bookingId,
  });
  const { data: events = [], isFetching: loadingEvents } = useListEventsForBookingQuery(bookingId, {
    skip: !bookingId,
  });

  const activeEvent = useMemo(() => {
    if (activeEventId) return events.find((e) => e.id === activeEventId) ?? null;
    return events.length > 0 ? events[0] : null;
  }, [events, activeEventId]);

  const resolvedActiveId = activeEvent?.id ?? null;
  const { data: activeEventItems = [] } = useListItemsForEventQuery(resolvedActiveId ?? 0, { skip: !resolvedActiveId });

  const showWorkflowStepper = bookingJobShowsWorkflowStepper(bookingJob?.status);
  const workflowStep = workflowStepIndex(bookingJob?.status);

  const canInitiateJob = ['PENDING', 'FAILED'].includes((bookingJob?.status || 'PENDING').toUpperCase());

  const selectedItem = useMemo(
    () => activeEventItems.find((it) => it.id === selectedItemId) ?? null,
    [activeEventItems, selectedItemId],
  );

  useEffect(() => {
    setSelectedItemId(null);
  }, [resolvedActiveId]);

  useEffect(() => {
    if (initialActiveEventId == null) return;
    if (events.some((ev) => ev.id === initialActiveEventId)) {
      setActiveEventId(initialActiveEventId);
    }
  }, [initialActiveEventId, events]);

  const handleAcceptItem = async (itemId: number) => {
    try {
      await acceptEventItem({ itemId }).unwrap();
      notifySuccess('Item accepted');
    } catch (e) {
      notifyError(errorMessage(e, 'Accept failed'));
    }
  };

  const handleRejectItem = async (itemId: number) => {
    try {
      await unacceptEventItem({ itemId }).unwrap();
      notifySuccess('Item marked for review');
    } catch (e) {
      notifyError(errorMessage(e, 'Reject failed'));
    }
  };

  const handleFlagItem = async (item: BookingEventItemFullRow) => {
    const desc = item.description ?? '';
    if (desc.startsWith('[FLAGGED]')) {
      notifySuccess('Item already flagged');
      return;
    }
    try {
      await updateEventItem({
        itemId: item.id,
        body: { description: `[FLAGGED] ${desc}`.trim() },
      }).unwrap();
      notifySuccess('Item flagged');
    } catch (e) {
      notifyError(errorMessage(e, 'Flag failed'));
    }
  };

  const handleApproveRemaining = async () => {
    const pending = activeEventItems.filter((it) => !it.accepted_at);
    if (pending.length === 0) {
      notifySuccess('All items already accepted');
      return;
    }
    try {
      await Promise.all(pending.map((it) => acceptEventItem({ itemId: it.id }).unwrap()));
      notifySuccess(`Accepted ${pending.length} item${pending.length === 1 ? '' : 's'}`);
    } catch (e) {
      notifyError(errorMessage(e, 'Approve remaining failed'));
    }
  };

  const handleDefer = () => {
    deferBooking(bookingId);
    notifySuccess('Booking deferred — hidden from main list');
    navigate(navigatePrefix);
  };

  const handleAssignClick = () => {
    setAssignAnchor(assignBtnRef.current?.getBoundingClientRect() ?? null);
    setAssignOpen(true);
  };

  const eventGroups = useMemo(
    () => groupEvents(events, booking?.arrival_date ?? null),
    [events, booking?.arrival_date],
  );

  const ctxTabs = useMemo(
    () => [
      { k: 'source', label: 'Source', icon: Search },
      { k: 'email', label: 'Emails', icon: Mail, count: jobEmails.length },
      { k: 'activity', label: 'Activity', icon: History },
      { k: 'versions', label: 'Versions', icon: Clock, count: bookingChangelog.length },
      { k: 'compare', label: 'Compare', icon: LayoutGrid },
    ],
    [jobEmails.length, bookingChangelog.length],
  );

  if (loadingBooking || loadingEvents) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div style={{ font: '400 13px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading\u2026</div>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div style={{ font: '400 13px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>
          Booking not found.{' '}
          <button onClick={() => navigate(navigatePrefix)} style={{ color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', font: 'inherit' }}>Back</button>
        </div>
      </div>
    );
  }

  const dateRange = formatUSDateRange(booking.arrival_date, booking.departure_date);

  return (
    <>
      {editingItem && (
        <EditItemModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          saving={updatingItem}
          onSave={async (payload) => {
            await updateEventItem({ itemId: editingItem.id, body: payload }).unwrap();
            setEditingItem(null);
          }}
        />
      )}
    <div style={{ display: 'flex', flex: 1, minHeight: 0, height: '100%' }}>
      {/* Left: event agenda sidebar */}
      <AgendaSidebar
        accountName={booking.account_name || booking.booking_name}
        dateRange={dateRange}
        propertyName={hidePropertyColumn ? null : booking.property_name}
        groups={eventGroups}
        activeEventId={resolvedActiveId}
        activeBeoNumber={activeEvent?.beo_number ?? null}
        isBeoTab={middlePanelTab === 'beo'}
        onSelect={setActiveEventId}
        totalEvents={events.length}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Sub-header — title left, workflow / actions right */}
        <div style={{ borderBottom: '1px solid var(--admin-border)', background: 'var(--admin-surface)', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 auto' }}>
            <div style={{ border: '1px solid var(--admin-border)', borderRadius: 6, display: 'inline-flex', flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => setMiddlePanelTab('form')}
                style={{
                  padding: '6px 12px',
                  border: 'none',
                  cursor: 'pointer',
                  font: '700 10px/1 var(--font-mono)',
                  letterSpacing: '.1em',
                  background: middlePanelTab === 'form' ? 'var(--charcoal)' : 'transparent',
                  color: middlePanelTab === 'form' ? '#fff' : 'var(--admin-muted)',
                }}
              >
                FORM
              </button>
              <button
                type="button"
                onClick={() => setMiddlePanelTab('beo')}
                style={{
                  padding: '6px 12px',
                  border: 'none',
                  cursor: 'pointer',
                  font: '700 10px/1 var(--font-mono)',
                  letterSpacing: '.1em',
                  background: middlePanelTab === 'beo' ? 'var(--charcoal)' : 'transparent',
                  color: middlePanelTab === 'beo' ? '#fff' : 'var(--admin-muted)',
                }}
              >
                BEO
              </button>
            </div>
            <div style={{ width: 1, height: 18, background: 'var(--admin-border)', flexShrink: 0 }} />
            <span style={{ font: '600 12px/1 var(--font-sans)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {activeEvent ? `${activeEvent.event_name} \u2014 ${activeEvent.start_day_of_week || ''}` : booking.booking_name}
            </span>
            <span style={{ font: '500 10px/1 var(--font-sans)', color: 'var(--admin-dim)', whiteSpace: 'nowrap', flexShrink: 0 }}>
              {activeEvent ? `${activeEvent.item_count} items` : `${events.length} events`}
            </span>
          </div>
          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
            {showWorkflowStepper ? (
              <WorkflowStepper current={workflowStep} />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => openInitiatePortalLink(bookingId)}
                  disabled={!bookingJob?.id || !canInitiateJob}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 10px',
                    borderRadius: 8,
                    background: 'var(--charcoal)',
                    border: '1px solid var(--charcoal)',
                    font: '600 11px/1 var(--font-sans)',
                    color: '#fff',
                    cursor: !bookingJob?.id || !canInitiateJob ? 'not-allowed' : 'pointer',
                    opacity: !bookingJob?.id || !canInitiateJob ? 0.55 : 1,
                  }}
                >
                  <Send size={11} color="currentColor" /> Initiate
                </button>
                <button
                  type="button"
                  onClick={handleDefer}
                  disabled={!canInitiateJob}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 10px',
                    borderRadius: 8,
                    background: 'transparent',
                    border: '1px solid var(--admin-border)',
                    font: '600 11px/1 var(--font-sans)',
                    color: 'var(--admin-muted)',
                    cursor: canInitiateJob ? 'pointer' : 'not-allowed',
                    opacity: canInitiateJob ? 1 : 0.55,
                  }}
                >
                  Defer
                </button>
                <button
                  ref={assignBtnRef}
                  type="button"
                  onClick={handleAssignClick}
                  disabled={!bookingJob?.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 10px',
                    borderRadius: 8,
                    background: 'transparent',
                    border: '1px solid var(--admin-border)',
                    font: '600 11px/1 var(--font-sans)',
                    color: 'var(--admin-muted)',
                    cursor: bookingJob?.id ? 'pointer' : 'not-allowed',
                    opacity: bookingJob?.id ? 1 : 0.55,
                  }}
                >
                  Assign
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Body: fields + context panel */}
        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          {/* CENTER: main content (FORM / BEO toggled from sub-header) */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0, background: 'var(--admin-bg)' }}>
            <div style={{ flex: 1, overflow: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {middlePanelTab === 'form' ? (
                resolvedActiveId ? (
                  <EventFieldSections
                    eventId={resolvedActiveId}
                    eventName={activeEvent?.event_name || ''}
                    propertyId={booking.mirror_property_id}
                    event={activeEvent}
                    onEditItem={setEditingItem}
                    selectedItemId={selectedItemId}
                    onSelectItem={(it) => setSelectedItemId(it.id)}
                  />
                ) : (
                  <div style={{ padding: 40, textAlign: 'center', font: '400 13px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>
                    Select an event from the sidebar to view BEO details.
                  </div>
                )
              ) : activeEvent ? (
                <BeoDocumentView
                  booking={booking}
                  activeEvent={activeEvent}
                  beoGroupEvents={
                    activeEvent.beo_number != null
                      ? events.filter((e) => e.beo_number === activeEvent.beo_number)
                      : [activeEvent]
                  }
                  bookingId={bookingId}
                />
              ) : (
                <div style={{ padding: 40, textAlign: 'center', font: '400 13px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>
                  Select an event from the sidebar to view the BEO.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: context panel */}
          {contextOpen && (
            <div style={{ width: 340, flexShrink: 0, borderLeft: '1px solid var(--admin-border)', background: 'var(--admin-surface)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '4px 8px', borderBottom: '1px solid var(--admin-border)', display: 'flex', gap: 1, alignItems: 'center' }}>
                {ctxTabs.map((t) => {
                  const on = t.k === contextTab;
                  return (
                    <button key={t.k} onClick={() => setContextTab(t.k)} style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '4px 7px', borderRadius: 9999, background: on ? 'var(--charcoal)' : 'transparent', color: on ? '#fff' : 'var(--admin-dim)', border: '1px solid ' + (on ? 'var(--charcoal)' : 'transparent'), font: '600 9px/1 var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <t.icon size={10} color="currentColor" />{t.label}
                      {t.count != null && t.count > 0 && <span style={{ font: '700 8px/1 var(--font-mono)', opacity: .7 }}>{t.count}</span>}
                    </button>
                  );
                })}
              </div>
              <div style={{ flex: 1, overflow: 'auto', padding: 14 }}>
                {contextTab === 'source' && <SourceDocTab bookingId={bookingId} />}
                {contextTab === 'email' && bookingJob?.id && (
                  <EmailThreadTab
                    jobId={bookingJob.id}
                    booking={booking}
                    jobStatus={bookingJob.status}
                  />
                )}
                {contextTab === 'activity' && <ActivityLogTab bookingId={bookingId} />}
                {contextTab === 'versions' && <VersionsTab bookingId={bookingId} />}
                {contextTab === 'compare' && <ComparisonTab />}
              </div>
            </div>
          )}
        </div>

        {/* Bottom action bar — single row */}
        <div style={{ borderTop: '1px solid var(--admin-border)', background: 'var(--admin-surface)', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px', overflow: 'hidden' }}>
          <span style={{ font: '700 9px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--admin-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>Field:</span>
          <span style={{ font: '500 11px/1 var(--font-sans)', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 1 }} title={selectedItem?.item_name ?? activeEvent?.event_name}>
            {selectedItem ? selectedItem.item_name : activeEvent ? activeEvent.event_name : '\u2014'}
          </span>
          {[
            { l: 'Accept', c: '#059669', kb: 'A', ic: Check, action: () => { if (selectedItem) void handleAcceptItem(selectedItem.id); else notifyError('Select an item first'); }, disabled: !selectedItem },
            { l: 'Edit', c: 'var(--admin-text)', kb: 'E', ic: Pencil, action: () => { if (selectedItem) setEditingItem(selectedItem); else if (activeEventItems.length > 0) setEditingItem(activeEventItems[0]); }, disabled: activeEventItems.length === 0 },
            { l: 'Reject', c: '#c2410c', kb: 'R', ic: X, action: () => { if (selectedItem) void handleRejectItem(selectedItem.id); else notifyError('Select an item first'); }, disabled: !selectedItem },
            { l: 'Flag', c: '#2563eb', kb: 'F', ic: AlertTriangle, action: () => { if (selectedItem) void handleFlagItem(selectedItem); else notifyError('Select an item first'); }, disabled: !selectedItem },
          ].map((a) => (
            <button key={a.l} onClick={a.action} disabled={a.disabled} style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '4px 7px', borderRadius: 5, background: 'transparent', border: '1px solid var(--admin-border)', font: '600 9px/1 var(--font-sans)', color: a.c, cursor: a.disabled ? 'not-allowed' : 'pointer', opacity: a.disabled ? 0.45 : 1, whiteSpace: 'nowrap', flexShrink: 0 }}>
              <a.ic size={9} color="currentColor" /> {a.l} <kbd style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 13, height: 13, borderRadius: 3, background: 'rgba(0,0,0,.04)', border: '1px solid var(--admin-border)', font: '700 7px/1 var(--font-mono)', color: 'var(--admin-muted)' }}>{a.kb}</kbd>
            </button>
          ))}
          <div style={{ flex: 1, minWidth: 8 }} />
          <button type="button" onClick={() => void handleApproveRemaining()} style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '4px 10px', borderRadius: 9999, background: 'rgba(5,150,105,.08)', border: '1px solid #059669', color: '#059669', font: '600 10px/1 var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}><Check size={10} color="currentColor" /> Approve Remaining</button>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '4px 10px', borderRadius: 9999, background: 'transparent', border: '1px solid var(--admin-border)', color: 'var(--admin-text)', font: '600 10px/1 var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}><Mail size={10} color="currentColor" /> Request Changes</button>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '4px 10px', borderRadius: 9999, background: 'var(--charcoal)', border: '1px solid var(--charcoal)', color: '#fff', font: '600 10px/1 var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>Generate Final BEO</button>
          <button disabled style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '4px 10px', borderRadius: 9999, background: 'var(--charcoal)', border: '1px solid var(--charcoal)', color: '#fff', font: '600 10px/1 var(--font-sans)', cursor: 'not-allowed', opacity: .4, whiteSpace: 'nowrap', flexShrink: 0 }}><Send size={10} color="currentColor" /> Submit to Delphi</button>
          <button onClick={() => setContextOpen((v) => !v)} style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '4px 10px', borderRadius: 5, background: contextOpen ? 'var(--charcoal)' : 'transparent', color: contextOpen ? '#fff' : 'var(--admin-muted)', border: '1px solid var(--admin-border)', font: '600 10px/1 var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
            <Search size={10} color="currentColor" /> Context
          </button>
        </div>

        {/* Context popup overlay */}
        {contextPopup && (
          <div
            role="dialog"
            aria-modal="true"
            style={{ position: 'fixed', inset: 0, zIndex: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.25)' }}
            onClick={() => setContextPopup(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ width: 680, maxWidth: '94vw', maxHeight: '85vh', background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', borderRadius: 14, boxShadow: 'var(--shadow-xl)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '12px 18px', borderBottom: '1px solid var(--admin-border)' }}>
                {ctxTabs.map((t) => {
                  const on = t.k === contextTab;
                  return (
                    <button key={t.k} onClick={() => setContextTab(t.k)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 10px', borderRadius: 9999, background: on ? 'var(--charcoal)' : 'transparent', color: on ? '#fff' : 'var(--admin-dim)', border: '1px solid ' + (on ? 'var(--charcoal)' : 'transparent'), font: '600 10px/1 var(--font-sans)', cursor: 'pointer' }}>
                      <t.icon size={11} color="currentColor" />{t.label}
                      {t.count != null && t.count > 0 && <span style={{ font: '700 9px/1 var(--font-mono)', opacity: .7 }}>{t.count}</span>}
                    </button>
                  );
                })}
                <div style={{ flex: 1 }} />
                <button type="button" onClick={() => setContextPopup(false)} style={{ width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid var(--admin-border)', cursor: 'pointer' }}>
                  <X size={12} color="var(--admin-muted)" />
                </button>
              </div>
              <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
                {contextTab === 'source' && <SourceDocTab bookingId={bookingId} />}
                {contextTab === 'email' && bookingJob?.id && (
                  <EmailThreadTab
                    jobId={bookingJob.id}
                    booking={booking}
                    jobStatus={bookingJob.status}
                  />
                )}
                {contextTab === 'activity' && <ActivityLogTab bookingId={bookingId} />}
                {contextTab === 'versions' && <VersionsTab bookingId={bookingId} />}
                {contextTab === 'compare' && <ComparisonTab />}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    {assignOpen && bookingJob?.id ? (
      <BookingAssignUserPopover
        jobId={bookingJob.id}
        mirrorBookingId={bookingId}
        currentAssigneeId={bookingJob.assigned_external_user_id}
        anchorRect={assignAnchor}
        onClose={() => setAssignOpen(false)}
      />
    ) : null}
    </>
  );
};

export default BookingWorkspace;
