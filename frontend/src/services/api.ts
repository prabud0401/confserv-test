import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  PortalAccessDetail,
  PortalAccessUser,
  PortalAccessUserCreate,
  PortalAccessUserUpdate,
  PortalPermission,
  PortalPropertyBrief,
  PortalRole,
  PortalRoleCreate,
  PortalRoleUpdate,
  ExternalUser,
  AssignableUser,
  ExternalUserApprovePayload,
  NotificationTypeConfig,
} from '@/types';
import { getApiRequestBase } from '@/lib/constants';
import { getAuthToken } from '@/lib/auth';
import type { LoggedInUser } from '@/store/userSlice';

export const portalApi = createApi({
  reducerPath: 'portalApi',
  baseQuery: fetchBaseQuery({
    baseUrl: getApiRequestBase(),
    prepareHeaders: (headers) => {
      const token = getAuthToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['PortalAccess', 'PortalRole', 'PortalPermission', 'PortalProperty', 'ExternalUser', 'NotificationType', 'Profile'],
  endpoints: (builder) => ({
    patchMyProfile: builder.mutation<
      LoggedInUser,
      { first_name?: string | null; last_name?: string | null; receive_emails?: boolean }
    >({
      query: (body) => ({ url: '/user/me', method: 'PATCH', body }),
      invalidatesTags: ['Profile', 'PortalAccess'],
    }),
    getPortalRoles: builder.query<PortalRole[], void>({
      query: () => '/user/portal-roles',
      providesTags: ['PortalRole'],
    }),
    createPortalRole: builder.mutation<PortalRole, PortalRoleCreate>({
      query: (body) => ({ url: '/user/portal-roles', method: 'POST', body }),
      invalidatesTags: ['PortalRole'],
    }),
    updatePortalRole: builder.mutation<PortalRole, { id: number; data: PortalRoleUpdate }>({
      query: ({ id, data }) => ({ url: `/user/portal-roles/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_r, _e, { id }) => ['PortalRole', { type: 'PortalRole', id }],
    }),
    deletePortalRole: builder.mutation<{ ok: boolean }, number>({
      query: (id) => ({ url: `/user/portal-roles/${id}`, method: 'DELETE' }),
      invalidatesTags: ['PortalRole', 'PortalAccess'],
    }),
    getPortalAccessUsers: builder.query<PortalAccessUser[], void>({
      query: () => '/user/portal-access',
      providesTags: ['PortalAccess'],
    }),
    getPortalAccessDetail: builder.query<PortalAccessDetail, number>({
      query: (id) => `/user/portal-access/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'PortalAccess', id }],
    }),
    getPortalPropertiesCatalogue: builder.query<PortalPropertyBrief[], void>({
      query: () => '/user/portal-properties',
      providesTags: ['PortalProperty'],
    }),
    getPortalPermissions: builder.query<PortalPermission[], void>({
      query: () => '/user/portal-permissions',
      providesTags: ['PortalPermission'],
      keepUnusedDataFor: 30,
    }),
    getRolePermissionIds: builder.query<number[], number>({
      query: (roleId) => `/user/portal-roles/${roleId}/permissions`,
      providesTags: (_r, _e, roleId) => [{ type: 'PortalRole', id: roleId }],
    }),
    createPortalAccessUser: builder.mutation<PortalAccessUser, PortalAccessUserCreate>({
      query: (body) => ({ url: '/user/portal-access', method: 'POST', body }),
      invalidatesTags: ['PortalAccess'],
    }),
    updatePortalAccessUser: builder.mutation<
      PortalAccessUser,
      { id: number; data: PortalAccessUserUpdate }
    >({
      query: ({ id, data }) => ({ url: `/user/portal-access/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_r, _e, { id }) => ['PortalAccess', { type: 'PortalAccess', id }],
    }),
    setPortalAccessProperties: builder.mutation<
      PortalAccessDetail,
      { id: number; property_ids: number[] }
    >({
      query: ({ id, property_ids }) => ({
        url: `/user/portal-access/${id}/properties`,
        method: 'PUT',
        body: { property_ids },
      }),
      invalidatesTags: (_r, _e, { id }) => ['PortalAccess', { type: 'PortalAccess', id }],
    }),
    setRolePermissions: builder.mutation<
      number[],
      { roleId: number; permission_ids: number[] }
    >({
      query: ({ roleId, permission_ids }) => ({
        url: `/user/portal-roles/${roleId}/permissions`,
        method: 'PUT',
        body: { permission_ids },
      }),
      invalidatesTags: (_r, _e, { roleId }) => [
        'PortalRole',
        { type: 'PortalRole', id: roleId },
        'PortalAccess',
      ],
    }),
    deletePortalAccessUser: builder.mutation<{ ok: boolean }, number>({
      query: (id) => ({ url: `/user/portal-access/${id}`, method: 'DELETE' }),
      invalidatesTags: ['PortalAccess'],
    }),
    getExternalUsers: builder.query<
      ExternalUser[],
      { status?: string; propertyId?: number; userKind?: string } | void
    >({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg && typeof arg === 'object') {
          if (arg.status) params.set('status', arg.status);
          if (arg.propertyId != null) params.set('property_id', String(arg.propertyId));
          if (arg.userKind) params.set('user_kind', arg.userKind);
        }
        const q = params.toString();
        return `/user/external-users${q ? `?${q}` : ''}`;
      },
      providesTags: ['ExternalUser'],
    }),
    getExternalUser: builder.query<
      ExternalUser,
      { id: number; propertyId?: number }
    >({
      query: ({ id, propertyId }) => {
        const params = new URLSearchParams();
        if (propertyId != null) params.set('property_id', String(propertyId));
        const q = params.toString();
        return `/user/external-users/${id}${q ? `?${q}` : ''}`;
      },
      providesTags: (_r, _e, { id }) => [{ type: 'ExternalUser', id }],
    }),
    getAssignableUsers: builder.query<AssignableUser[], void>({
      query: () => '/user/external-users/assignable',
      providesTags: ['ExternalUser'],
    }),
    patchExternalUser: builder.mutation<
      ExternalUser,
      { id: number; data: Partial<Pick<ExternalUser, 'email' | 'display_name' | 'first_name' | 'last_name'>> }
    >({
      query: ({ id, data }) => ({ url: `/user/external-users/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: ['ExternalUser'],
    }),
    approveExternalUser: builder.mutation<ExternalUser, { id: number; body: ExternalUserApprovePayload }>({
      query: ({ id, body }) => ({ url: `/user/external-users/${id}/approve`, method: 'POST', body }),
      invalidatesTags: ['ExternalUser', 'PortalAccess'],
    }),
    rejectExternalUser: builder.mutation<ExternalUser, number>({
      query: (id) => ({ url: `/user/external-users/${id}/reject`, method: 'POST' }),
      invalidatesTags: ['ExternalUser'],
    }),
    getNotificationTypes: builder.query<NotificationTypeConfig[], { channel?: string } | void>({
      query: (arg) => {
        const ch = arg && typeof arg === 'object' ? arg.channel : undefined;
        return `/user/notification-types${ch ? `?channel=${encodeURIComponent(ch)}` : ''}`;
      },
      providesTags: ['NotificationType'],
    }),
    patchNotificationType: builder.mutation<
      NotificationTypeConfig,
      { typeKey: string; data: Partial<NotificationTypeConfig> }
    >({
      query: ({ typeKey, data }) => ({
        url: `/user/notification-types/${encodeURIComponent(typeKey)}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['NotificationType'],
    }),
  }),
});

export const {
  usePatchMyProfileMutation,
  useGetPortalRolesQuery,
  useCreatePortalRoleMutation,
  useUpdatePortalRoleMutation,
  useDeletePortalRoleMutation,
  useGetPortalAccessUsersQuery,
  useGetPortalAccessDetailQuery,
  useGetPortalPropertiesCatalogueQuery,
  useGetPortalPermissionsQuery,
  useGetRolePermissionIdsQuery,
  useCreatePortalAccessUserMutation,
  useUpdatePortalAccessUserMutation,
  useSetPortalAccessPropertiesMutation,
  useSetRolePermissionsMutation,
  useDeletePortalAccessUserMutation,
  useGetExternalUsersQuery,
  useGetExternalUserQuery,
  useGetAssignableUsersQuery,
  usePatchExternalUserMutation,
  useApproveExternalUserMutation,
  useRejectExternalUserMutation,
  useGetNotificationTypesQuery,
  usePatchNotificationTypeMutation,
} = portalApi;
