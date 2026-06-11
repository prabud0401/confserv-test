export type NotificationTypeChannel = 'in_app' | 'email' | 'both';

export type NotificationTypeConfig = {
  notification_type_id: number;
  type_key: string;
  label: string;
  description: string | null;
  title_template: string;
  message_template: string | null;
  default_severity: 'info' | 'warning' | 'error' | string;
  is_enabled: boolean;
  sort_order: number;
  channel: NotificationTypeChannel;
  subject_template: string | null;
  body_html_template: string | null;
  body_text_template: string | null;
  reply_to: string | null;
  requires_session_link: boolean;
  requires_otp: boolean;
  created_at: string | null;
  updated_at: string | null;
};
