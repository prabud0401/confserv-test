import React, { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { formatUSDate, formatUSDateNumeric } from '@/lib/dateFormat';
import { matchItemsToSections } from '@/components/shared/EventFieldSections';
import type {
  BookingMirrorFullRow,
  BookingEventRow,
  BookingEventItemFullRow,
  ConfservPropertyRow,
  DocumentSectionRow,
} from '@/types/bookingMirror';

/* ── helpers ─────────────────────────────────────────────────── */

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
    padding: '8px 10px',
    boxSizing: 'border-box' as const,
    lineHeight: 1.4,
    transformOrigin: 'top left',
  },
  headerTop: { display: 'flex', justifyContent: 'space-between', marginBottom: 2 },
  statusInfo: { color: '#d00', fontWeight: 700 as const, width: '30%', fontSize: 11 },
  logoArea: { textAlign: 'center' as const, width: '40%' },
  hotelName: { fontSize: 10, letterSpacing: 2, margin: 0 },
  brand: { fontSize: 22, fontFamily: 'serif', marginTop: -3, marginBottom: 0 },
  beoInfo: { textAlign: 'right' as const, width: '30%', fontSize: 10 },
  addressCenter: { textAlign: 'center' as const, fontSize: 9, margin: '4px 0' },
  title: { textAlign: 'center' as const, fontSize: 13, fontWeight: 700 as const, margin: '3px 0', borderBottom: '1px solid #000', paddingBottom: 4 },
  table: { width: '100%', borderCollapse: 'collapse' as const, marginBottom: 6 },
  cell: { border: '1px solid #000', padding: 4, verticalAlign: 'top' as const, fontSize: 11 },
  labelCell: { border: '1px solid #000', padding: 4, verticalAlign: 'top' as const, fontSize: 11, backgroundColor: '#f2f2f2', fontWeight: 700 as const, width: '15%', whiteSpace: 'nowrap' as const },
  valueCell: { border: '1px solid #000', padding: 4, verticalAlign: 'top' as const, fontSize: 11, width: '35%' },
  eventTh: { border: '1px solid #000', padding: 4, backgroundColor: '#f2f2f2', textAlign: 'left' as const, fontSize: 10, fontWeight: 700 as const },
  sectionContainer: { display: 'flex', border: '1px solid #000' },
  sectionCol: { flex: 1, padding: 0, minWidth: 0 },
  sectionHeader: { backgroundColor: '#f2f2f2', textAlign: 'center' as const, fontWeight: 700 as const, fontSize: 12, padding: 4, borderBottom: '1px solid #000' },
  sectionContent: { padding: 5, lineHeight: 1.4, fontSize: 11 },
  sigRow: { display: 'flex', justifyContent: 'space-between', marginTop: 20, borderTop: '1px solid #000', paddingTop: 5, fontSize: 10 },
  sigBlock: { width: '45%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' },
  sigLine: { borderBottom: '1px solid #000', flexGrow: 1, margin: '0 10px', height: 20 },
};

/* ── Sub-components ──────────────────────────────────────────── */

function BeoHeader({ property }: { property: ConfservPropertyRow | null }) {
  const addr = property
    ? [property.address_line_1, [property.city, property.postal_code].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    : '';
  return (
    <>
      <div style={S.headerTop}>
        <div style={S.statusInfo} />
        <div style={S.logoArea}>
          <p style={S.hotelName}>HOTEL</p>
          <p style={S.brand}>{(property?.property_name || 'PROPERTY').replace(/^hotel\s*/i, '').toUpperCase()}</p>
        </div>
        <div style={S.beoInfo}>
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

function BookingInfoTable({ booking, event }: { booking: BookingMirrorFullRow; event: BookingEventRow }) {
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
          <td style={S.valueCell}>{formatUSDate(event.start_date)}</td>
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
            <strong>Email:</strong> {booking.booking_contact_email || ''}
          </td>
        </tr>
        <tr>
          <td style={S.labelCell}>Payment Method:</td>
          <td style={S.valueCell}>{booking.nisc_billing_method || ''}</td>
          <td style={S.labelCell}>Service Manager:</td>
          <td style={S.valueCell}>{booking.service_manager_name || ''}</td>
        </tr>
      </tbody>
    </table>
  );
}

function EventTable({ event }: { event: BookingEventRow }) {
  return (
    <table style={S.table}>
      <thead>
        <tr>
          <th style={S.eventTh}>Event Time</th>
          <th style={S.eventTh}>Function</th>
          <th style={S.eventTh}>Room</th>
          <th style={S.eventTh}>Setup</th>
          <th style={S.eventTh}>Gtd</th>
          <th style={S.eventTh}>Rental</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style={S.cell}>{event.start_time_12_hour || ''}{event.end_time_12_hour ? ` - ${event.end_time_12_hour}` : ''}</td>
          <td style={S.cell}>{event.event_name}</td>
          <td style={S.cell}>{event.function_room_name || ''}</td>
          <td style={S.cell}>{event.function_room_setup_name || ''}</td>
          <td style={S.cell}>{event.guaranteed_attendance ?? ''}</td>
          <td style={S.cell}>{event.function_room_rental != null ? fmtPrice(event.function_room_rental) : ''}</td>
        </tr>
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
      {desc && desc !== item.item_name && <div style={{ fontStyle: 'italic', fontSize: 10 }}>{desc}</div>}
      {priceLine && <div>{priceLine}</div>}
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────── */

type Props = {
  booking: BookingMirrorFullRow;
  property: ConfservPropertyRow | null;
  activeEvent: BookingEventRow;
  items: BookingEventItemFullRow[];
  documentSections: DocumentSectionRow[];
};

const PortalBeoPreview: React.FC<Props> = ({ booking, property, activeEvent, items, documentSections }) => {
  const [zoom, setZoom] = useState(0.42);

  const allSections = useMemo(
    () => matchItemsToSections(documentSections, items),
    [documentSections, items],
  );

  const layout = useMemo(() => {
    const left: { name: string; items: BookingEventItemFullRow[] }[] = [];
    const right: { name: string; items: BookingEventItemFullRow[] }[] = [];
    const full: { name: string; items: BookingEventItemFullRow[] }[] = [];

    for (const sec of allSections) {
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
  }, [allSections]);

  const zoomIn = () => setZoom((z) => Math.min(z + 0.15, 2));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.3));
  const zoomReset = () => setZoom(0.42);

  return (
    <div style={{ position: 'relative', height: '100%', overflow: 'auto' }}>
      {/* Zoom controls — floating top-left */}
      <div style={{ position: 'sticky', top: 6, left: 6, zIndex: 10, display: 'inline-flex', alignItems: 'center', gap: 2, background: 'rgba(255,255,255,.92)', border: '1px solid var(--admin-border)', borderRadius: 6, padding: '2px 4px', boxShadow: '0 1px 4px rgba(0,0,0,.1)', backdropFilter: 'blur(4px)' }}>
        <button onClick={zoomOut} style={{ background: 'none', border: 'none', padding: '3px 5px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Zoom out"><ZoomOut size={13} color="var(--admin-muted)" /></button>
        <span style={{ fontSize: 10, color: 'var(--admin-muted)', minWidth: 30, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
        <button onClick={zoomIn} style={{ background: 'none', border: 'none', padding: '3px 5px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Zoom in"><ZoomIn size={13} color="var(--admin-muted)" /></button>
        <button onClick={zoomReset} style={{ background: 'none', border: 'none', padding: '3px 5px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Reset zoom"><RotateCcw size={12} color="var(--admin-muted)" /></button>
      </div>

      <div style={{ ...S.page, transform: `scale(${zoom})`, width: `${100 / zoom}%`, position: 'relative', marginTop: -28 }}>
          {/* DRAFT watermark */}
          <div style={{ position: 'absolute', top: '45%', left: '50%', transform: 'translate(-50%,-50%) rotate(-30deg)', fontSize: 72, fontWeight: 700, color: 'rgba(0,0,0,.04)', letterSpacing: '.15em', pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 0 }}>DRAFT</div>

          <BeoHeader property={property} />
          <BookingInfoTable booking={booking} event={activeEvent} />
          <EventTable event={activeEvent} />

          {/* Paired section rows (left | right) */}
          {layout.pairs.map((pair, i) => (
            <div key={i} style={{ ...S.sectionContainer, marginBottom: 0, borderTop: i > 0 ? 'none' : undefined }}>
              <div style={{ ...S.sectionCol, borderRight: '1px solid #000' }}>
                <div style={S.sectionHeader}>{pair.left?.name ?? '\u00a0'}</div>
                <div style={S.sectionContent}>
                  {pair.left && pair.left.items.length > 0
                    ? pair.left.items.map((it) => <SectionItemContent key={it.id} item={it} />)
                    : <div style={{ color: '#999', fontStyle: 'italic' }}>{'\u00a0'}</div>}
                </div>
              </div>
              <div style={S.sectionCol}>
                <div style={S.sectionHeader}>{pair.right?.name ?? '\u00a0'}</div>
                <div style={S.sectionContent}>
                  {pair.right && pair.right.items.length > 0
                    ? pair.right.items.map((it) => <SectionItemContent key={it.id} item={it} />)
                    : <div style={{ color: '#999', fontStyle: 'italic' }}>{'\u00a0'}</div>}
                </div>
              </div>
            </div>
          ))}

          {/* Full-width sections */}
          {layout.full.map((sec) => (
            <React.Fragment key={sec.name}>
              <div style={{ ...S.sectionHeader, border: '1px solid #000', borderTop: 'none' }}>{sec.name}</div>
              <div style={{ border: '1px solid #000', borderTop: 'none', padding: 10, minHeight: 40 }}>
                {sec.items.length > 0
                  ? sec.items.map((it) => <SectionItemContent key={it.id} item={it} />)
                  : <div style={{ color: '#999', fontStyle: 'italic' }}>{'\u00a0'}</div>}
              </div>
            </React.Fragment>
          ))}

          {/* Signature row */}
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
        </div>
      </div>
  );
};

export default PortalBeoPreview;
