/**
 * US date/time formatting utilities.
 *
 * All dates in the UI must use US English (en-US) locale:
 *   Full:  "May 28, 2026"
 *   Short: "May 28"
 *   ISO→display: "2026-05-28" → "05/28/2026"
 *   Range: "May 28–30, 2026" or "May 28 – Jun 2, 2026"
 *   Time:  "8:00 PM" (12-hour, no leading zero)
 */

const LOCALE = 'en-US';

export function formatUSDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(LOCALE, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatUSDateShort(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(LOCALE, { month: 'short', day: 'numeric' });
}

export function formatUSDateNumeric(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(LOCALE, { month: '2-digit', day: '2-digit', year: 'numeric' });
}

export function formatUSDateRange(
  arrival: string | null | undefined,
  departure: string | null | undefined,
): string {
  if (!arrival) return '';
  const a = new Date(arrival);
  if (isNaN(a.getTime())) return arrival || '';
  const d = departure ? new Date(departure) : null;
  const mA = a.toLocaleDateString(LOCALE, { month: 'short' });
  const dayA = a.getDate();
  if (!d || isNaN(d.getTime())) return `${mA} ${dayA}, ${a.getFullYear()}`;
  if (a.getMonth() === d.getMonth() && a.getFullYear() === d.getFullYear())
    return `${mA} ${dayA}\u2013${d.getDate()}, ${a.getFullYear()}`;
  const mD = d.toLocaleDateString(LOCALE, { month: 'short' });
  return `${mA} ${dayA} \u2013 ${mD} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatUSDayLabel(
  dateStr: string,
  arrivalDate: string | null | undefined,
): string {
  const d = new Date(dateStr);
  const month = d.toLocaleDateString(LOCALE, { month: 'short' });
  const day = d.getDate();
  let dayNum = '';
  if (arrivalDate) {
    const arrivalMs = new Date(arrivalDate).getTime();
    const diff = Math.round((d.getTime() - arrivalMs) / 86_400_000) + 1;
    if (diff > 0) dayNum = ` (Day ${diff})`;
  }
  return `${month} ${day}${dayNum}`;
}

export function formatUSDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString(LOCALE, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

export function daysUntilDate(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - now.getTime()) / 86_400_000);
}

export function formatSignedDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString(LOCALE, { month: 'short', day: 'numeric' });
}

/** Local calendar date as YYYY-MM-DD (for API date fields, not display). */
export function ymdLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}
