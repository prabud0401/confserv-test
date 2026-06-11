export type PortalRole = {
  id: number;
  name: string;
  description?: string | null;
  landing_permission_key?: string | null;
  url_prefix?: string;
  is_system?: boolean;
};

export type PortalRoleCreate = {
  name: string;
  description?: string | null;
  landing_permission_key?: string | null;
  url_prefix: string;
};

export type PortalRoleUpdate = {
  name?: string;
  description?: string | null;
  landing_permission_key?: string | null;
  url_prefix?: string;
};

export type PortalPropertyBrief = {
  id: number;
  name: string;
};

export type PortalAccessUser = {
  id: number;
  email: string;
  portal_role_id: number;
  role_name?: string | null;
  portfolio_wide: boolean;
  is_active: boolean;
  receive_emails: boolean;
};

export type PortalAccessDetail = PortalAccessUser & {
  property_ids: number[];
  property_names: string[];
};

export type PortalPermission = {
  permission_id: number;
  key: string;
  label: string;
  description?: string | null;
  category?: string | null;
  sort_order: number;
};

export type PortalAccessUserCreate = {
  email: string;
  portal_role_id: number;
  portfolio_wide?: boolean;
  receive_emails?: boolean;
  send_welcome?: boolean;
};

export type PortalAccessUserUpdate = {
  portal_role_id?: number;
  portfolio_wide?: boolean;
  is_active?: boolean;
  receive_emails?: boolean;
};
