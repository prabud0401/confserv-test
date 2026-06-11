import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  DelphiFieldMapping,
  DelphiFieldMappingCreate,
  DelphiFieldMappingUpdate,
} from '@/types/rlmDelphiFieldMapping';
import { getApiRequestBase } from '@/lib/constants';
import { getAuthToken } from '@/lib/auth';

const BASE = '/internal/rlm_delphi_field_mapping';

export const internalApi = createApi({
  reducerPath: 'internalApi',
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
  tagTypes: ['DelphiFieldMapping'],
  endpoints: (builder) => ({
    listDelphiFieldMappings: builder.query<DelphiFieldMapping[], void>({
      query: () => BASE,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'DelphiFieldMapping' as const, id })),
              { type: 'DelphiFieldMapping', id: 'LIST' },
            ]
          : [{ type: 'DelphiFieldMapping', id: 'LIST' }],
    }),
    getDelphiFieldMapping: builder.query<DelphiFieldMapping, number>({
      query: (id) => `${BASE}/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'DelphiFieldMapping', id }],
    }),
    createDelphiFieldMapping: builder.mutation<DelphiFieldMapping, DelphiFieldMappingCreate>({
      query: (body) => ({ url: BASE, method: 'POST', body }),
      invalidatesTags: [{ type: 'DelphiFieldMapping', id: 'LIST' }],
    }),
    updateDelphiFieldMapping: builder.mutation<
      DelphiFieldMapping,
      { id: number; data: DelphiFieldMappingUpdate }
    >({
      query: ({ id, data }) => ({ url: `${BASE}/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'DelphiFieldMapping', id },
        { type: 'DelphiFieldMapping', id: 'LIST' },
      ],
    }),
    deleteDelphiFieldMapping: builder.mutation<{ ok: boolean }, number>({
      query: (id) => ({ url: `${BASE}/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'DelphiFieldMapping', id },
        { type: 'DelphiFieldMapping', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useListDelphiFieldMappingsQuery,
  useGetDelphiFieldMappingQuery,
  useCreateDelphiFieldMappingMutation,
  useUpdateDelphiFieldMappingMutation,
  useDeleteDelphiFieldMappingMutation,
} = internalApi;
