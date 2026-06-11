import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getApiRequestBase } from '@/lib/constants';
import { getAuthToken } from '@/lib/auth';

const BASE = '/internal/ddl-tables';

export type DdlColumnMeta = {
  name: string;
  sql_type: string;
  is_nullable: boolean;
  is_identity: boolean;
  is_computed: boolean;
  text_wide: boolean;
  masked: boolean;
  writable: boolean;
};

export type DdlTableRef = {
  slug: string;
  label: string;
  db_schema: string;
  table: string;
  pk: string;
  allow_insert: boolean;
  allow_delete: boolean;
};

export type DdlTablePage = DdlTableRef & {
  columns: DdlColumnMeta[];
  rows: Record<string, unknown>[];
  total: number;
  limit: number;
  offset: number;
};

export const ddlTablesApi = createApi({
  reducerPath: 'ddlTablesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: getApiRequestBase(),
    prepareHeaders: (headers) => {
      const token = getAuthToken();
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['DdlTableIndex', 'DdlTablePage'],
  endpoints: (builder) => ({
    ddlTableIndex: builder.query<DdlTableRef[], void>({
      query: () => BASE,
      providesTags: [{ type: 'DdlTableIndex', id: 'ALL' }],
    }),
    ddlTablePage: builder.query<DdlTablePage, { slug: string; limit?: number; offset?: number }>({
      query: ({ slug, limit, offset }) => ({
        url: `${BASE}/${encodeURIComponent(slug)}`,
        params: {
          ...(limit != null ? { limit } : {}),
          ...(offset != null ? { offset } : {}),
        },
      }),
      providesTags: (_r, _e, { slug }) => [{ type: 'DdlTablePage', id: slug }],
    }),
    ddlTableCreate: builder.mutation<{ pk: unknown }, { slug: string; body: Record<string, unknown> }>({
      query: ({ slug, body }) => ({ url: `${BASE}/${encodeURIComponent(slug)}`, method: 'POST', body }),
      invalidatesTags: (_r, _e, { slug }) => [
        { type: 'DdlTablePage', id: slug },
        { type: 'DdlTableIndex', id: 'ALL' },
      ],
    }),
    ddlTablePatch: builder.mutation<
      Record<string, unknown>,
      { slug: string; pk: string; body: Record<string, unknown> }
    >({
      query: ({ slug, pk, body }) => ({
        url: `${BASE}/${encodeURIComponent(slug)}/row/${encodeURIComponent(pk)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_r, _e, { slug }) => [{ type: 'DdlTablePage', id: slug }],
    }),
    ddlTableDelete: builder.mutation<{ ok: boolean }, { slug: string; pk: string }>({
      query: ({ slug, pk }) => ({
        url: `${BASE}/${encodeURIComponent(slug)}/row/${encodeURIComponent(pk)}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { slug }) => [{ type: 'DdlTablePage', id: slug }],
    }),
  }),
});

export const {
  useDdlTableIndexQuery,
  useDdlTablePageQuery,
  useDdlTableCreateMutation,
  useDdlTablePatchMutation,
  useDdlTableDeleteMutation,
} = ddlTablesApi;
