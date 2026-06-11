import { toast } from 'react-toastify';
import { bookingEventsApi } from '@/services/bookingEventsApi';
import type { AppDispatch } from '@/store';

export type NotifyPayload = {
  title: string;
  message?: string;
  severity?: 'info' | 'warning' | 'error';
  notification_type?: string;
  property_id?: number;
  mirror_booking_id?: number;
};

/** Push an inbox row (bell badge) — never use window.alert for ops errors. */
export function pushNotification(dispatch: AppDispatch, payload: NotifyPayload): void {
  void dispatch(
    bookingEventsApi.endpoints.createNotification.initiate({
      title: payload.title,
      message: payload.message,
      severity: payload.severity ?? 'warning',
      notification_type: payload.notification_type ?? 'general',
      property_id: payload.property_id,
      mirror_booking_id: payload.mirror_booking_id,
    }),
  );
}

function sanitizeErrorText(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'Request failed';
  if (/<!doctype html|<html[\s>]/i.test(trimmed)) {
    const match =
      trimmed.match(/<h1[^>]*>([^<]+)<\/h1>/i) ??
      trimmed.match(/<title[^>]*>([^<]+)<\/title>/i);
    return match?.[1]?.trim() || 'Server error — please try again.';
  }
  return trimmed.length > 240 ? `${trimmed.slice(0, 240)}…` : trimmed;
}

export function apiErrorMessage(e: unknown, fallback = 'Request failed'): string {
  if (e && typeof e === 'object' && 'data' in e) {
    const d = (e as { data: unknown }).data;
    if (typeof d === 'string') return sanitizeErrorText(d);
    if (d && typeof d === 'object' && 'detail' in d) return sanitizeErrorText(String((d as { detail: unknown }).detail));
    return sanitizeErrorText(JSON.stringify(d));
  }
  if (e instanceof Error) return sanitizeErrorText(e.message);
  return fallback;
}

/** Alias for apiErrorMessage — used in settings/user management UI. */
export const errorMessage = apiErrorMessage;

export function notifyError(message: string): void {
  toast.error(message);
}

export function notifySuccess(message: string): void {
  toast.success(message);
}

export function notifyInfo(message: string): void {
  toast.info(message);
}
