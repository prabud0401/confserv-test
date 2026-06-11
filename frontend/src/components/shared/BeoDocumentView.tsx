import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  useGetConfservPropertyQuery,
  useListItemsForEventQuery,
  useListBeoDocumentsForBookingQuery,
  useListDocumentSectionsForPropertyQuery,
} from '@/services/bookingEventsApi';
import { formatUSDate, formatUSDateNumeric } from '@/lib/dateFormat';
import type {
  BookingMirrorFullRow,
  BookingEventRow,
  BookingEventItemFullRow,
  BEODocumentRow,
  ConfservPropertyRow,
  DocumentSectionRow,
} from '@/types/bookingMirror';

/* ── helpers ─────────────────────────────────────────────────── */

function normalizeSecName(raw: string): string {
  return raw.trim().replace(/\s+items$/i, '').trim();
}

type MergedSection = { name: string; sfIds: Set<string> };

function deduplicateSections(sections: DocumentSectionRow[]): MergedSection[] {
  const seen = new Map<string, MergedSection>();
  for (const sec of sections) {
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

function matchItemsToSections(
  propertySections: DocumentSectionRow[],
  allItems: BookingEventItemFullRow[],
): { name: string; items: BookingEventItemFullRow[] }[] {
  const printable = allItems.filter((it) => it.do_not_print_on_beo !== true);
  const merged = deduplicateSections(propertySections);
  const placed = new Set<number>();
  const result: { name: string; items: BookingEventItemFullRow[] }[] = [];

  for (const sec of merged) {
    const matched: BookingEventItemFullRow[] = [];
    for (const it of printable) {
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

  const unmatched = printable.filter((it) => !placed.has(it.id));
  if (unmatched.length > 0) {
    result.push({ name: 'Other', items: unmatched });
  }
  return result;
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function fmtPrice(v: number | null | undefined): string {
  if (v == null) return '';
  return `$${v.toFixed(2)}`;
}

const SECTION_ORDER_LEFT = ['setup', 'audio visual', 'audio/visual', 'av', 'audiovisual'];
const SECTION_ORDER_RIGHT = ['menu', 'food', 'beverage'];

function getSectionSide(name: string): 'left' | 'right' | 'full' {
  const n = name.toLowerCase();
  if (SECTION_ORDER_LEFT.some((k) => n.includes(k))) return 'left';
  if (SECTION_ORDER_RIGHT.some((k) => n.includes(k))) return 'right';
  return 'full';
}

/* ── Styles ──────────────────────────────────────────────────── */

const S = {
  page: {
    fontFamily: 'Arial, sans-serif',
    fontSize: 11,
    color: '#000',
    background: '#fff',
    maxWidth: '8.5in',
    margin: '0 auto',
    padding: '0.25in 0.35in',
    boxSizing: 'border-box' as const,
    lineHeight: 1.4,
  },
  headerTop: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  statusInfo: {
    color: '#d00',
    fontWeight: 700 as const,
    width: '30%',
    fontSize: 11,
  },
  logoArea: {
    textAlign: 'center' as const,
    width: '40%',
  },
  hotelName: {
    fontSize: 10,
    letterSpacing: 2,
    margin: 0,
  },
  brand: {
    fontSize: 22,
    fontFamily: 'serif',
    marginTop: -3,
    marginBottom: 0,
  },
  beoInfo: {
    textAlign: 'right' as const,
    width: '30%',
    fontSize: 10,
  },
  addressCenter: {
    textAlign: 'center' as const,
    fontSize: 9,
    margin: '4px 0',
  },
  title: {
    textAlign: 'center' as const,
    fontSize: 13,
    fontWeight: 700 as const,
    margin: '3px 0',
    borderBottom: '1px solid #000',
    paddingBottom: 4,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    marginBottom: 6,
  },
  cell: {
    border: '1px solid #000',
    padding: 4,
    verticalAlign: 'top' as const,
    fontSize: 11,
  },
  labelCell: {
    border: '1px solid #000',
    padding: 4,
    verticalAlign: 'top' as const,
    fontSize: 11,
    backgroundColor: '#f2f2f2',
    fontWeight: 700 as const,
    width: '15%',
    whiteSpace: 'nowrap' as const,
  },
  valueCell: {
    border: '1px solid #000',
    padding: 4,
    verticalAlign: 'top' as const,
    fontSize: 11,
    width: '35%',
  },
  eventTh: {
    border: '1px solid #000',
    padding: 4,
    backgroundColor: '#f2f2f2',
    textAlign: 'left' as const,
    fontSize: 10,
    fontWeight: 700 as const,
  },
  sectionContainer: {
    display: 'flex',
    border: '1px solid #000',
  },
  sectionCol: {
    flex: 1,
    padding: 0,
    minWidth: 0,
  },
  sectionHeader: {
    backgroundColor: '#f2f2f2',
    textAlign: 'center' as const,
    fontWeight: 700 as const,
    fontSize: 12,
    padding: 4,
    borderBottom: '1px solid #000',
  },
  sectionContent: {
    padding: 5,
    lineHeight: 1.4,
    fontSize: 11,
  },
  sigRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 20,
    borderTop: '1px solid #000',
    paddingTop: 5,
    fontSize: 10,
  },
  sigBlock: {
    width: '45%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sigLine: {
    borderBottom: '1px solid #000',
    flexGrow: 1,
    margin: '0 10px',
    height: 20,
  },
};

/* ── Hidden item fetcher (one per event, reports items up) ──── */

function EventItemsFetcher({
  eventId,
  onData,
}: {
  eventId: number;
  onData: (eventId: number, items: BookingEventItemFullRow[]) => void;
}) {
  const { data = [] } = useListItemsForEventQuery(eventId, { skip: !eventId });
  useEffect(() => {
    onData(eventId, data);
  }, [eventId, data, onData]);
  return null;
}

/* ── Sub-components ──────────────────────────────────────────── */

function BeoHeader({ property, beoDoc }: { property: ConfservPropertyRow | null; beoDoc: BEODocumentRow | null }) {
  const addr = property
    ? [property.address_line_1, [property.city, property.postal_code].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    : '';

  return (
    <>
      <div style={S.headerTop}>
        <div style={S.statusInfo}>
          {beoDoc?.beo_status && <div>{beoDoc.beo_status}</div>}
          {beoDoc?.is_revised && <div>Revised</div>}
          {beoDoc?.is_revised && beoDoc.last_revised_date && (
            <div style={{ fontSize: 10 }}>Revised Date: {formatUSDate(beoDoc.last_revised_date)}</div>
          )}
        </div>
        <div style={S.logoArea}>
          <p style={S.hotelName}>HOTEL</p>
          <p style={S.brand}>{(property?.property_name || 'PROPERTY').replace(/^hotel\s*/i, '').toUpperCase()}</p>
        </div>
        <div style={S.beoInfo}>
          {beoDoc?.document_number != null && <div><strong>BEO #: {beoDoc.document_number}</strong></div>}
          <div>Date Printed: {formatUSDateNumeric(new Date().toISOString())}</div>
        </div>
      </div>
      <div style={S.addressCenter}>
        {[addr, property?.phone ? `Phone: ${property.phone}` : ''].filter(Boolean).join(' \u00b7 ')}
      </div>
      <div style={S.title}>Banquet Event Order</div>
    </>
  );
}

function BookingInfoTable({ booking, event, beoDoc }: { booking: BookingMirrorFullRow; event: BookingEventRow; beoDoc: BEODocumentRow | null }) {
  const addrLines = [
    booking.booking_contact_street,
    booking.booking_contact_city,
    [booking.booking_contact_state, booking.booking_contact_postal_code].filter(Boolean).join(' '),
    booking.booking_contact_country,
  ].filter(Boolean);

  return (
    <table style={S.table}>
      <tbody>
        <tr>
          <td style={S.labelCell}>Post As:</td>
          <td style={S.valueCell}>{booking.booking_name}</td>
          <td style={S.labelCell}>Event Date:</td>
          <td style={S.valueCell}>{formatUSDate(beoDoc?.event_date || event.start_date)}</td>
        </tr>
        <tr>
          <td style={S.labelCell}>Account:</td>
          <td style={S.valueCell}>{booking.account_name}</td>
          <td style={S.labelCell}>Contact:</td>
          <td style={S.valueCell}>{booking.booking_contact_name}</td>
        </tr>
        <tr>
          <td style={S.labelCell}>Address:</td>
          <td style={S.valueCell}>
            {addrLines.map((l, i) => <React.Fragment key={i}>{l}<br /></React.Fragment>)}
          </td>
          <td colSpan={2} style={S.cell}>
            <strong>Phone:</strong> {booking.booking_contact_phone || ''}<br />
            <strong>Email:</strong> {booking.booking_contact_email || ''}<br />
            <strong>On-Site Contact:</strong> {booking.onsite_contact_name || ''}<br />
            <strong>On-Site Mobile:</strong> {booking.onsite_contact_mobile || ''}
          </td>
        </tr>
        <tr>
          <td style={S.labelCell}>Master Account #:</td>
          <td style={S.valueCell}>{booking.nisc_master_acct || ''}</td>
          <td style={S.labelCell}>Booked By:</td>
          <td style={S.valueCell}>{booking.owning_user_name || ''}</td>
        </tr>
        <tr>
          <td style={S.labelCell}>Payment Method:</td>
          <td style={S.valueCell}>{booking.nisc_billing_method || ''}</td>
          <td style={S.labelCell}>Service Manager:</td>
          <td style={S.valueCell}>{booking.service_manager_name || ''}</td>
        </tr>
        <tr>
          <td style={S.labelCell}>Tax Exempt:</td>
          <td style={S.valueCell}>{booking.is_tax_exempt == null ? '' : booking.is_tax_exempt ? 'True' : 'False'}</td>
          <td style={S.labelCell}>Revenue Type:</td>
          <td style={S.valueCell}>{booking.revenue_type || ''}</td>
        </tr>
      </tbody>
    </table>
  );
}

function EventTable({ events }: { events: BookingEventRow[] }) {
  return (
    <table style={S.table}>
      <thead>
        <tr>
          <th style={S.eventTh}>Event Time</th>
          <th style={S.eventTh}>Function</th>
          <th style={S.eventTh}>Room</th>
          <th style={S.eventTh}>Setup</th>
          <th style={S.eventTh}>Gtd</th>
          <th style={S.eventTh}>Set</th>
          <th style={S.eventTh}>Rental</th>
        </tr>
      </thead>
      <tbody>
        {events.map((ev) => (
          <tr key={ev.id}>
            <td style={S.cell}>
              {ev.start_time_12_hour || ''}{ev.end_time_12_hour ? ` - ${ev.end_time_12_hour}` : ''}
            </td>
            <td style={S.cell}>{ev.event_name}</td>
            <td style={S.cell}>{ev.function_room_name || ''}</td>
            <td style={S.cell}>{ev.function_room_setup_name || ''}</td>
            <td style={S.cell}>{ev.guaranteed_attendance ?? ''}</td>
            <td style={S.cell}>{ev.event_set || ''}</td>
            <td style={S.cell}>{ev.function_room_rental != null ? fmtPrice(ev.function_room_rental) : ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SectionItemContent({ item }: { item: BookingEventItemFullRow }) {
  const showQty = item.hide_quantity_on_beo !== true;
  const showPrice = item.hide_price_on_beo !== true;

  const rawDesc = item.rich_description || item.description || '';
  const desc = stripHtml(rawDesc);

  const qtyParts: string[] = [];
  if (showQty && item.actual_quantity != null) {
    qtyParts.push(String(item.actual_quantity));
    if (item.actual_quantity_breakdown) qtyParts.push(item.actual_quantity_breakdown);
    if (item.serving_unit) qtyParts.push(item.serving_unit);
  }

  const priceLine = showPrice && item.unit_price != null
    ? `@ ${fmtPrice(item.unit_price)}${item.sold_by_unit ? ` ${item.sold_by_unit}` : ''}`
    : '';

  return (
    <div style={{ marginBottom: 8 }}>
      <div>
        {qtyParts.length > 0 && <span>{qtyParts.join(' ')} </span>}
        <strong>{item.item_name}</strong>
      </div>
      {desc && desc !== item.item_name && (
        <div style={{ fontStyle: 'italic', fontSize: 10 }}>{desc}</div>
      )}
      {priceLine && <div>{priceLine}</div>}
    </div>
  );
}

type SectionItemsWithEvent = {
  event: BookingEventRow;
  items: BookingEventItemFullRow[];
};

function SectionEventContext({ event }: { event: BookingEventRow }) {
  const parts = [
    event.event_classification_name || event.event_name,
    event.function_room_name,
  ].filter(Boolean);
  const time = [event.start_time_12_hour, event.end_time_12_hour].filter(Boolean).join(' - ');
  return (
    <div style={{ marginBottom: 4 }}>
      <strong>{parts.join(' | ')}</strong>
      {time && <><br />{time}</>}
    </div>
  );
}

function BeoSectionCol({ name, groups }: { name: string; groups: SectionItemsWithEvent[] }) {
  return (
    <>
      <div style={S.sectionHeader}>{name}</div>
      <div style={S.sectionContent}>
        {groups.length > 0 ? (
          groups.map((g) => (
            <div key={g.event.id} style={{ marginBottom: 8 }}>
              <SectionEventContext event={g.event} />
              {g.items.length > 0 ? (
                g.items.map((it) => <SectionItemContent key={it.id} item={it} />)
              ) : (
                <div style={{ color: '#999', fontStyle: 'italic', fontSize: 10 }}>Existing Set</div>
              )}
            </div>
          ))
        ) : (
          <div style={{ color: '#999', fontStyle: 'italic' }}>&nbsp;</div>
        )}
      </div>
    </>
  );
}

function FullWidthSection({ name, groups }: { name: string; groups: SectionItemsWithEvent[] }) {
  return (
    <>
      <div style={{ ...S.sectionHeader, border: '1px solid #000', borderTop: 'none' }}>{name}</div>
      <div style={{ border: '1px solid #000', borderTop: 'none', padding: 10, minHeight: 40 }}>
        {groups.length > 0 ? (
          groups.map((g) => (
            <div key={g.event.id} style={{ marginBottom: 8 }}>
              <SectionEventContext event={g.event} />
              {g.items.length > 0 ? (
                g.items.map((it) => <SectionItemContent key={it.id} item={it} />)
              ) : (
                <div style={{ color: '#999', fontStyle: 'italic', fontSize: 10 }}>Existing Set</div>
              )}
            </div>
          ))
        ) : (
          <div style={{ color: '#999', fontStyle: 'italic' }}>&nbsp;</div>
        )}
      </div>
    </>
  );
}

function SignatureRow() {
  return (
    <div style={S.sigRow}>
      <div style={S.sigBlock}>
        <span>Client&rsquo;s Signature</span>
        <div style={S.sigLine} />
        <span>Date</span>
      </div>
      <div style={S.sigBlock}>
        <span>Hotel Representative</span>
        <div style={S.sigLine} />
        <span>Date</span>
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────── */

type Props = {
  booking: BookingMirrorFullRow;
  activeEvent: BookingEventRow;
  beoGroupEvents?: BookingEventRow[];
  bookingId: number;
  /** DOM id for PDF export (use unique ids when multiple BEOs on one page). */
  documentElementId?: string;
};

const BeoDocumentView: React.FC<Props> = ({
  booking,
  activeEvent,
  beoGroupEvents,
  bookingId,
  documentElementId = 'beo-document',
}) => {
  const propertyId = booking.mirror_property_id;
  const events = beoGroupEvents && beoGroupEvents.length > 0 ? beoGroupEvents : [activeEvent];

  const { data: property = null } = useGetConfservPropertyQuery(propertyId, { skip: !propertyId });
  const { data: beoDocsList = [] } = useListBeoDocumentsForBookingQuery(bookingId, { skip: !bookingId });
  const { data: propertySections = [] } = useListDocumentSectionsForPropertyQuery(propertyId, { skip: !propertyId });

  /* Collect items from all events via hidden fetcher components */
  const [itemsMap, setItemsMap] = useState<Record<number, BookingEventItemFullRow[]>>({});

  const handleItemsData = useCallback((eventId: number, data: BookingEventItemFullRow[]) => {
    setItemsMap((prev) => {
      if (prev[eventId] === data) return prev;
      return { ...prev, [eventId]: data };
    });
  }, []);

  const allItems = useMemo(
    () => events.flatMap((ev) => itemsMap[ev.id] || []),
    [events, itemsMap],
  );

  const allFetched = events.every((ev) => ev.id in itemsMap);

  const beoDoc = useMemo<BEODocumentRow | null>(() => {
    if (!activeEvent.beo_document_salesforce_id) {
      const byDate = beoDocsList.filter((d) => d.event_date === activeEvent.start_date);
      return byDate[0] ?? beoDocsList[0] ?? null;
    }
    return (
      beoDocsList.find((d) => d.salesforce_id === activeEvent.beo_document_salesforce_id) ??
      beoDocsList[0] ??
      null
    );
  }, [beoDocsList, activeEvent.beo_document_salesforce_id, activeEvent.start_date]);

  const allSections = useMemo(
    () => matchItemsToSections(propertySections, allItems),
    [propertySections, allItems],
  );

  /* Group items per section PER EVENT so each section shows context lines per event */
  const sectionGroups = useMemo(() => {
    const result: { name: string; groups: SectionItemsWithEvent[] }[] = [];
    for (const sec of allSections) {
      const groups: SectionItemsWithEvent[] = [];
      for (const ev of events) {
        const evItems = sec.items.filter((it) => it.mirror_event_id === ev.id);
        if (evItems.length > 0 || events.length > 1) {
          groups.push({ event: ev, items: evItems });
        }
      }
      if (groups.length === 0 && events.length === 1) {
        groups.push({ event: events[0], items: [] });
      }
      result.push({ name: sec.name, groups });
    }
    return result;
  }, [allSections, events]);

  const layout = useMemo(() => {
    const left: typeof sectionGroups = [];
    const right: typeof sectionGroups = [];
    const full: typeof sectionGroups = [];

    for (const sec of sectionGroups) {
      const side = getSectionSide(sec.name);
      if (side === 'left') left.push(sec);
      else if (side === 'right') right.push(sec);
      else full.push(sec);
    }

    const pairs: { left: typeof left[0] | null; right: typeof right[0] | null }[] = [];
    const maxPairs = Math.max(left.length, right.length);
    for (let i = 0; i < maxPairs; i++) {
      pairs.push({ left: left[i] ?? null, right: right[i] ?? null });
    }

    return { pairs, full };
  }, [sectionGroups]);

  /* Fetchers must always render so hooks fire — they produce no visible output */
  const fetchers = events.map((ev) => (
    <EventItemsFetcher key={ev.id} eventId={ev.id} onData={handleItemsData} />
  ));

  if (!allFetched) {
    return (
      <>
        {fetchers}
        <div style={{ padding: 40, textAlign: 'center', fontFamily: 'Arial, sans-serif', fontSize: 12, color: '#999' }}>
          Loading BEO{'\u2026'}
        </div>
      </>
    );
  }

  return (
    <div id={documentElementId} style={S.page}>
      {fetchers}
      <BeoHeader property={property} beoDoc={beoDoc} />
      <BookingInfoTable booking={booking} event={activeEvent} beoDoc={beoDoc} />
      <EventTable events={events} />

      {/* Paired section rows (left | right) */}
      {layout.pairs.map((pair, i) => (
        <div key={i} style={{ ...S.sectionContainer, marginBottom: 0, borderTop: i > 0 ? 'none' : undefined }}>
          <div style={{ ...S.sectionCol, borderRight: '1px solid #000' }}>
            {pair.left ? (
              <BeoSectionCol name={pair.left.name} groups={pair.left.groups} />
            ) : (
              <>
                <div style={S.sectionHeader}>&nbsp;</div>
                <div style={S.sectionContent}>&nbsp;</div>
              </>
            )}
          </div>
          <div style={S.sectionCol}>
            {pair.right ? (
              <BeoSectionCol name={pair.right.name} groups={pair.right.groups} />
            ) : (
              <>
                <div style={S.sectionHeader}>&nbsp;</div>
                <div style={S.sectionContent}>&nbsp;</div>
              </>
            )}
          </div>
        </div>
      ))}

      {/* Full-width sections */}
      {layout.full.map((sec) => (
        <FullWidthSection key={sec.name} name={sec.name} groups={sec.groups} />
      ))}

      {/* BEO document comments */}
      {beoDoc && [beoDoc.comments_setup, beoDoc.comments_food, beoDoc.comments_beverage, beoDoc.comments_audio_visual].some(Boolean) && (
        <div style={{ border: '1px solid #000', borderTop: 'none', padding: 10, fontSize: 10 }}>
          {beoDoc.comments_setup && <p style={{ margin: '2px 0' }}><strong>Setup:</strong> {beoDoc.comments_setup}</p>}
          {beoDoc.comments_food && <p style={{ margin: '2px 0' }}><strong>Food:</strong> {beoDoc.comments_food}</p>}
          {beoDoc.comments_beverage && <p style={{ margin: '2px 0' }}><strong>Beverage:</strong> {beoDoc.comments_beverage}</p>}
          {beoDoc.comments_audio_visual && <p style={{ margin: '2px 0' }}><strong>Audio Visual:</strong> {beoDoc.comments_audio_visual}</p>}
        </div>
      )}

      <SignatureRow />
    </div>
  );
};

export default BeoDocumentView;
