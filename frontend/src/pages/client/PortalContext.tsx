import React, { createContext, useContext, useMemo } from 'react';
import type {
  BookingMirrorFullRow,
  BookingEventRow,
  BookingEventItemFullRow,
  ConfservPropertyRow,
  DocumentSectionRow,
  PortalJobContext,
} from '@/types/bookingMirror';

export interface PortalData {
  booking: BookingMirrorFullRow;
  events: BookingEventRow[];
  items: BookingEventItemFullRow[];
  property: ConfservPropertyRow | null;
  documentSections: DocumentSectionRow[];
  sessionToken: string;
  jobId: number | null;
  jobStatus: string | null;
  assignedStaffEmail: string | null;
  assignedStaffName: string | null;
  /** Items keyed by mirror_event_id */
  itemsByEvent: Map<number, BookingEventItemFullRow[]>;
  /** Unique event dates sorted ascending */
  eventDays: string[];
  /** First name from booking contact */
  clientFirstName: string;
  /** Property display name */
  hotelName: string;
  /** Property city or empty */
  hotelCity: string;
  /** Coordinator display name */
  coordinatorName: string;
}

const PortalCtx = createContext<PortalData | null>(null);

export function usePortal(): PortalData {
  const ctx = useContext(PortalCtx);
  if (!ctx) throw new Error('usePortal must be used inside <PortalProvider>');
  return ctx;
}

export function usePortalOptional(): PortalData | null {
  return useContext(PortalCtx);
}

interface Props {
  booking: BookingMirrorFullRow;
  events: BookingEventRow[];
  items: BookingEventItemFullRow[];
  property: ConfservPropertyRow | null;
  documentSections: DocumentSectionRow[];
  sessionToken: string;
  job?: PortalJobContext | null;
  children: React.ReactNode;
}

export const PortalProvider: React.FC<Props> = ({
  booking,
  events,
  items,
  property,
  documentSections,
  sessionToken,
  job,
  children,
}) => {
  const value = useMemo<PortalData>(() => {
    const itemsByEvent = new Map<number, BookingEventItemFullRow[]>();
    for (const it of items) {
      if (!itemsByEvent.has(it.mirror_event_id)) itemsByEvent.set(it.mirror_event_id, []);
      itemsByEvent.get(it.mirror_event_id)!.push(it);
    }

    const daySet = new Set<string>();
    for (const ev of events) {
      if (ev.start_date) daySet.add(ev.start_date.slice(0, 10));
    }
    const eventDays = [...daySet].sort();

    const contactParts = (booking.booking_contact_name || '').trim().split(/\s+/);
    const clientFirstName = contactParts[0] || 'Guest';

    const hotelName = property?.property_name || booking.property_name || 'Hotel';
    const hotelCity = property?.city || '';

    const coordinatorName =
      booking.service_manager_name || booking.owning_user_name || 'Your Coordinator';

    return {
      booking,
      events,
      items,
      property,
      documentSections,
      sessionToken,
      jobId: job?.id ?? null,
      jobStatus: job?.status ?? null,
      assignedStaffEmail: job?.assigned_email ?? null,
      assignedStaffName: job?.assigned_display_name ?? null,
      itemsByEvent,
      eventDays,
      clientFirstName,
      hotelName,
      hotelCity,
      coordinatorName,
    };
  }, [booking, events, items, property, documentSections, sessionToken, job]);

  return <PortalCtx.Provider value={value}>{children}</PortalCtx.Provider>;
};
