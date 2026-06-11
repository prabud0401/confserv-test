import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock, Calendar, Clock, Users, Mail, ChevronRight, ArrowLeft,
  ChevronDown, Check, Upload, Eye, FileText, Edit,
  Wand2, AlertCircle, Plus, Trash2, History,
} from 'lucide-react';
import { UtensilsCrossed as Utensils, Wine, Speaker, Armchair } from 'lucide-react';
import { usePortal } from './PortalContext';
import { formatUSDate } from '@/lib/dateFormat';
import { ConfBadge } from '@/components/portal/PortalShell';
import { matchItemsToSections } from '@/components/shared/EventFieldSections';
import PortalBeoPreview from '@/components/shared/PortalBeoPreview';
import { ItemLastChangeHover, ItemLastChangeTooltipContent } from '@/components/shared/ItemLastChangeTooltip';
import {
  useUploadPortalDocumentMutation,
  useTriggerExtractionMutation,
  useGetExtractionStatusQuery,
  useApplyExtractionMutation,
  useUpdatePortalEventItemMutation,
  useCreatePortalEventItemMutation,
  useDeletePortalEventItemMutation,
  useAcceptPortalEventItemMutation,
  useUnacceptPortalEventItemMutation,
  useGetPortalItemLastChangeQuery,
  useGetBookingJobForBookingQuery,
  useGetBookingChangelogQuery,
  useListEmailsForJobQuery,
} from '@/services/bookingEventsApi';
import EmailThreadTab from '@/components/shared/context-tabs/EmailThreadTab';
import ActivityLogTab from '@/components/shared/context-tabs/ActivityLogTab';
import VersionsTab from '@/components/shared/context-tabs/VersionsTab';
import type { BookingEventRow } from '@/types/bookingMirror';

/* ── Shared sub-components ──────────────────────────────────── */

const STATUS_DOT: Record<string, { color: string; label: string }> = {
  complete: { color: '#16a34a', label: 'Complete' },
  active: { color: '#4a9eff', label: 'In Progress' },
  pending: { color: '#d1d5db', label: 'Not Started' },
};

interface FormSectionProps {
  icon: React.ReactNode;
  title: string;
  confidence?: 'high' | 'low' | 'manual';
  filled: number;
  total: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
  onAcceptAll?: () => void;
  acceptedCount?: number;
}

const FormSection: React.FC<FormSectionProps> = ({ icon, title, confidence, filled, total, defaultOpen = false, children, onAcceptAll, acceptedCount = 0 }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', marginBottom: 14, boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button
          onClick={() => setOpen(!open)}
          style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, padding: '14px 20px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', textAlign: 'left' }}
        >
          <span style={{ color: '#4a9eff', display: 'flex', flexShrink: 0 }}>{icon}</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em', color: '#4a9eff', flex: 1 }}>{title}</span>
          {confidence && <ConfBadge level={confidence} />}
          <span style={{ fontSize: 11, color: 'var(--admin-muted)' }}>{filled}/{total}</span>
          {open ? <ChevronDown size={16} color="var(--admin-muted)" /> : <ChevronRight size={16} color="var(--admin-muted)" />}
        </button>
        {onAcceptAll && acceptedCount < total && (
          <button
            onClick={(e) => { e.stopPropagation(); onAcceptAll(); }}
            style={{ marginRight: 14, padding: '4px 8px', borderRadius: 4, background: '#059669', border: 'none', color: '#fff', font: '600 9px/1 var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 3 }}
            title="Accept all items in this section"
          >
            <Check size={10} /> Accept All
          </button>
        )}
      </div>
      {open && <div style={{ padding: '0 20px 20px', borderTop: '1px solid var(--admin-border)' }}>{children}</div>}
    </div>
  );
};

const SummaryBlock: React.FC<{ icon: React.ReactNode; title: string; items: string[]; onEdit?: () => void }> = ({ icon, title, items, onEdit }) => (
  <div style={{ marginBottom: 20 }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: '#4a9eff', display: 'flex' }}>{icon}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em', color: '#4a9eff' }}>{title}</span>
      </div>
      {onEdit && <button onClick={onEdit} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', fontSize: 12, color: '#4a9eff', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}><Edit size={12} /> Edit</button>}
    </div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {items.map((item, i) => <span key={`${title}-${i}-${item}`} style={{ padding: '6px 14px', borderRadius: 7, border: '1px solid var(--admin-border)', background: '#f9fafb', fontSize: 12, fontWeight: 500, color: 'var(--admin-text)' }}>{item}</span>)}
      {items.length === 0 && <span style={{ fontSize: 12, color: 'var(--admin-muted)', fontStyle: 'italic' }}>Not specified</span>}
    </div>
  </div>
);

/* ── Sidebar Upload Panel (AI Upload tab) ────────────────────── */

const BADGE_MAP: Record<string, string> = { MATCHED: 'high', REVIEW: 'low', NOT_AVAILABLE: 'manual' };

const SidebarUploadPanel: React.FC<{ sessionToken: string; eventId: number; bookingId: number }> = ({ sessionToken, eventId }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<number | null>(null);
  const [phase, setPhase] = useState<'idle' | 'extracting' | 'done'>('idle');
  const [error, setError] = useState('');

  const [uploadDoc, { isLoading: uploading }] = useUploadPortalDocumentMutation();
  const [triggerExt] = useTriggerExtractionMutation();
  const [applyExt, { isLoading: applying }] = useApplyExtractionMutation();

  const shouldPoll = phase === 'extracting' && jobId != null;
  const { data: statusData } = useGetExtractionStatusQuery(
    { sessionToken, jobId: jobId! },
    { skip: !shouldPoll, pollingInterval: 2000 },
  );

  useEffect(() => {
    if (statusData?.job.status === 'COMPLETE') setPhase('done');
    else if (statusData?.job.status === 'FAILED') { setError('Extraction failed.'); setPhase('idle'); }
  }, [statusData?.job.status]);

  const handleUpload = useCallback(async () => {
    if (!selectedFile) return;
    setError('');
    try {
      const res = await uploadDoc({ sessionToken, file: selectedFile }).unwrap();
      setJobId(res.job_id);
      setPhase('extracting');
      await triggerExt({ sessionToken, jobId: res.job_id }).unwrap();
    } catch (e: any) {
      setError(e?.data?.detail || 'Upload failed.');
    }
  }, [selectedFile, sessionToken, uploadDoc, triggerExt]);

  const handleApply = useCallback(async () => {
    if (!jobId || !statusData?.results) return;
    const ids = statusData.results.filter((r) => r.match_status === 'MATCHED').map((r) => r.id);
    if (ids.length) {
      try {
        await applyExt({ sessionToken, jobId, eventId, acceptedResultIds: ids }).unwrap();
      } catch { /* proceed */ }
    }
    setPhase('idle');
    setSelectedFile(null);
    setJobId(null);
  }, [jobId, statusData, eventId, sessionToken, applyExt]);

  const pct = statusData?.job.progress_pct ?? 0;
  const results = statusData?.results || [];

  if (phase === 'extracting') {
    return (
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-text)' }}>Extracting...</div>
        <div style={{ height: 4, borderRadius: 2, background: '#e5e7eb', overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', borderRadius: 2, background: '#4a9eff', transition: 'width .5s' }} />
        </div>
        <div style={{ fontSize: 11, color: 'var(--admin-muted)' }}>{pct}% — matching to hotel catalog</div>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', flex: 1 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#059669' }}>
          {results.filter((r) => r.match_status === 'MATCHED').length} items matched
        </div>
        {results.map((r) => (
          <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', borderRadius: 6, border: '1px solid var(--admin-border)', fontSize: 11 }}>
            <div style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--admin-text)', fontWeight: 500 }}>{r.item_name}</div>
            <ConfBadge level={BADGE_MAP[r.match_status] || 'manual'} />
          </div>
        ))}
        <button onClick={handleApply} disabled={applying} style={{ marginTop: 4, padding: '8px 14px', borderRadius: 6, border: 'none', background: '#32373F', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
          {applying ? 'Applying...' : 'Apply to Event'}
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 10 }}>
      <input ref={fileInputRef} type="file" accept=".pdf,.docx,.xlsx,.xls,.doc,.csv,.msg" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) setSelectedFile(f); }} />
      {error && <div style={{ fontSize: 11, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 4, width: '100%' }}><AlertCircle size={12} />{error}</div>}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) setSelectedFile(f); }}
        style={{ border: '2px dashed var(--admin-border)', borderRadius: 10, padding: '20px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer', width: '100%', boxSizing: 'border-box' }}
      >
        <Upload size={20} color="var(--admin-muted)" />
        <div style={{ fontSize: 11, color: 'var(--admin-muted)', textAlign: 'center' }}>{selectedFile ? selectedFile.name : 'Drag & drop or click'}</div>
      </div>
      {selectedFile && (
        <button onClick={handleUpload} disabled={uploading} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', borderRadius: 6, border: 'none', background: '#4a9eff', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
          <Wand2 size={13} /> {uploading ? 'Uploading...' : 'Extract with AI'}
        </button>
      )}
    </div>
  );
};

/* ── Helpers ─────────────────────────────────────────────────── */

const SECTION_ICON_MAP: Record<string, React.FC<{ size?: number }>> = {
  'room setup': Armchair, setup: Armchair,
  catering: Utensils, food: Utensils, breakfast: Utensils, lunch: Utensils, dinner: Utensils,
  beverage: Wine, bar: Wine,
  av: Speaker, 'audio visual': Speaker, 'audio/visual': Speaker, audiovisual: Speaker,
  guarantee: Users, guarantees: Users,
  billing: FileText, events: FileText, guestrooms: FileText,
  'function room rental': FileText, additional: FileText, notes: FileText,
};

function getSectionIcon(name: string): React.FC<{ size?: number }> {
  const lower = name.toLowerCase();
  for (const [key, ic] of Object.entries(SECTION_ICON_MAP)) {
    if (lower.includes(key)) return ic;
  }
  return FileText;
}

/* ── Portal Edit Item Modal ─────────────────────────────────── */

function PortalEditItemModal({
  item,
  onClose,
  onSave,
}: {
  item: { id: number; item_name: string; description?: string | null; booked_quantity?: number | null; unit_price?: number | null; serving_unit?: string | null; service_start_time?: string | null; service_end_time?: string | null };
  onClose: () => void;
  onSave: (payload: Record<string, unknown>) => void;
}) {
  const [form, setForm] = useState({
    item_name: item.item_name ?? '',
    description: item.description ?? '',
    booked_quantity: item.booked_quantity ?? '',
    unit_price: item.unit_price ?? '',
    serving_unit: item.serving_unit ?? '',
    service_start_time: item.service_start_time ?? '',
    service_end_time: item.service_end_time ?? '',
  });

  const fields: { key: string; label: string; type: 'text' | 'number' }[] = [
    { key: 'item_name', label: 'Item Name', type: 'text' },
    { key: 'description', label: 'Description', type: 'text' },
    { key: 'booked_quantity', label: 'Quantity', type: 'number' },
    { key: 'unit_price', label: 'Unit Price', type: 'number' },
    { key: 'serving_unit', label: 'Serving Unit', type: 'text' },
    { key: 'service_start_time', label: 'Start Time', type: 'text' },
    { key: 'service_end_time', label: 'End Time', type: 'text' },
  ];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 950, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.3)' }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 400, maxWidth: '90vw', background: '#fff', borderRadius: 12, boxShadow: '0 20px 60px rgba(0,0,0,.15)', padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <span style={{ font: '600 14px/1 var(--font-sans)' }}>Edit Item</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'var(--admin-muted)' }}>&times;</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {fields.map((f) => (
            <label key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ font: '600 10px/1 var(--font-mono)', color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{f.label}</span>
              <input
                type={f.type}
                value={(form as Record<string, string | number>)[f.key] ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                style={{ padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, background: '#f8fafc' }}
              />
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
          <button onClick={onClose} style={{ padding: '8px 14px', borderRadius: 6, background: 'transparent', border: '1px solid #e2e8f0', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--admin-muted)' }}>Cancel</button>
          <button
            onClick={() => {
              const payload: Record<string, unknown> = {};
              for (const f of fields) {
                const v = (form as Record<string, string | number>)[f.key];
                const orig = (item as Record<string, unknown>)[f.key];
                const parsed = f.type === 'number' ? (v === '' ? undefined : parseFloat(String(v))) : (v === '' ? undefined : v);
                if (parsed !== undefined && parsed !== orig) {
                  payload[f.key] = parsed;
                }
              }
              if (Object.keys(payload).length > 0) onSave(payload);
              else onClose();
            }}
            style={{ padding: '8px 14px', borderRadius: 6, background: '#4a9eff', border: 'none', fontSize: 12, fontWeight: 600, color: '#fff', cursor: 'pointer' }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Portal Item Actions (hover tooltip + accept + edit + delete) ── */

function PortalItemActions({ item, sessionToken, isAccepted, onEdit, onDelete, onAccept, onUnaccept }: {
  item: { id: number; source?: string | null; accepted_by_name?: string | null; accepted_by?: string | null };
  sessionToken: string;
  isAccepted: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onAccept: () => void;
  onUnaccept: () => void;
}) {
  const { data: lastChangeData, isLoading: lastChangeLoading } = useGetPortalItemLastChangeQuery({ sessionToken, itemId: item.id });
  return (
    <>
      <ItemLastChangeHover
        tooltip={<ItemLastChangeTooltipContent entry={lastChangeData?.entry} isLoading={lastChangeLoading} />}
      >
        <button style={{ background: 'none', border: 'none', padding: 2, cursor: 'pointer', color: 'var(--admin-muted)' }} title="Last change">
          <History size={12} />
        </button>
      </ItemLastChangeHover>
      <button
        onClick={isAccepted ? onUnaccept : onAccept}
        style={{ background: 'none', border: 'none', padding: 2, cursor: 'pointer', color: isAccepted ? '#059669' : 'var(--admin-muted)', opacity: isAccepted ? 1 : 0.6, borderRadius: 4 }}
        title={isAccepted ? `Accepted by ${item.accepted_by_name || item.accepted_by || ''}` : 'Accept item'}
      >
        <Check size={12} />
      </button>
      <button
        onClick={onEdit}
        style={{ background: 'none', border: 'none', padding: 2, cursor: 'pointer', color: 'var(--admin-muted)' }}
        title="Edit item"
      >
        <Edit size={12} />
      </button>
      {item.source !== 'delphi' && (
        <button
          onClick={onDelete}
          style={{ background: 'none', border: 'none', padding: 2, cursor: 'pointer', color: '#dc2626' }}
          title="Remove item"
        >
          <Trash2 size={12} />
        </button>
      )}
    </>
  );
}

/* ── Main component ──────────────────────────────────────────── */

type Step = 1 | 2 | 3;

const EventsPage: React.FC = () => {
  const navigate = useNavigate();
  const { events, booking, coordinatorName, property, itemsByEvent, documentSections, sessionToken } = usePortal();
  const [updatePortalItem] = useUpdatePortalEventItemMutation();
  const [createPortalItem] = useCreatePortalEventItemMutation();
  const [deletePortalItem] = useDeletePortalEventItemMutation();
  const [acceptPortalItem] = useAcceptPortalEventItemMutation();
  const [unacceptPortalItem] = useUnacceptPortalEventItemMutation();

  const [step, setStep] = useState<Step>(1);
  const [activeIdx, setActiveIdx] = useState(0);

  /* ── Event grouping ── */
  const grouped = useMemo(() => {
    const sorted = [...events].sort((a, b) => (a.start_date || '').localeCompare(b.start_date || '') || (a.start_time_12_hour || '').localeCompare(b.start_time_12_hour || ''));
    const map = new Map<string, BookingEventRow[]>();
    sorted.forEach((ev, i) => {
      const day = ev.start_date ? `Day ${[...new Set(sorted.slice(0, i + 1).map((e) => e.start_date?.slice(0, 10)))].length} - ${formatUSDate(ev.start_date)}` : 'Unscheduled';
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(ev);
    });
    return map;
  }, [events]);

  const flatEvents = useMemo(() => [...grouped.values()].flat(), [grouped]);
  const activeEvent = flatEvents[activeIdx] || flatEvents[0];
  const evItems = useMemo(() => itemsByEvent.get(activeEvent?.id ?? 0) || [], [itemsByEvent, activeEvent]);

  /* ── Step 1 helpers ── */
  const coordInitials = coordinatorName.split(/\s+/).map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '??';
  const coordEmail = property?.property_contact || booking.booking_contact_email || '';

  /* ── Step 2 helpers ── */
  const hasItems = evItems.length > 0;
  const [sidebarTab, setSidebarTab] = useState<'preview' | 'upload' | 'emails' | 'activity' | 'versions'>(hasItems ? 'preview' : 'upload');
  useEffect(() => { setSidebarTab(hasItems ? 'preview' : 'upload'); }, [hasItems]);

  const { data: bookingJob } = useGetBookingJobForBookingQuery(booking.id, { skip: !booking.id });
  const { data: jobEmails = [] } = useListEmailsForJobQuery(bookingJob?.id ?? 0, { skip: !bookingJob?.id });
  const { data: bookingChangelog = [] } = useGetBookingChangelogQuery(booking.id, { skip: !booking.id });

  const [addingToSection, setAddingToSection] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [editingPortalItem, setEditingPortalItem] = useState<typeof evItems[number] | null>(null);

  const dynamicSections = useMemo(
    () => matchItemsToSections(documentSections, evItems),
    [documentSections, evItems],
  );
  /* ── Step 3 helpers ── */
  const reviewSummarySections = useMemo(() => {
    return dynamicSections.map((sec) => {
      const names = sec.items.map((it) => (it.item_name || '').trim()).filter(Boolean);
      const lower = sec.name.toLowerCase();
      const isSetup = lower.includes('setup');
      const setupName = activeEvent?.function_room_setup_name?.trim();
      let items: string[] = names;
      if (isSetup && setupName && !names.some((n) => n.toLowerCase() === setupName.toLowerCase())) {
        items = [setupName, ...names];
      } else if (isSetup && names.length === 0 && setupName) {
        items = [setupName];
      }
      return { name: sec.name, Icon: getSectionIcon(sec.name), items };
    });
  }, [dynamicSections, activeEvent]);

  const remainingEvents = useMemo(
    () => flatEvents.filter((_, i) => i !== activeIdx),
    [flatEvents, activeIdx],
  );

  return (
    <div style={{ height: 'calc(100vh - 57px)', background: 'var(--admin-bg)', display: 'flex', overflow: 'hidden' }}>
      {/* ═══ Sidebar — always visible ═══ */}
      <aside style={{ width: 280, background: 'var(--admin-surface)', borderRight: '1px solid var(--admin-border)', display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0 }}>
        <div style={{ padding: '0 20px 16px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--admin-muted)' }}>
          Event List
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {[...grouped.entries()].map(([day, evts]) => (
            <div key={day} style={{ marginBottom: 16 }}>
              <div style={{ padding: '0 20px', fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', marginBottom: 6 }}>{day}</div>
              {evts.map((ev) => {
                const idx = flatEvents.indexOf(ev);
                const isActive = idx === activeIdx;
                const evItemCount = (itemsByEvent.get(ev.id) || []).length;
                const dot = evItemCount > 0 ? STATUS_DOT.complete : STATUS_DOT.pending;
                return (
                  <button key={ev.id} onClick={() => { setActiveIdx(idx); if (step > 1) setStep(1); }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 20px', background: isActive ? '#fff' : 'transparent', border: 'none', borderLeft: isActive ? '3px solid #4a9eff' : '3px solid transparent', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)', transition: 'background .15s' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, color: 'var(--admin-muted)', marginBottom: 2 }}>{ev.start_time_12_hour || 'TBD'}</div>
                      <div style={{ fontSize: 13, fontWeight: isActive ? 600 : 500, color: 'var(--admin-text)' }}>{ev.event_name}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: dot.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 10, color: 'var(--admin-muted)', whiteSpace: 'nowrap' }}>{dot.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div style={{ padding: '16px 20px 0', borderTop: '1px solid var(--admin-border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--admin-muted)', marginBottom: 6 }}>
            <span>Progress</span>
            <span>{flatEvents.filter((ev) => (itemsByEvent.get(ev.id) || []).length > 0).length}/{events.length} events</span>
          </div>
          <div style={{ height: 6, borderRadius: 3, background: '#e5e7eb', overflow: 'hidden' }}>
            <div style={{ width: `${events.length > 0 ? Math.round((flatEvents.filter((ev) => (itemsByEvent.get(ev.id) || []).length > 0).length / events.length) * 100) : 0}%`, height: '100%', borderRadius: 3, background: '#4a9eff', transition: 'width .3s' }} />
          </div>
        </div>
      </aside>

      {/* ═══ Right panel — changes with step ═══ */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

        {/* ──── STEP 1 & 3 use a single scrollable wrapper ──── */}
        {step !== 2 && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>

          {/* ──── STEP 1: Event Overview ──── */}
          {step === 1 && (
            <>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Step 1 of 3</div>
              <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 700, color: 'var(--admin-text)' }}>Event Overview</h1>
              <p style={{ margin: '0 0 24px', fontSize: 13, color: 'var(--admin-dim)' }}>Review the events your coordinator has prepared. You'll provide details for each one.</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 8, background: '#eef4ff', marginBottom: 20, fontSize: 12, color: '#1e40af' }}>
                <Lock size={14} /><span>This event overview is read-only. Your coordinator set up these details.</span>
              </div>

              {activeEvent && (
                <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '28px 28px 24px', marginBottom: 20, boxShadow: 'var(--shadow-sm)' }}>
                  <h2 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 600, color: 'var(--admin-text)' }}>{activeEvent.event_name}</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px 32px' }}>
                    {[
                      { icon: Calendar, label: 'Date', value: activeEvent.start_date ? formatUSDate(activeEvent.start_date) : 'TBD' },
                      { icon: Clock, label: 'Time', value: activeEvent.start_time_12_hour && activeEvent.end_time_12_hour ? `${activeEvent.start_time_12_hour} - ${activeEvent.end_time_12_hour}` : activeEvent.start_time_12_hour || 'TBD' },
                      { icon: Users, label: 'Room', value: activeEvent.function_room_name || 'TBD' },
                      { icon: Users, label: 'Attendance', value: activeEvent.guaranteed_attendance != null ? `${activeEvent.guaranteed_attendance} guests` : activeEvent.expected_attendance != null ? `${activeEvent.expected_attendance} expected` : 'TBD' },
                      ...(activeEvent.function_room_rental != null ? [{ icon: Calendar, label: 'Room Rental', value: `$${activeEvent.function_room_rental.toLocaleString()}` }] : []),
                    ].map((item) => (
                      <div key={item.label}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 4 }}><item.icon size={13} />{item.label}</div>
                        <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--admin-text)' }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
                <div style={{ flex: 1, background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#3730a3', flexShrink: 0 }}>{coordInitials}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>{coordinatorName}</div>
                    {coordEmail && <div style={{ fontSize: 12, color: 'var(--admin-muted)', display: 'flex', alignItems: 'center', gap: 4 }}><Mail size={11} />{coordEmail}</div>}
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--admin-muted)' }}>Your Coordinator</span>
                </div>
                <button onClick={() => setStep(2)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 28px', borderRadius: 7, border: 'none', background: '#32373F', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  Continue <ChevronRight size={15} />
                </button>
              </div>
            </>
          )}

          {/* ──── STEP 3: Review & Confirm ──── */}
          {step === 3 && activeEvent && (
            <>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14, gap: 16, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 2 }}>Step 3 of 3</div>
                  <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: 'var(--admin-text)' }}>Review & Confirm</h1>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--admin-dim)', maxWidth: 420, textAlign: 'right', lineHeight: 1.5 }}>Review your event details before submitting. Your coordinator will review and may request changes before generating the final BEO.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(280px, 380px)', gap: 16, alignItems: 'start', width: '100%' }}>
                <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '22px 20px 20px', boxShadow: 'var(--shadow-sm)', minWidth: 0 }}>
                  <h2 style={{ margin: '0 0 16px', fontSize: 17, fontWeight: 600, color: 'var(--admin-text)' }}>{activeEvent.event_name}</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px 20px', marginBottom: 22, paddingBottom: 20, borderBottom: '1px solid var(--admin-border)' }}>
                    {[
                      { icon: Calendar, label: 'Date', value: activeEvent.start_date ? formatUSDate(activeEvent.start_date) : 'TBD' },
                      { icon: Clock, label: 'Time', value: activeEvent.start_time_12_hour && activeEvent.end_time_12_hour ? `${activeEvent.start_time_12_hour} - ${activeEvent.end_time_12_hour}` : activeEvent.start_time_12_hour || 'TBD' },
                      { icon: Armchair, label: 'Room', value: activeEvent.function_room_name || 'TBD' },
                      { icon: Users, label: 'Guarantee', value: activeEvent.guaranteed_attendance != null ? `${activeEvent.guaranteed_attendance} guests` : activeEvent.expected_attendance != null ? `${activeEvent.expected_attendance} expected` : 'TBD' },
                      { icon: Calendar, label: 'Room rental', value: activeEvent.function_room_rental != null ? `$${activeEvent.function_room_rental.toLocaleString()}` : '$0' },
                      { icon: Users, label: 'Booking contact', value: booking.booking_contact_name?.trim() || 'TBD' },
                    ].map((item) => (
                      <div key={item.label} style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 3 }}><item.icon size={12} />{item.label}</div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--admin-text)', wordBreak: 'break-word' }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--admin-muted)', marginBottom: 14 }}>Coordinator: <span style={{ fontWeight: 600, color: 'var(--admin-text)' }}>{coordinatorName}</span></div>
                  {reviewSummarySections.map(({ name, Icon, items }) => (
                    <SummaryBlock key={name} icon={<Icon size={16} />} title={name} items={items} onEdit={() => setStep(2)} />
                  ))}
                  {reviewSummarySections.length === 0 && (
                    <div style={{ fontSize: 13, color: 'var(--admin-muted)', fontStyle: 'italic' }}>No BEO sections for this event.</div>
                  )}
                </div>

                <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: 520 }}>
                    <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--admin-border)', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Eye size={14} color="var(--admin-muted)" />
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)' }}>BEO Preview</span>
                    </div>
                    <div style={{ flex: 1, minHeight: 0, background: '#e5e7eb' }}>
                      <PortalBeoPreview
                        booking={booking}
                        property={property}
                        activeEvent={activeEvent}
                        items={evItems}
                        documentSections={documentSections}
                      />
                    </div>
                  </div>
                  <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '14px 16px', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)', marginBottom: 8 }}>What happens next?</div>
                    {['Your coordinator reviews your submission', 'They may request changes on specific fields', 'Once approved, a final BEO is generated', 'You sign the BEO electronically'].map((text, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: 12, color: 'var(--admin-dim)', lineHeight: 1.5 }}>
                        <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#eef4ff', color: '#4a9eff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                        <span>{text}</span>
                      </div>
                    ))}
                  </div>
                  {remainingEvents.length > 0 && (
                    <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '14px 16px', boxShadow: 'var(--shadow-sm)', overflowY: 'auto' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)', marginBottom: 8 }}>Other events</div>
                      {remainingEvents.map((ev) => {
                        const cnt = (itemsByEvent.get(ev.id) || []).length;
                        const st = cnt > 0 ? STATUS_DOT.complete : STATUS_DOT.pending;
                        return (
                          <div key={ev.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--admin-border)', fontSize: 12 }}>
                            <span style={{ fontWeight: 500, color: 'var(--admin-text)', minWidth: 0, wordBreak: 'break-word' }}>{ev.event_name}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.color }} />
                              <span style={{ color: 'var(--admin-muted)', fontSize: 11, whiteSpace: 'nowrap' }}>{st.label}</span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
        )}

        {/* ──── STEP 2: Event Details Form (own flex layout) ──── */}
        {step === 2 && activeEvent && (
          <>
            {/* Event info ribbon — fixed at top */}
            <div style={{ padding: '0 32px', flexShrink: 0 }}>
              <div style={{ background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', borderRadius: 10, margin: '16px 0 12px', boxShadow: 'var(--shadow-xs)', overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', borderBottom: '1px solid var(--admin-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--admin-text)' }}>{activeEvent.event_name}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#16a34a' }}><Check size={12} /> Saved</span>
                  </div>
                  <button style={{ background: 'none', border: 'none', fontSize: 12, color: '#4a9eff', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>Save Draft</button>
                </div>
                <div style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, auto)', gap: '0 28px', flex: 1 }}>
                    {[
                      { icon: Calendar, label: 'Date', value: activeEvent.start_date ? formatUSDate(activeEvent.start_date) : 'TBD' },
                      { icon: Clock, label: 'Time', value: activeEvent.start_time_12_hour && activeEvent.end_time_12_hour ? `${activeEvent.start_time_12_hour} - ${activeEvent.end_time_12_hour}` : activeEvent.start_time_12_hour || 'TBD' },
                      { icon: Users, label: 'Room', value: activeEvent.function_room_name || 'TBD' },
                      { icon: Users, label: 'Attendance', value: activeEvent.guaranteed_attendance != null ? `${activeEvent.guaranteed_attendance} guests` : activeEvent.expected_attendance != null ? `${activeEvent.expected_attendance} expected` : 'TBD' },
                      { icon: Calendar, label: 'Room Rental', value: activeEvent.function_room_rental != null ? `$${activeEvent.function_room_rental.toLocaleString()}` : '$0' },
                    ].map((item) => (
                      <div key={item.label}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 2 }}><item.icon size={11} />{item.label}</div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--admin-text)', whiteSpace: 'nowrap' }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ borderLeft: '1px solid var(--admin-border)', paddingLeft: 16, display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#3730a3' }}>{coordInitials}</div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-text)' }}>{coordinatorName}</div>
                      {coordEmail && <div style={{ fontSize: 10, color: 'var(--admin-muted)', display: 'flex', alignItems: 'center', gap: 3 }}><Mail size={9} />{coordEmail}</div>}
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Two-column area that fills remaining height */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 38%', gap: 24, flex: 1, minHeight: 0, padding: '0 32px', overflow: 'hidden' }}>
              {/* Left: scrollable form */}
              <div style={{ overflowY: 'auto', paddingBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>Step 2 of 3</div>
                <h1 style={{ margin: '0 0 12px', fontSize: 20, fontWeight: 700, color: 'var(--admin-text)' }}>Event Details</h1>
                {dynamicSections.map((sec, i) => {
                  const Icon = getSectionIcon(sec.name);
                  const secAccepted = sec.items.filter((it) => !!it.accepted_at).length;
                  const secUnaccepted = sec.items.filter((it) => !it.accepted_at);
                  return (
                    <FormSection
                      key={sec.name}
                      icon={<Icon size={16} />}
                      title={sec.name}
                      confidence={sec.items.length > 0 ? 'high' : 'manual'}
                      filled={sec.items.length}
                      total={sec.items.length}
                      defaultOpen={i === 0}
                      acceptedCount={secAccepted}
                      onAcceptAll={secUnaccepted.length > 0 ? () => {
                        secUnaccepted.forEach((it) => acceptPortalItem({ sessionToken, itemId: it.id }));
                      } : undefined}
                    >
                      <div style={{ borderLeft: '3px solid #4a9eff', paddingLeft: 14, marginTop: 14 }}>
                        {sec.items.map((it) => {
                          const isAccepted = !!it.accepted_at;
                          return (
                          <div key={it.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--admin-border)', fontSize: 12, background: isAccepted ? 'rgba(5,150,105,.03)' : undefined, borderRadius: isAccepted ? 4 : undefined }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                              <span style={{ fontWeight: 500, color: 'var(--admin-text)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.item_name}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--admin-muted)' }}>
                                  Qty
                                  <input
                                    type="number"
                                    min={0}
                                    defaultValue={it.booked_quantity ?? ''}
                                    style={{ width: 52, padding: '3px 6px', border: '1px solid var(--admin-border)', borderRadius: 4, fontSize: 11, textAlign: 'center', background: 'var(--admin-bg)' }}
                                    onBlur={(e) => {
                                      const val = e.target.value.trim() === '' ? null : parseFloat(e.target.value);
                                      if (val !== it.booked_quantity) {
                                        updatePortalItem({ sessionToken, itemId: it.id, body: { booked_quantity: val as number } });
                                      }
                                    }}
                                  />
                                </label>
                                <PortalItemActions
                                  item={it}
                                  sessionToken={sessionToken}
                                  isAccepted={isAccepted}
                                  onEdit={() => setEditingPortalItem(it)}
                                  onDelete={() => { if (confirm('Remove this item?')) deletePortalItem({ sessionToken, itemId: it.id }); }}
                                  onAccept={() => acceptPortalItem({ sessionToken, itemId: it.id })}
                                  onUnaccept={() => unacceptPortalItem({ sessionToken, itemId: it.id })}
                                />
                                {it.source && <ConfBadge level={it.source} />}
                              </div>
                            </div>
                            <input
                              type="text"
                              placeholder="Add notes or description..."
                              defaultValue={it.description ?? ''}
                              style={{ marginTop: 6, width: '100%', padding: '5px 8px', border: '1px solid var(--admin-border)', borderRadius: 4, fontSize: 11, color: 'var(--admin-dim)', background: 'var(--admin-bg)', boxSizing: 'border-box' }}
                              onBlur={(e) => {
                                const val = e.target.value.trim();
                                if (val !== (it.description ?? '')) {
                                  updatePortalItem({ sessionToken, itemId: it.id, body: { description: val } });
                                }
                              }}
                            />
                          </div>
                          );
                        })}
                        {sec.items.length === 0 && (
                          <div style={{ padding: '8px 0', fontSize: 12, color: 'var(--admin-muted)', fontStyle: 'italic' }}>No items yet</div>
                        )}
                        {/* Add new item inline */}
                        {addingToSection === sec.name ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 0' }}>
                            <input
                              autoFocus
                              type="text"
                              placeholder="Item name..."
                              value={newItemName}
                              onChange={(e) => setNewItemName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && newItemName.trim()) {
                                  createPortalItem({ sessionToken, body: { mirror_event_id: activeEvent!.id, item_name: newItemName.trim(), beo_section: sec.name } });
                                  setNewItemName('');
                                  setAddingToSection(null);
                                } else if (e.key === 'Escape') {
                                  setNewItemName('');
                                  setAddingToSection(null);
                                }
                              }}
                              style={{ flex: 1, padding: '5px 8px', border: '1px solid var(--admin-border)', borderRadius: 4, fontSize: 11, background: 'var(--admin-bg)' }}
                            />
                            <button
                              onClick={() => {
                                if (newItemName.trim()) {
                                  createPortalItem({ sessionToken, body: { mirror_event_id: activeEvent!.id, item_name: newItemName.trim(), beo_section: sec.name } });
                                  setNewItemName('');
                                  setAddingToSection(null);
                                }
                              }}
                              style={{ padding: '4px 10px', borderRadius: 4, background: '#4a9eff', border: 'none', color: '#fff', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                            >
                              Add
                            </button>
                            <button
                              onClick={() => { setNewItemName(''); setAddingToSection(null); }}
                              style={{ padding: '4px 8px', borderRadius: 4, background: 'transparent', border: '1px solid var(--admin-border)', fontSize: 11, cursor: 'pointer', color: 'var(--admin-muted)' }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setAddingToSection(sec.name); setNewItemName(''); }}
                            style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '8px 0', background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#4a9eff', fontWeight: 500 }}
                          >
                            <Plus size={12} /> Add Item
                          </button>
                        )}
                      </div>
                    </FormSection>
                  );
                })}
                {dynamicSections.length === 0 && (
                  <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--admin-muted)', fontSize: 13 }}>No BEO sections available for this event.</div>
                )}
              </div>

              {/* Right: BEO Preview — fills full height */}
              <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden', marginBottom: 16 }}>
                <div style={{ display: 'flex', borderBottom: '1px solid var(--admin-border)', flexShrink: 0, flexWrap: 'wrap' }}>
                  {([
                    { key: 'preview' as const, label: 'BEO Preview', icon: <Eye size={13} /> },
                    { key: 'upload' as const, label: 'AI Upload', icon: <Upload size={13} /> },
                    { key: 'emails' as const, label: `Emails${jobEmails.length ? ` ${jobEmails.length}` : ''}`, icon: <Mail size={13} /> },
                    { key: 'activity' as const, label: 'Activity', icon: <History size={13} /> },
                    { key: 'versions' as const, label: `Versions${bookingChangelog.length ? ` ${bookingChangelog.length}` : ''}`, icon: <Clock size={13} /> },
                  ]).map((tab) => (
                    <button key={tab.key} onClick={() => setSidebarTab(tab.key)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, padding: '9px 6px', background: 'none', border: 'none', borderBottom: sidebarTab === tab.key ? '2px solid #4a9eff' : '2px solid transparent', fontSize: 11, fontWeight: sidebarTab === tab.key ? 600 : 500, color: sidebarTab === tab.key ? '#4a9eff' : 'var(--admin-muted)', cursor: 'pointer', fontFamily: 'var(--font-sans)', whiteSpace: 'nowrap' }}>
                      {tab.icon}{tab.label}
                    </button>
                  ))}
                </div>
                <div style={{ background: 'var(--admin-surface)', borderRadius: '0 0 10px 10px', border: '1px solid var(--admin-border)', borderTop: 'none', boxShadow: 'var(--shadow-sm)', flex: 1, overflow: 'hidden', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                  {sidebarTab === 'preview' && (
                    <PortalBeoPreview
                      booking={booking}
                      property={property}
                      activeEvent={activeEvent}
                      items={evItems}
                      documentSections={documentSections}
                    />
                  )}
                  {sidebarTab === 'upload' && (
                    <SidebarUploadPanel sessionToken={sessionToken} eventId={activeEvent.id} bookingId={booking.id} />
                  )}
                  {sidebarTab === 'emails' && bookingJob?.id && (
                    <div style={{ flex: 1, overflow: 'auto', padding: 14 }}>
                      <EmailThreadTab jobId={bookingJob.id} />
                    </div>
                  )}
                  {sidebarTab === 'emails' && !bookingJob?.id && (
                    <div style={{ padding: 20, fontSize: 12, color: 'var(--admin-dim)', fontStyle: 'italic' }}>No emails yet.</div>
                  )}
                  {sidebarTab === 'activity' && (
                    <div style={{ flex: 1, overflow: 'auto', padding: 14 }}>
                      <ActivityLogTab bookingId={booking.id} />
                    </div>
                  )}
                  {sidebarTab === 'versions' && (
                    <div style={{ flex: 1, overflow: 'auto', padding: 14 }}>
                      <VersionsTab bookingId={booking.id} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ═══ Bottom nav — always visible ═══ */}
        {step !== 1 && <div style={{ background: 'var(--admin-surface)', borderTop: '1px solid var(--admin-border)', padding: '10px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          {step === 2 && (
            <>
              <button onClick={() => navigate('../')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 7, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', color: 'var(--admin-text)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
                <ArrowLeft size={15} /> Back
              </button>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#16a34a' }}><Check size={13} /> Auto-saved</span>
              <button onClick={() => setStep(3)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 24px', borderRadius: 7, border: 'none', background: '#32373F', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
                Continue to Review <ChevronRight size={15} />
              </button>
            </>
          )}
          {step === 3 && (
            <>
              <button onClick={() => setStep(2)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 22px', borderRadius: 7, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', color: 'var(--admin-text)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
                <ArrowLeft size={15} /> Back to Edit
              </button>
              <button onClick={() => navigate('../done')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 28px', borderRadius: 7, border: 'none', background: '#32373F', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
                Submit to Hotel <ChevronRight size={15} />
              </button>
            </>
          )}
        </div>}
      </main>
      {editingPortalItem && (
        <PortalEditItemModal
          item={editingPortalItem}
          onClose={() => setEditingPortalItem(null)}
          onSave={(payload) => {
            updatePortalItem({ sessionToken, itemId: editingPortalItem.id, body: payload });
            setEditingPortalItem(null);
          }}
        />
      )}
    </div>
  );
};

export default EventsPage;
