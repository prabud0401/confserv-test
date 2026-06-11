export type ConfservNotification = {
  notification_id: number;
  property_id: number | null;
  mirror_booking_id: number | null;
  external_user_id: number | null;
  notification_type: string;
  severity: 'info' | 'warning' | 'error' | string;
  title: string;
  message: string | null;
  status: 'open' | 'resolved' | 'dismissed' | string;
  resolved_at: string | null;
  resolved_by_email: string | null;
  created_at: string | null;
  updated_at: string | null;
};
