import React, { useState, useMemo } from 'react';
import {
  ChevronDown, Plus, Trash2, History, Check,
  Armchair, UtensilsCrossed, Wine, Speaker, Users, FileText,
} from 'lucide-react';
import {
  useListItemsForEventQuery,
  useListDocumentSectionsForPropertyQuery,
  usePullTemplatesForPropertyMutation,
  useCreateEventItemMutation,
  useDeleteEventItemMutation,
  useGetItemLastChangeQuery,
  useAcceptEventItemMutation,
  useUnacceptEventItemMutation,
} from '@/services/bookingEventsApi';
import { ConfBadge, SourcePill } from '@/components/admin/Badges';
import { ItemLastChangeHover, ItemLastChangeTooltipContent } from '@/components/shared/ItemLastChangeTooltip';
import { formatUSDate, formatUSDateTime } from '@/lib/dateFormat';
import type { BookingEventRow, BookingEventItemFullRow, DocumentSectionRow } from '@/types/bookingMirror';

/* ── helpers ─────────────────────────────────────────────────── */

const SECTION_ICON_MAP: Record<string, React.FC<{ size?: number; color?: string }>> = {
  'room setup': Armchair,
  'catering': UtensilsCrossed,
  'food': UtensilsCrossed,
  'beverage': Wine,
  'av': Speaker,
  'audio visual': Speaker,
  'audio/visual': Speaker,
  'guarantees': Users,
  'notes': FileText,
};

function sectionIcon(sectionName: string): React.FC<{ size?: number; color?: string }> {
  const lower = sectionName.toLowerCase();
  for (const [key, ic] of Object.entries(SECTION_ICON_MAP)) {
    if (lower.includes(key)) return ic;
  }
  return FileText;
}

type MergedSection = { name: string; sfIds: Set<string> };

function normalizeSecName(raw: string): string {
  let s = raw.trim();
  s = s.replace(/\s+items$/i, '').trim();
  return s;
}

function deduplicateSections(propertySections: DocumentSectionRow[]): MergedSection[] {
  const seen = new Map<string, MergedSection>();
  for (const sec of propertySections) {
    const display = normalizeSecName(sec.section_name || 'Other');
    const key = display.toLowerCase();
    if (seen.has(key)) {
      seen.get(key)!.sfIds.add(sec.salesforce_id);
    } else {
      seen.set(key, { name: display, sfIds: new Set([sec.salesforce_id]) });
    }
  }
  return [...seen.values()];
}

const SECTION_DISPLAY_ORDER: string[] = [
  'setup', 'menu', 'food', 'audio visual', 'audiovisual', 'audio/visual',
  'beverage', 'additional', 'additional notes',
];

function sectionSortKey(name: string): number {
  const lower = name.toLowerCase();
  for (let i = 0; i < SECTION_DISPLAY_ORDER.length; i++) {
    if (lower === SECTION_DISPLAY_ORDER[i] || lower.includes(SECTION_DISPLAY_ORDER[i])) return i;
  }
  return SECTION_DISPLAY_ORDER.length;
}

export function matchItemsToSections(
  propertySections: DocumentSectionRow[],
  items: BookingEventItemFullRow[],
): { name: string; items: BookingEventItemFullRow[] }[] {
  const merged = deduplicateSections(propertySections);
  const placed = new Set<number>();
  const result: { name: string; items: BookingEventItemFullRow[] }[] = [];

  for (const sec of merged) {
    const matched: BookingEventItemFullRow[] = [];
    for (const it of items) {
      if (placed.has(it.id)) continue;
      if (it.beo_section_salesforce_id && sec.sfIds.has(it.beo_section_salesforce_id)) {
        matched.push(it);
        placed.add(it.id);
      } else if (it.beo_section && it.beo_section.toLowerCase().trim() === sec.name.toLowerCase()) {
        matched.push(it);
        placed.add(it.id);
      }
    }
    result.push({ name: sec.name, items: matched });
  }

  const unmatched = items.filter((it) => !placed.has(it.id));
  if (unmatched.length > 0) {
    result.push({ name: 'Other', items: unmatched });
  }

  result.sort((a, b) => {
    const ka = sectionSortKey(a.name);
    const kb = sectionSortKey(b.name);
    if (ka !== kb) return ka - kb;
    return a.name.localeCompare(b.name);
  });

  return result;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/\s{2,}/g, ' ').trim();
}

/* ── Sub-components ──────────────────────────────────────────── */

export function FieldRow({ label, value, customerAsked, status = 'pending', conf, source, selected, onClick, note, hideActions }: {
  label: string; value: string; customerAsked?: string;
  status?: string; conf?: 'high' | 'low' | 'manual'; source?: 'portal_form' | 'portal_upload' | 'email_extraction' | 'admin_edit' | 'restored';
  selected?: boolean; onClick?: () => void; note?: string;
  hideActions?: boolean;
}) {
  const bg: Record<string, string> = { approved: 'rgba(5,150,105,.04)', changes: 'rgba(194,65,12,.04)', pending: 'transparent', flagged: 'rgba(37,99,235,.04)' };
  const bd: Record<string, string> = { approved: 'rgba(5,150,105,.3)', changes: 'rgba(194,65,12,.3)', pending: 'var(--admin-border)', flagged: 'rgba(37,99,235,.3)' };
  return (
    <div onClick={onClick} style={{ padding: '10px 12px', background: selected ? 'rgba(37,99,235,.06)' : (bg[status] || 'transparent'), border: '1px solid ' + (selected ? '#2563eb' : (bd[status] || 'var(--admin-border)')), borderRadius: 8, cursor: onClick ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', gap: 5, transition: 'all .12s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ font: '700 10px/1 var(--font-mono)', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--admin-muted)' }}>{label}</span>
        {!hideActions && conf && <ConfBadge level={conf} />}
        {!hideActions && source && <SourcePill source={source} />}
        <div style={{ flex: 1 }} />
        {!hideActions && status === 'approved' && <span style={{ font: '600 10px/1 var(--font-mono)', color: '#059669' }}>{'\u2713'} Accepted</span>}
        {!hideActions && status === 'pending' && <span style={{ font: '600 10px/1 var(--font-mono)', color: '#b45309' }}>{'\u26A0'} Needs Review</span>}
        {!hideActions && status === 'changes' && <span style={{ font: '600 10px/1 var(--font-mono)', color: '#c2410c' }}>{'\u270F\uFE0F'} Modified</span>}
      </div>
      {customerAsked && <div style={{ font: '400 11px/1.3 var(--font-sans)', color: 'var(--admin-muted)' }}><span style={{ font: '700 9px/1 var(--font-mono)', letterSpacing: '.04em', textTransform: 'uppercase' }}>Customer asked: </span>{customerAsked}</div>}
      <div style={{ font: '500 13px/1.4 var(--font-sans)', color: 'var(--admin-text)', maxHeight: 60, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' as const }} title={value}>{value}</div>
      {note && <div style={{ font: '400 11px/1.4 var(--font-mono)', color: 'var(--admin-muted)', padding: '4px 0 0' }}>{note}</div>}
    </div>
  );
}

export function Section({ icon: Ic, title, count, approved, children, defaultOpen = true, onAcceptAll }: {
  icon: React.FC<{ size?: number; color?: string }>; title: string; count: number; approved: number;
  children: React.ReactNode; defaultOpen?: boolean; onAcceptAll?: () => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const pct = count > 0 ? Math.round(approved / count * 100) : 0;
  return (
    <div style={{ background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', borderRadius: 10, flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button onClick={() => setOpen(!open)} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '11px 12px', background: 'transparent', border: 'none', cursor: 'pointer', minHeight: 40 }}>
          <span style={{ flexShrink: 0, display: 'inline-flex' }}>
            <Ic size={14} color="var(--admin-dim)" />
          </span>
          <span style={{ font: '700 10px/1 var(--font-mono)', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--admin-text)', whiteSpace: 'nowrap', flexShrink: 0 }}>{title}</span>
          <div style={{ flex: 1, height: 4, background: 'var(--admin-bg)', borderRadius: 999, overflow: 'hidden', maxWidth: 80, minWidth: 30 }}>
            <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? '#059669' : '#2563eb' }} />
          </div>
          <span style={{ font: '500 10px/1 var(--font-mono)', color: 'var(--admin-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>{approved}/{count}</span>
          <ChevronDown size={12} color="var(--admin-muted)" style={{ flexShrink: 0, transform: open ? 'rotate(0)' : 'rotate(-90deg)', transition: 'transform .15s' }} />
        </button>
        {onAcceptAll && approved < count && (
          <button
            onClick={(e) => { e.stopPropagation(); onAcceptAll(); }}
            style={{ marginRight: 10, padding: '4px 8px', borderRadius: 4, background: '#059669', border: 'none', color: '#fff', font: '600 9px/1 var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 3 }}
            title="Accept all items in this section"
          >
            <Check size={10} /> Accept All
          </button>
        )}
      </div>
      {open && <div style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: '0 10px 10px' }}>{children}</div>}
    </div>
  );
}

export function ItemRow({ item, hideActions, onEdit, onDelete, selected, onSelect }: {
  item: BookingEventItemFullRow;
  hideActions?: boolean;
  onEdit?: (item: BookingEventItemFullRow) => void;
  onDelete?: (item: BookingEventItemFullRow) => void;
  selected?: boolean;
  onSelect?: (item: BookingEventItemFullRow) => void;
}) {
  const rawDesc = item.rich_description || item.description || '';
  const desc = stripHtml(rawDesc);
  const qty = item.booked_quantity ?? item.actual_quantity;
  const price = item.unit_price != null ? `$${item.unit_price.toFixed(2)}` : null;
  const timeRange = [item.service_start_time, item.service_end_time].filter(Boolean).join(' \u2013 ');
  const [acceptItem] = useAcceptEventItemMutation();
  const [unacceptItem] = useUnacceptEventItemMutation();
  const { data: lastChange, isLoading: lastChangeLoading } = useGetItemLastChangeQuery(item.id);

  const isAccepted = !!item.accepted_at;

  let itemStatus: string = 'pending';
  if (isAccepted) {
    if (lastChange && lastChange.changed_at > (item.accepted_at || '') && lastChange.field_name !== 'accepted') {
      itemStatus = 'changes';
    } else {
      itemStatus = 'approved';
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <FieldRow
        label={item.item_name}
        value={desc || item.item_name}
        status={itemStatus}
        hideActions={hideActions}
        selected={selected}
        onClick={onSelect ? () => onSelect(item) : onEdit ? () => onEdit(item) : undefined}
        note={
          [qty != null ? `Qty: ${qty}` : '', price, timeRange].filter(Boolean).join(' \u00b7 ') || undefined
        }
      />
      <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
        <ItemLastChangeHover
          tooltip={<ItemLastChangeTooltipContent entry={lastChange} isLoading={lastChangeLoading} />}
        >
          <button
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 3, color: 'var(--admin-muted)', opacity: 0.7, borderRadius: 4 }}
            title="Last change"
          >
            <History size={12} />
          </button>
        </ItemLastChangeHover>
        {!hideActions && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isAccepted) unacceptItem({ itemId: item.id });
              else acceptItem({ itemId: item.id });
            }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: 3, borderRadius: 4,
              color: isAccepted ? '#059669' : 'var(--admin-muted)',
              opacity: isAccepted ? 1 : 0.6,
            }}
            title={isAccepted ? `Accepted by ${item.accepted_by_name || item.accepted_by}` : 'Accept item'}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = isAccepted ? '1' : '0.6'; }}
          >
            <Check size={12} />
          </button>
        )}
        {onDelete && item.source !== 'delphi' && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(item); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 3, color: '#dc2626', opacity: 0.6, borderRadius: 4 }}
            title="Remove item"
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = '0.6'; }}
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  );
}

export function EventMetaRow({ event }: { event: BookingEventRow | null }) {
  const [open, setOpen] = useState(false);
  if (!event) return null;

  const fields: { label: string; value: string | null }[] = [
    { label: 'Room', value: event.function_room_name },
    { label: 'Room Setup', value: event.function_room_setup_name },
    { label: 'Classification', value: event.event_classification_name },
    { label: 'Expected', value: event.expected_attendance?.toString() ?? null },
    { label: 'Guaranteed', value: event.guaranteed_attendance?.toString() ?? null },
    { label: 'Max Attendance', value: event.forecast_max_attendance?.toString() ?? null },
    { label: 'Set', value: event.event_set },
    { label: 'Rental', value: event.function_room_rental != null ? `$${event.function_room_rental.toFixed(2)}` : null },
    { label: 'Booked Qty', value: event.booked_quantity?.toString() ?? null },
    { label: 'Status', value: event.event_status },
    { label: 'Status Code', value: event.event_status_code },
    { label: 'Custom Status', value: event.custom_event_status_name },
    { label: 'Custom Status ID', value: event.custom_event_status },
    { label: 'Description', value: event.event_description },
    { label: 'End Date', value: event.end_date ? formatUSDate(event.end_date) : null },
    { label: 'BEO # Text', value: event.beo_number_text },
    { label: 'BEO Revised', value: event.is_beo_revised == null ? null : event.is_beo_revised ? 'Yes' : 'No' },
    { label: 'BEO Revised Date', value: event.last_beo_revised_date ? formatUSDate(event.last_beo_revised_date) : null },
    { label: 'SF ID', value: event.salesforce_id },
    { label: 'Room SF ID', value: event.function_room_salesforce_id },
    { label: 'Setup SF ID', value: event.function_room_setup_salesforce_id },
    { label: 'BEO Doc SF ID', value: event.beo_document_salesforce_id },
    { label: 'Synced At', value: event.synced_at ? formatUSDateTime(event.synced_at) : null },
  ];

  return (
    <div style={{ background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', borderRadius: 8, flexShrink: 0 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 10px', background: 'transparent', border: 'none', cursor: 'pointer',
        }}
      >
        <FileText size={12} color="var(--admin-muted)" />
        <span style={{ font: '600 9px/1 var(--font-mono)', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--admin-muted)' }}>
          Event Details
        </span>
        <span style={{ font: '400 9px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
          {fields.filter((f) => f.value != null && f.value !== '').length} fields
        </span>
        <div style={{ flex: 1 }} />
        <ChevronDown size={11} color="var(--admin-muted)" style={{ transform: open ? 'rotate(0)' : 'rotate(-90deg)', transition: 'transform .15s' }} />
      </button>
      {open && (
        <div style={{ padding: '0 10px 8px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 16px' }}>
          {fields.map((f) => (
            <div key={f.label} style={{ display: 'flex', gap: 4, font: '400 10px/1.4 var(--font-mono)', overflow: 'hidden' }}>
              <span style={{ color: 'var(--admin-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>{f.label}:</span>
              <span style={{ color: f.value ? 'var(--admin-text)' : 'var(--admin-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={f.value || ''}>
                {f.value || '\u2014'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export interface EventFieldSectionsProps {
  eventId: number;
  eventName: string;
  propertyId: number;
  event: BookingEventRow | null;
  /** Hide admin-only actions (ConfBadge, SourcePill, status labels) */
  hideActions?: boolean;
  /** Hide the "Pull BEO sections from Delphi" button */
  hidePullButton?: boolean;
  /** Hide the EventMetaRow (SF IDs, raw fields) */
  hideMetaRow?: boolean;
  /** Pre-loaded items — skips RTK query when provided */
  preloadedItems?: BookingEventItemFullRow[];
  /** Pre-loaded property sections — skips RTK query when provided */
  preloadedSections?: DocumentSectionRow[];
  /** Called when an item row is clicked for editing */
  onEditItem?: (item: BookingEventItemFullRow) => void;
  /** Highlight + select item (workspace field actions) */
  selectedItemId?: number | null;
  onSelectItem?: (item: BookingEventItemFullRow) => void;
  /** Called when an item is deleted */
  onDeleteItem?: (item: BookingEventItemFullRow) => void;
}

const EventFieldSections: React.FC<EventFieldSectionsProps> = ({
  eventId, eventName, propertyId, event,
  hideActions = false, hidePullButton = false, hideMetaRow = false,
  preloadedItems, preloadedSections, onEditItem, onDeleteItem, selectedItemId, onSelectItem,
}) => {
  const skipItemsQuery = !!preloadedItems || !eventId;
  const skipSectionsQuery = !!preloadedSections || !propertyId;
  const { data: fetchedItems = [], isFetching: loadingItems } = useListItemsForEventQuery(eventId, {
    skip: skipItemsQuery,
  });
  const { data: fetchedSections = [], isFetching: loadingSections } = useListDocumentSectionsForPropertyQuery(propertyId, {
    skip: skipSectionsQuery,
  });
  const [pullTemplates, { isLoading: pulling }] = usePullTemplatesForPropertyMutation();
  const [createItem] = useCreateEventItemMutation();
  const [deleteItem] = useDeleteEventItemMutation();
  const [acceptItem] = useAcceptEventItemMutation();
  const [addingSection, setAddingSection] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  const items = preloadedItems ?? fetchedItems;
  const propertySections = preloadedSections ?? fetchedSections;

  const matched = useMemo(
    () => matchItemsToSections(propertySections, items),
    [propertySections, items],
  );

  if ((!preloadedItems && loadingItems) || (!preloadedSections && loadingSections)) {
    return (
      <div style={{ padding: 20, textAlign: 'center', font: '400 12px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
        Loading {eventName}\u2026
      </div>
    );
  }

  if (propertySections.length === 0 && items.length === 0) {
    if (hidePullButton) {
      return (
        <div style={{ padding: '40px 20px', textAlign: 'center', font: '400 13px/1.4 var(--font-sans)', color: 'var(--admin-dim)' }}>
          No event items available yet.
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '40px 20px' }}>
        <div style={{ font: '400 13px/1.4 var(--font-sans)', color: 'var(--admin-dim)', textAlign: 'center' }}>
          BEO sections haven&rsquo;t been pulled for this property yet.
        </div>
        <button
          onClick={() => void pullTemplates(propertyId)}
          disabled={pulling}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 8,
            background: 'var(--charcoal)', color: '#fff', border: 'none',
            font: '600 12px/1 var(--font-sans)', cursor: pulling ? 'wait' : 'pointer',
            opacity: pulling ? 0.6 : 1,
          }}
        >
          {pulling ? 'Pulling sections\u2026' : 'Pull BEO sections from Delphi'}
        </button>
      </div>
    );
  }

  return (
    <>
      {matched.map(({ name, items: sectionItems }) => {
        const Ic = sectionIcon(name);
        const hasItems = sectionItems.length > 0;
        const approvedCount = sectionItems.filter((it) => !!it.accepted_at).length;
        const unacceptedItems = sectionItems.filter((it) => !it.accepted_at);
        return (
          <Section
            key={name}
            icon={Ic}
            title={name}
            count={sectionItems.length}
            approved={approvedCount}
            defaultOpen={hasItems}
            onAcceptAll={hideActions ? undefined : (unacceptedItems.length > 0 ? () => {
              unacceptedItems.forEach((it) => acceptItem({ itemId: it.id }));
            } : undefined)}
          >
            {hasItems
              ? sectionItems.map((it) => (
                  <ItemRow
                    key={it.id}
                    item={it}
                    hideActions={hideActions}
                    onEdit={onEditItem}
                    onDelete={
                      onDeleteItem
                      || ((item) => {
                        if (confirm('Remove this item?')) {
                          void deleteItem({
                            itemId: item.id,
                            mirrorEventId: item.mirror_event_id,
                            mirrorBookingId: item.mirror_booking_id,
                          });
                        }
                      })
                    }
                    selected={selectedItemId === it.id}
                    onSelect={onSelectItem}
                  />
                ))
              : <div style={{ padding: '8px 12px', font: '400 11px/1.3 var(--font-sans)', color: 'var(--admin-dim)', fontStyle: 'italic' }}>No items yet.</div>
            }
            {addingSection === name ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px' }}>
                <input
                  autoFocus
                  type="text"
                  placeholder="Item name..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newName.trim()) {
                      createItem({ body: { mirror_event_id: eventId, item_name: newName.trim(), beo_section: name } });
                      setNewName('');
                      setAddingSection(null);
                    } else if (e.key === 'Escape') {
                      setNewName('');
                      setAddingSection(null);
                    }
                  }}
                  style={{ flex: 1, padding: '5px 8px', border: '1px solid var(--admin-border)', borderRadius: 4, font: '400 11px/1.3 var(--font-sans)', background: 'var(--admin-bg)' }}
                />
                <button
                  onClick={() => { if (newName.trim()) { createItem({ body: { mirror_event_id: eventId, item_name: newName.trim(), beo_section: name } }); setNewName(''); setAddingSection(null); } }}
                  style={{ padding: '4px 10px', borderRadius: 4, background: 'var(--charcoal)', border: 'none', color: '#fff', font: '600 10px/1 var(--font-sans)', cursor: 'pointer' }}
                >
                  Add
                </button>
                <button
                  onClick={() => { setNewName(''); setAddingSection(null); }}
                  style={{ padding: '4px 8px', borderRadius: 4, background: 'transparent', border: '1px solid var(--admin-border)', font: '600 10px/1 var(--font-sans)', cursor: 'pointer', color: 'var(--admin-muted)' }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setAddingSection(name); setNewName(''); }}
                style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: 'none', border: 'none', cursor: 'pointer', font: '500 10px/1 var(--font-sans)', color: 'var(--accent-blue, #2563eb)' }}
              >
                <Plus size={11} /> Add Item
              </button>
            )}
          </Section>
        );
      })}
      {!hideMetaRow && <EventMetaRow event={event} />}
    </>
  );
};

export default EventFieldSections;
