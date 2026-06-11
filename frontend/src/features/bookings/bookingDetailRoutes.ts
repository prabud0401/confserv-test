/** Route prefixes for mirror booking detail (events + BEO) views. */
export type BookingDetailRoutes = {
  listPath: string;
  bookingBasePath: string;
  showBeoDocuments?: boolean;
};

export function makeBookingRoutes(basePath: string, variant: 'cs' | 'manage'): BookingDetailRoutes {
  if (variant === 'cs') {
    return {
      listPath: `${basePath}/bookings`,
      bookingBasePath: `${basePath}/bookings/events`,
      showBeoDocuments: false,
    };
  }
  return {
    listPath: `${basePath}/bookings`,
    bookingBasePath: `${basePath}/bookings`,
  };
}

export function bookingDetailPath(routes: BookingDetailRoutes, bookingId: number): string {
  return `${routes.bookingBasePath}/${bookingId}`;
}

/** Builds booking detail path using a base path (prefix). */
export function staffBookingDetailPath(basePath: string, bookingId: number): string {
  return `${basePath}/bookings/${bookingId}`;
}

export function eventDetailPath(
  routes: BookingDetailRoutes,
  bookingId: number,
  eventId: number,
): string {
  return `${routes.bookingBasePath}/${bookingId}/events/${eventId}`;
}
