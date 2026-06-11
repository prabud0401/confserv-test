const STORAGE_KEY = 'confserv_deferred_booking_ids_v1';

function readIds(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((n) => typeof n === 'number' && Number.isFinite(n)));
  } catch {
    return new Set();
  }
}

function writeIds(ids: Set<number>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

export function getDeferredBookingIds(): Set<number> {
  return readIds();
}

export function isBookingDeferred(mirrorBookingId: number): boolean {
  return readIds().has(mirrorBookingId);
}

export function deferBooking(mirrorBookingId: number): void {
  const ids = readIds();
  ids.add(mirrorBookingId);
  writeIds(ids);
  window.dispatchEvent(new CustomEvent('confserv-deferred-changed'));
}

export function undeferBooking(mirrorBookingId: number): void {
  const ids = readIds();
  ids.delete(mirrorBookingId);
  writeIds(ids);
}
