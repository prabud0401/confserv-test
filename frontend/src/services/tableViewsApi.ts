import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getApiRequestBase } from '@/lib/constants';
import { getAuthToken } from '@/lib/auth';
import { mergeTablePreference } from '@/features/tableViews/mergeTablePreference';

export type TableViewColumnMeta = {
  column_key: string;
  label: string;
  default_visible: boolean;
  default_order: number;
  is_sortable: boolean;
  is_locked: boolean;
  is_virtual: boolean;
  format_hint: string | null;
};

export type TableViewSummary = {
  view_key: string;
  label: string;
  description: string | null;
  portal_scope: string;
  catalog_version: number;
};

export type TableViewDetail = TableViewSummary & {
  columns: TableViewColumnMeta[];
  preference: {
    column_order?: string[];
    hidden?: string[];
    page_size?: number;
  } | null;
  effective_order: string[];
};

export type TableViewPreferencePayload = {
  column_order: string[];
  hidden: string[];
  page_size?: number;
};

const BASE = '/table-views';

export const tableViewsApi = createApi({
  reducerPath: 'tableViewsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: getApiRequestBase(),
    prepareHeaders: (headers) => {
      const token = getAuthToken();
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['TableView', 'TableViewList'],
  endpoints: (builder) => ({
    listTableViews: builder.query<TableViewSummary[], { portal_scope?: string } | void>({
      query: (arg) => {
        const scope = arg && 'portal_scope' in arg ? arg.portal_scope : undefined;
        return scope ? `${BASE}/?portal_scope=${encodeURIComponent(scope)}` : `${BASE}/`;
      },
      providesTags: [{ type: 'TableViewList', id: 'LIST' }],
    }),
    getTableView: builder.query<TableViewDetail, string>({
      query: (viewKey) => `${BASE}/${encodeURIComponent(viewKey)}/`,
      providesTags: (_r, _e, viewKey) => [{ type: 'TableView', id: viewKey }],
    }),
    saveTableViewPreference: builder.mutation<
      { ok: boolean },
      { viewKey: string; body: TableViewPreferencePayload }
    >({
      query: ({ viewKey, body }) => ({
        url: `${BASE}/${encodeURIComponent(viewKey)}/preference/`,
        method: 'PUT',
        body,
      }),
      async onQueryStarted({ viewKey, body }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          tableViewsApi.util.updateQueryData('getTableView', viewKey, (draft) => {
            draft.preference = {
              column_order: body.column_order,
              hidden: body.hidden,
              ...(body.page_size != null ? { page_size: body.page_size } : {}),
            };
            draft.effective_order = mergeTablePreference(draft.columns, draft.preference);
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_r, _e, { viewKey }) => [{ type: 'TableView', id: viewKey }],
    }),
    resetTableViewPreference: builder.mutation<{ ok: boolean }, string>({
      query: (viewKey) => ({
        url: `${BASE}/${encodeURIComponent(viewKey)}/preference/reset/`,
        method: 'POST',
      }),
      async onQueryStarted(viewKey, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          tableViewsApi.util.updateQueryData('getTableView', viewKey, (draft) => {
            draft.preference = null;
            draft.effective_order = mergeTablePreference(draft.columns, null);
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_r, _e, viewKey) => [{ type: 'TableView', id: viewKey }],
    }),
  }),
});

export const {
  useListTableViewsQuery,
  useGetTableViewQuery,
  useSaveTableViewPreferenceMutation,
  useResetTableViewPreferenceMutation,
} = tableViewsApi;
