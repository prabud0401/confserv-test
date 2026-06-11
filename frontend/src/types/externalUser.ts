export type UserKind = 'staff_owner' | 'client_contact';

export type ExternalUser = {
  external_user_id: number;
  email: string | null;
  display_name: string | null;
  first_name: string | null;
  last_name: string | null;
  salesforce_user_id: string | null;
  approval_status: 'pending' | 'approved' | 'rejected' | string;
  portal_user_access_id: number | null;
  source: string;
  user_kind: UserKind;
  last_seen_at: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type AssignableUser = {
  external_user_id: number;
  email: string | null;
  display_name: string;
  approval_status: string;
};

export type ExternalUserApprovePayload = {
  portal_role_id: number;
  portfolio_wide: boolean;
  property_ids: number[];
  receive_emails?: boolean;
  send_welcome?: boolean;
};
