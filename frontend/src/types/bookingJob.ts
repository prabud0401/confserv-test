export type BookingJobStatus =
  | 'PENDING'
  | 'INITIATED'
  | 'REVISED'
  | 'CONFIRMED'
  | 'ENGAGED'
  | 'URGENT'
  | 'FAILED';

export type BookingJobRow = {
  id: number;
  mirror_booking_id: number;
  status: BookingJobStatus;
  session_link: string | null;
  assigned_external_user_id?: number | null;
  assigned_display_name?: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type BookingJobEnriched = BookingJobRow & {
  booking_name: string | null;
  account_name: string | null;
  property_name: string | null;
  arrival_date: string | null;
  departure_date: string | null;
  custom_booking_status_name: string | null;
  event_count: number;
  booking_created_at: string | null;
};
