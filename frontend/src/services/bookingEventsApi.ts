import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  BEODocumentRow,
  BookingEventItemFullRow,
  BookingEventRow,
  BookingMirrorFullRow,
  ConfservPropertyRow,
  DelphiMirrorProperty,
  DocumentSectionRow,
  DocumentTemplatePullResult,
  DocumentTemplateRow,
  PropertyItemRow,
  SectionRevClassRow,
  CatalogMergePayload,
  PropertyCatalogMergeState,
  CatalogMergeHistoryRow,
  PropertyCatalogSectionConfigRow,
  PropertyCatalogConfigState,
  SectionConfigReorderPayload,
  SectionConfigPatchPayload,
  ItemConfigBulkPayload,
  BookingEmailRow,
  InitiateBookingJobResult,
  PortalGateResponse,
  OtpVerifyResult,
  ExtractionUploadResult,
  ExtractionStatusResponse,
  TriggerExtractResult,
  ApplyExtractionResult,
  EventItemChangelogEntry,
  EventItemUpdatePayload,
  EventItemCreatePayload,
  ExtractionJobBookingSummary,
} from '@/types/bookingMirror';
import type { BookingJobRow, BookingJobEnriched } from '@/types/bookingJob';
import type { ConfservNotification } from '@/types/notification';
import { getApiRequestBase } from '@/lib/constants';
import { getAuthToken } from '@/lib/auth';

const BASE = '/booking-events';

export const bookingEventsApi = createApi({
  reducerPath: 'bookingEventsApi',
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
  tagTypes: ['BookingEvents', 'MirrorProperties', 'ConfservProperties', 'MirrorBookings', 'MirrorEventItems', 'BEODocuments', 'DocumentTemplates', 'PropertyItems', 'DocumentSections', 'SectionRevClasses', 'CatalogMerges', 'CatalogPortalConfig', 'BookingJobs', 'BookingEmails', 'EventItemChangelog', 'PortalBooking', 'Notification', 'ExtractionJobs'],
  endpoints: (builder) => ({
    listMirrorProperties: builder.query<DelphiMirrorProperty[], void>({
      query: () => `${BASE}/properties`,
      providesTags: ['MirrorProperties'],
    }),
    listConfservPropertiesFull: builder.query<ConfservPropertyRow[], void>({
      query: () => `${BASE}/properties/full`,
      providesTags: [{ type: 'ConfservProperties', id: 'LIST' }],
    }),
    getConfservProperty: builder.query<ConfservPropertyRow, number>({
      query: (id) => `${BASE}/properties/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'ConfservProperties', id }],
    }),
    listDocumentTemplatesForProperty: builder.query<DocumentTemplateRow[], number>({
      query: (propertyId) => `${BASE}/properties/${propertyId}/templates`,
      providesTags: (_r, _e, pid) => [{ type: 'DocumentTemplates', id: pid }],
    }),
    listPropertyItemsForProperty: builder.query<PropertyItemRow[], number>({
      query: (propertyId) => `${BASE}/properties/${propertyId}/items`,
      providesTags: (_r, _e, pid) => [{ type: 'PropertyItems', id: pid }],
    }),
    listDocumentSectionsForProperty: builder.query<DocumentSectionRow[], number>({
      query: (propertyId) => `${BASE}/properties/${propertyId}/document-sections`,
      providesTags: (_r, _e, pid) => [{ type: 'DocumentSections', id: pid }],
    }),
    listSectionRevClassesForProperty: builder.query<SectionRevClassRow[], number>({
      query: (propertyId) => `${BASE}/properties/${propertyId}/section-rev-classes`,
      providesTags: (_r, _e, pid) => [{ type: 'SectionRevClasses', id: pid }],
    }),
    getPropertyCatalogMerges: builder.query<PropertyCatalogMergeState, number>({
      query: (propertyId) => `${BASE}/properties/${propertyId}/catalog-merges`,
      providesTags: (_r, _e, pid) => [{ type: 'CatalogMerges', id: pid }],
    }),
    listPropertyCatalogMergeHistory: builder.query<CatalogMergeHistoryRow[], number>({
      query: (propertyId) => `${BASE}/properties/${propertyId}/catalog-merge-history`,
      providesTags: (_r, _e, pid) => [{ type: 'CatalogMerges', id: `history-${pid}` }],
    }),
    createPropertyCatalogMerge: builder.mutation<PropertyCatalogMergeState, { propertyId: number; body: CatalogMergePayload }>({
      query: ({ propertyId, body }) => ({
        url: `${BASE}/properties/${propertyId}/catalog-merges`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_r, _e, { propertyId }) => [
        { type: 'CatalogMerges', id: propertyId },
        { type: 'CatalogMerges', id: `history-${propertyId}` },
      ],
    }),
    deletePropertyCatalogMerge: builder.mutation<PropertyCatalogMergeState, { propertyId: number; groupId: number }>({
      query: ({ propertyId, groupId }) => ({
        url: `${BASE}/properties/${propertyId}/catalog-merges/${groupId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { propertyId }) => [
        { type: 'CatalogMerges', id: propertyId },
        { type: 'CatalogMerges', id: `history-${propertyId}` },
      ],
    }),
    getPropertyCatalogConfig: builder.query<PropertyCatalogConfigState, number>({
      query: (propertyId) => `${BASE}/properties/${propertyId}/catalog-config`,
      providesTags: (_r, _e, pid) => [{ type: 'CatalogPortalConfig', id: pid }],
    }),
    getPropertyCatalogSectionConfigs: builder.query<PropertyCatalogSectionConfigRow[], number>({
      query: (propertyId) => `${BASE}/properties/${propertyId}/catalog-config/sections`,
      providesTags: (_r, _e, pid) => [{ type: 'CatalogPortalConfig', id: pid }],
    }),
    reorderPropertyCatalogSections: builder.mutation<
      { ok: boolean },
      { propertyId: number; body: SectionConfigReorderPayload }
    >({
      query: ({ propertyId, body }) => ({
        url: `${BASE}/properties/${propertyId}/catalog-config/sections/reorder`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_r, _e, { propertyId }) => [{ type: 'CatalogPortalConfig', id: propertyId }],
    }),
    patchPropertyCatalogSection: builder.mutation<
      { ok: boolean },
      { propertyId: number; sectionKey: string; body: SectionConfigPatchPayload }
    >({
      query: ({ propertyId, sectionKey, body }) => ({
        url: `${BASE}/properties/${propertyId}/catalog-config/sections/${encodeURIComponent(sectionKey)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_r, _e, { propertyId }) => [{ type: 'CatalogPortalConfig', id: propertyId }],
    }),
    patchPropertyCatalogItem: builder.mutation<
      { ok: boolean },
      { propertyId: number; itemId: number; body: SectionConfigPatchPayload }
    >({
      query: ({ propertyId, itemId, body }) => ({
        url: `${BASE}/properties/${propertyId}/catalog-config/items/${itemId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_r, _e, { propertyId }) => [{ type: 'CatalogPortalConfig', id: propertyId }],
    }),
    bulkPatchPropertyCatalogItems: builder.mutation<
      { ok: boolean; updated: number },
      { propertyId: number; body: ItemConfigBulkPayload }
    >({
      query: ({ propertyId, body }) => ({
        url: `${BASE}/properties/${propertyId}/catalog-config/items/bulk`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_r, _e, { propertyId }) => [{ type: 'CatalogPortalConfig', id: propertyId }],
    }),
    listBookingEvents: builder.query<BookingEventRow[], number | undefined>({
      query: (propertyId) =>
        propertyId != null ? `${BASE}?property_id=${propertyId}` : BASE,
      providesTags: [{ type: 'BookingEvents', id: 'LIST' }],
    }),
    syncBookingEventsFromDelphi: builder.mutation<
      { records_fetched: number; events_inserted: number },
      void
    >({
      query: () => ({ url: `${BASE}/sync`, method: 'POST' }),
      invalidatesTags: ['BookingEvents', 'MirrorProperties', 'ConfservProperties', 'MirrorBookings'],
    }),
    syncPropertyWorkbookFromDelphi: builder.mutation<
      {
        records_fetched: number;
        properties_upserted: number;
        properties_catalog_pulled: number;
        catalog_warnings: string[];
      },
      void
    >({
      query: () => ({ url: `${BASE}/properties/sync-workbook`, method: 'POST' }),
      invalidatesTags: ['MirrorProperties', { type: 'ConfservProperties', id: 'LIST' }],
    }),
    listMirrorBookingsFull: builder.query<BookingMirrorFullRow[], void>({
      query: () => `${BASE}/bookings/full`,
      providesTags: [{ type: 'MirrorBookings', id: 'LIST' }],
    }),
    listMirrorEventItemsFull: builder.query<BookingEventItemFullRow[], void>({
      query: () => `${BASE}/event-items/full`,
      providesTags: [{ type: 'MirrorEventItems', id: 'LIST' }],
    }),
    getBookingDetail: builder.query<BookingMirrorFullRow, number>({
      query: (id) => `${BASE}/bookings/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'MirrorBookings', id }],
    }),
    listEventsForBooking: builder.query<BookingEventRow[], number>({
      query: (bookingId) => `${BASE}/bookings/${bookingId}/events`,
      providesTags: (_r, _e, id) => [{ type: 'BookingEvents', id }],
    }),
    listEventItemsForBooking: builder.query<BookingEventItemFullRow[], number>({
      query: (bookingId) => `${BASE}/bookings/${bookingId}/event-items`,
      providesTags: (_r, _e, id) => [{ type: 'MirrorEventItems', id }],
    }),
    listItemsForEvent: builder.query<BookingEventItemFullRow[], number>({
      query: (eventId) => `${BASE}/events/${eventId}/items`,
      providesTags: (_r, _e, id) => [{ type: 'MirrorEventItems', id: `ev-${id}` }],
    }),
    syncMirrorBookingsTodayFromDelphi: builder.mutation<
      {
        records_fetched: number;
        bookings_upserted: number;
        events_upserted: number;
        event_items_upserted?: number;
        beo_documents_upserted?: number;
        debug_soql?: string;
      },
      {
        status_filters: string[];
        arrival_start?: string;
        arrival_end?: string;
        booking_name_search?: string;
        property_salesforce_ids?: string[];
      }
    >({
      query: (body) => ({
        url: `${BASE}/bookings/sync-today`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error) =>
        result || error
          ? [
              'BookingEvents',
              'MirrorBookings',
              'MirrorProperties',
              'MirrorEventItems',
              'BEODocuments',
              'BookingJobs',
              { type: 'BookingJobs', id: 'QUEUE' },
              'Notification',
            ]
          : [],
    }),
    listBeoDocumentsForBooking: builder.query<BEODocumentRow[], number>({
      query: (bookingId) => `${BASE}/bookings/${bookingId}/beo-documents`,
      providesTags: (_r, _e, id) => [{ type: 'BEODocuments', id }],
    }),
    listBeoDocumentsFull: builder.query<BEODocumentRow[], void>({
      query: () => `${BASE}/beo-documents/full`,
      providesTags: [{ type: 'BEODocuments', id: 'LIST' }],
    }),
    pullTemplatesForProperty: builder.mutation<DocumentTemplatePullResult, number>({
      query: (propertyId) => ({
        url: `${BASE}/properties/${propertyId}/pull-templates`,
        method: 'POST',
      }),
      invalidatesTags: (_r, _e, pid) => [
        { type: 'DocumentTemplates', id: pid },
        { type: 'PropertyItems', id: pid },
        { type: 'DocumentSections', id: pid },
        { type: 'SectionRevClasses', id: pid },
        { type: 'CatalogPortalConfig', id: pid },
        { type: 'ConfservProperties', id: pid },
        { type: 'ConfservProperties', id: 'LIST' },
      ],
    }),
    listBookingJobsQueue: builder.query<
      BookingJobEnriched[],
      { status?: string; property_id?: number } | void
    >({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg && typeof arg === 'object') {
          if (arg.status) params.set('status', arg.status);
          if (arg.property_id != null) params.set('property_id', String(arg.property_id));
        }
        const q = params.toString();
        return `${BASE}/jobs/queue${q ? `?${q}` : ''}`;
      },
      providesTags: [{ type: 'BookingJobs', id: 'QUEUE' }],
    }),
    listExtractionJobsByBooking: builder.query<ExtractionJobBookingSummary[], void>({
      query: () => `${BASE}/extraction-jobs/by-booking`,
      providesTags: [{ type: 'ExtractionJobs', id: 'BY_BOOKING' }],
    }),
    listBookingJobs: builder.query<
      BookingJobRow[],
      { status?: string; property_id?: number } | void
    >({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg && typeof arg === 'object') {
          if (arg.status) params.set('status', arg.status);
          if (arg.property_id != null) params.set('property_id', String(arg.property_id));
        }
        const q = params.toString();
        return `${BASE}/jobs${q ? `?${q}` : ''}`;
      },
      providesTags: [{ type: 'BookingJobs', id: 'LIST' }],
    }),
    getBookingJob: builder.query<BookingJobRow, number>({
      query: (jobId) => `${BASE}/jobs/${jobId}`,
      providesTags: (_r, _e, id) => [{ type: 'BookingJobs', id }],
    }),
    getBookingJobForBooking: builder.query<BookingJobRow, number>({
      query: (bookingId) => `${BASE}/bookings/${bookingId}/job`,
      providesTags: (_r, _e, bookingId) => [
        { type: 'BookingJobs', id: `bk-${bookingId}` },
      ],
    }),
    patchBookingJob: builder.mutation<
      BookingJobRow,
      { jobId: number; status?: string; session_link?: string | null; assigned_external_user_id?: number | null }
    >({
      query: ({ jobId, ...body }) => ({
        url: `${BASE}/jobs/${jobId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result) =>
        result
          ? [
              { type: 'BookingJobs', id: result.id },
              { type: 'BookingJobs', id: `bk-${result.mirror_booking_id}` },
              { type: 'BookingJobs', id: 'LIST' },
              { type: 'BookingJobs', id: 'QUEUE' },
              'Notification',
            ]
          : [{ type: 'BookingJobs', id: 'LIST' }, { type: 'BookingJobs', id: 'QUEUE' }],
    }),
    ensureSessionLink: builder.mutation<BookingJobRow, number>({
      query: (jobId) => ({
        url: `${BASE}/jobs/${jobId}/ensure-session-link`,
        method: 'POST',
      }),
      invalidatesTags: (result) =>
        result
          ? [
              { type: 'BookingJobs', id: result.id },
              { type: 'BookingJobs', id: `bk-${result.mirror_booking_id}` },
            ]
          : [],
    }),
    initiateBookingJob: builder.mutation<
      InitiateBookingJobResult,
      {
        jobId: number;
        recipient_email: string;
        recipients_cc?: string[];
        subject?: string | null;
        body_html?: string | null;
      }
    >({
      query: ({ jobId, ...body }) => ({
        url: `${BASE}/jobs/${jobId}/initiate`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result) =>
        result
          ? [
              { type: 'BookingJobs', id: result.job.id },
              { type: 'BookingJobs', id: `bk-${result.job.mirror_booking_id}` },
              { type: 'BookingJobs', id: 'LIST' },
              { type: 'BookingJobs', id: 'QUEUE' },
              { type: 'BookingEmails', id: `job-${result.job.id}` },
            ]
          : [{ type: 'BookingJobs', id: 'LIST' }, { type: 'BookingJobs', id: 'QUEUE' }],
    }),
    listEmailsForJob: builder.query<BookingEmailRow[], number>({
      query: (jobId) => `${BASE}/jobs/${jobId}/emails`,
      providesTags: (_r, _e, jobId) => [{ type: 'BookingEmails', id: `job-${jobId}` }],
    }),
    sendBookingJobEmail: builder.mutation<
      { email: BookingEmailRow },
      {
        jobId: number;
        recipient_email: string;
        recipients_cc?: string[];
        subject: string;
        body_html?: string | null;
        body_text?: string | null;
      }
    >({
      query: ({ jobId, ...body }) => ({
        url: `${BASE}/jobs/${jobId}/emails/send`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _err, { jobId }) => [{ type: 'BookingEmails', id: `job-${jobId}` }],
    }),
    getPortalBooking: builder.query<PortalGateResponse, string>({
      query: (sessionToken) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}`,
        validateStatus: (response) => response.status === 200 || response.status === 202,
      }),
      providesTags: ['PortalBooking'],
    }),
    verifyPortalOtp: builder.mutation<OtpVerifyResult, { sessionToken: string; code: string }>({
      query: ({ sessionToken, code }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/verify-otp`,
        method: 'POST',
        body: { code },
      }),
      invalidatesTags: ['PortalBooking'],
    }),
    listPortalEmails: builder.query<BookingEmailRow[], string>({
      query: (sessionToken) => `${BASE}/portal/${encodeURIComponent(sessionToken)}/emails`,
      providesTags: (_r, _e, sessionToken) => [{ type: 'BookingEmails', id: `portal-${sessionToken}` }],
    }),
    sendPortalBookingJobEmail: builder.mutation<
      { email: BookingEmailRow },
      {
        sessionToken: string;
        recipient_email: string;
        recipients_cc?: string[];
        subject: string;
        body_html?: string | null;
        body_text?: string | null;
      }
    >({
      query: ({ sessionToken, ...body }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/emails/send`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _err, { sessionToken }) => [
        { type: 'BookingEmails', id: `portal-${sessionToken}` },
        'PortalBooking',
      ],
    }),

    /* ── AI Extraction Pipeline ──────────────────────────────────── */

    uploadPortalDocument: builder.mutation<ExtractionUploadResult, { sessionToken: string; file: File }>({
      query: ({ sessionToken, file }) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/upload`,
          method: 'POST',
          body: formData,
        };
      },
    }),
    triggerExtraction: builder.mutation<TriggerExtractResult, { sessionToken: string; jobId: number }>({
      query: ({ sessionToken, jobId }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}`,
        method: 'POST',
      }),
    }),
    getExtractionStatus: builder.query<ExtractionStatusResponse, { sessionToken: string; jobId: number }>({
      query: ({ sessionToken, jobId }) =>
        `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/status`,
    }),
    applyExtraction: builder.mutation<
      ApplyExtractionResult,
      { sessionToken: string; jobId: number; eventId?: number; acceptedResultIds?: number[] }
    >({
      query: ({ sessionToken, jobId, eventId = 0, acceptedResultIds = [] }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/apply`,
        method: 'POST',
        body: { event_id: eventId, accepted_result_ids: acceptedResultIds },
      }),
      invalidatesTags: ['MirrorEventItems'],
    }),
    approveExtractionResult: builder.mutation<
      { ok: boolean },
      {
        sessionToken: string;
        jobId: number;
        resultId: number;
        body?: import('@/types/bookingMirror').ApproveExtractionResultBody;
      }
    >({
      query: ({ sessionToken, jobId, resultId, body }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results/${resultId}/approve`,
        method: 'POST',
        body: body ?? {},
      }),
    }),
    rejectExtractionResult: builder.mutation<
      { ok: boolean },
      { sessionToken: string; jobId: number; resultId: number; reason?: string }
    >({
      query: ({ sessionToken, jobId, resultId, reason }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results/${resultId}/reject`,
        method: 'POST',
        body: { reason },
      }),
    }),
    updateExtractionResult: builder.mutation<
      { ok: boolean },
      {
        sessionToken: string;
        jobId: number;
        resultId: number;
        body: { target_event_id?: number; target_beo_section?: string };
      }
    >({
      query: ({ sessionToken, jobId, resultId, body }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results/${resultId}`,
        method: 'PATCH',
        body,
      }),
    }),
    bulkApproveExtractionResults: builder.mutation<
      { ok: boolean; count: number },
      { sessionToken: string; jobId: number; resultIds: number[] }
    >({
      query: ({ sessionToken, jobId, resultIds }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results/bulk-approve`,
        method: 'POST',
        body: { result_ids: resultIds },
      }),
    }),
    getExtractionEventMapping: builder.query<
      import('@/types/bookingMirror').EventMappingStatusResponse,
      { sessionToken: string; jobId: number }
    >({
      query: ({ sessionToken, jobId }) =>
        `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/event-mapping`,
      providesTags: (_r, _e, { jobId }) => [{ type: 'ExtractionJobs', id: `mapping-${jobId}` }],
    }),
    updateExtractionEventMapping: builder.mutation<
      import('@/types/bookingMirror').EventMappingStatusResponse,
      {
        sessionToken: string;
        jobId: number;
        body: import('@/types/bookingMirror').EventMappingUpdateBody;
      }
    >({
      query: ({ sessionToken, jobId, body }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/event-mapping`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_r, _e, { jobId }) => [{ type: 'ExtractionJobs', id: `mapping-${jobId}` }],
    }),
    createExtractionResult: builder.mutation<
      import('@/types/bookingMirror').ExtractionResult,
      {
        sessionToken: string;
        jobId: number;
        body: import('@/types/bookingMirror').CreateExtractionResultBody;
      }
    >({
      query: ({ sessionToken, jobId, body }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results`,
        method: 'POST',
        body,
      }),
    }),
    getBookingExtractionSource: builder.query<
      import('@/types/bookingMirror').BookingExtractionSourceResponse,
      number
    >({
      query: (bookingId) => `${BASE}/bookings/${bookingId}/extraction-source`,
    }),
    getPortalExtractionSource: builder.query<
      import('@/types/bookingMirror').BookingExtractionSourceResponse,
      string
    >({
      query: (sessionToken) =>
        `${BASE}/portal/${encodeURIComponent(sessionToken)}/extraction-source`,
    }),
    getItemExtractionSource: builder.query<
      import('@/types/bookingMirror').ItemExtractionSourceResponse,
      number
    >({
      query: (itemId) => `${BASE}/event-items/${itemId}/extraction-source`,
    }),
    getPortalItemExtractionSource: builder.query<
      import('@/types/bookingMirror').ItemExtractionSourceResponse,
      { sessionToken: string; itemId: number }
    >({
      query: ({ sessionToken, itemId }) =>
        `${BASE}/portal/${encodeURIComponent(sessionToken)}/event-items/${itemId}/extraction-source`,
    }),

    /* ── Event Item Changelog ──────────────────────────────────── */

    getItemChangelog: builder.query<EventItemChangelogEntry[], number>({
      query: (itemId) => `${BASE}/event-items/${itemId}/changelog`,
      providesTags: (_r, _e, itemId) => [{ type: 'EventItemChangelog', id: itemId }],
    }),
    getBookingChangelog: builder.query<EventItemChangelogEntry[], number>({
      query: (bookingId) => `${BASE}/bookings/${bookingId}/changelog`,
      providesTags: (_r, _e, bookingId) => [{ type: 'EventItemChangelog', id: `bk-${bookingId}` }],
    }),
    updateEventItem: builder.mutation<BookingEventItemFullRow, { itemId: number; body: EventItemUpdatePayload }>({
      query: ({ itemId, body }) => ({
        url: `${BASE}/event-items/${itemId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, _e, { itemId }) => [
        { type: 'MirrorEventItems', id: 'LIST' },
        { type: 'EventItemChangelog', id: itemId },
        ...(result
          ? [
              { type: 'MirrorEventItems' as const, id: `ev-${result.mirror_event_id}` },
              { type: 'MirrorEventItems' as const, id: result.mirror_booking_id },
              { type: 'EventItemChangelog' as const, id: `bk-${result.mirror_booking_id}` },
            ]
          : []),
      ],
    }),
    createEventItem: builder.mutation<BookingEventItemFullRow, { body: EventItemCreatePayload }>({
      query: ({ body }) => ({
        url: `${BASE}/event-items`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, _e, { body }) => [
        { type: 'MirrorEventItems', id: 'LIST' },
        { type: 'MirrorEventItems', id: `ev-${body.mirror_event_id}` },
        ...(result
          ? [
              { type: 'MirrorEventItems' as const, id: result.mirror_booking_id },
              { type: 'EventItemChangelog' as const, id: result.id },
              { type: 'EventItemChangelog' as const, id: `bk-${result.mirror_booking_id}` },
            ]
          : []),
      ],
    }),
    deleteEventItem: builder.mutation<
      { ok: boolean },
      { itemId: number; mirrorEventId: number; mirrorBookingId?: number }
    >({
      query: ({ itemId }) => ({
        url: `${BASE}/event-items/${itemId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { itemId, mirrorEventId, mirrorBookingId }) => [
        { type: 'MirrorEventItems', id: 'LIST' },
        { type: 'MirrorEventItems', id: `ev-${mirrorEventId}` },
        ...(mirrorBookingId != null
          ? [{ type: 'MirrorEventItems' as const, id: mirrorBookingId }]
          : []),
        { type: 'EventItemChangelog', id: itemId },
      ],
    }),
    clearEventItems: builder.mutation<
      { ok: boolean; deleted_count: number; skipped_delphi_count: number },
      {
        mirrorEventId: number;
        sectionName?: string;
        sectionSalesforceIds?: string;
        mirrorBookingId?: number;
      }
    >({
      query: ({ mirrorEventId, sectionName, sectionSalesforceIds }) => {
        const params = new URLSearchParams();
        if (sectionName) params.set('section_name', sectionName);
        if (sectionSalesforceIds) params.set('section_salesforce_ids', sectionSalesforceIds);
        const qs = params.toString();
        return {
          url: `${BASE}/events/${mirrorEventId}/event-items${qs ? `?${qs}` : ''}`,
          method: 'DELETE',
        };
      },
      invalidatesTags: (_r, _e, { mirrorEventId, mirrorBookingId }) => [
        { type: 'MirrorEventItems', id: 'LIST' },
        { type: 'MirrorEventItems', id: `ev-${mirrorEventId}` },
        ...(mirrorBookingId != null
          ? [{ type: 'MirrorEventItems' as const, id: mirrorBookingId }]
          : []),
        'EventItemChangelog',
      ],
    }),
    clearBookingEventItems: builder.mutation<
      { ok: boolean; deleted_count: number; skipped_delphi_count: number },
      { mirrorBookingId: number }
    >({
      query: ({ mirrorBookingId }) => ({
        url: `${BASE}/bookings/${mirrorBookingId}/event-items`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { mirrorBookingId }) => [
        { type: 'MirrorEventItems', id: 'LIST' },
        { type: 'MirrorEventItems', id: mirrorBookingId },
        'EventItemChangelog',
      ],
    }),
    updatePortalEventItem: builder.mutation<BookingEventItemFullRow, { sessionToken: string; itemId: number; body: EventItemUpdatePayload }>({
      query: ({ sessionToken, itemId, body }) => ({
        url: `${BASE}/portal/${sessionToken}/event-items/${itemId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [{ type: 'MirrorEventItems', id: 'LIST' }, 'PortalBooking'],
    }),
    createPortalEventItem: builder.mutation<BookingEventItemFullRow, { sessionToken: string; body: EventItemCreatePayload }>({
      query: ({ sessionToken, body }) => ({
        url: `${BASE}/portal/${sessionToken}/event-items`,
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'MirrorEventItems', id: 'LIST' }, 'PortalBooking'],
    }),
    deletePortalEventItem: builder.mutation<{ ok: boolean }, { sessionToken: string; itemId: number }>({
      query: ({ sessionToken, itemId }) => ({
        url: `${BASE}/portal/${sessionToken}/event-items/${itemId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'MirrorEventItems', id: 'LIST' }, 'PortalBooking'],
    }),

    /* ── Accept/Unaccept (Admin) ─────────────────────────────── */

    acceptEventItem: builder.mutation<{ ok: boolean }, { itemId: number }>({
      query: ({ itemId }) => ({
        url: `${BASE}/event-items/${itemId}/accept`,
        method: 'POST',
      }),
      invalidatesTags: (_r, _e, { itemId }) => [
        'MirrorEventItems',
        { type: 'EventItemChangelog', id: itemId },
      ],
    }),
    unacceptEventItem: builder.mutation<{ ok: boolean }, { itemId: number }>({
      query: ({ itemId }) => ({
        url: `${BASE}/event-items/${itemId}/accept`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { itemId }) => [
        'MirrorEventItems',
        { type: 'EventItemChangelog', id: itemId },
      ],
    }),

    rejectClientChange: builder.mutation<
      { ok: boolean; event_item_id: number; mirror_booking_id: number; field_name: string },
      { entryId: number }
    >({
      query: ({ entryId }) => ({
        url: `${BASE}/event-items/changelog/${entryId}/reject`,
        method: 'POST',
      }),
      invalidatesTags: (result) => [
        'MirrorEventItems',
        ...(result
          ? [
              { type: 'EventItemChangelog' as const, id: result.event_item_id },
              { type: 'EventItemChangelog' as const, id: `bk-${result.mirror_booking_id}` },
            ]
          : []),
      ],
    }),

    approveFieldChange: builder.mutation<
      { ok: boolean; event_item_id: number; mirror_booking_id: number; field_name: string },
      { entryId: number }
    >({
      query: ({ entryId }) => ({
        url: `${BASE}/event-items/changelog/${entryId}/approve`,
        method: 'POST',
      }),
      invalidatesTags: (result) => [
        'MirrorEventItems',
        ...(result
          ? [
              { type: 'EventItemChangelog' as const, id: result.event_item_id },
              { type: 'EventItemChangelog' as const, id: `bk-${result.mirror_booking_id}` },
            ]
          : []),
      ],
    }),

    approvePortalFieldChange: builder.mutation<
      { ok: boolean; event_item_id: number; mirror_booking_id: number; field_name: string },
      { sessionToken: string; entryId: number }
    >({
      query: ({ sessionToken, entryId }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/event-items/changelog/${entryId}/approve`,
        method: 'POST',
      }),
      invalidatesTags: (result) => [
        'MirrorEventItems',
        'PortalBooking',
        ...(result
          ? [
              { type: 'EventItemChangelog' as const, id: result.event_item_id },
              { type: 'EventItemChangelog' as const, id: `bk-${result.mirror_booking_id}` },
            ]
          : []),
      ],
    }),

    rejectPortalFieldChange: builder.mutation<
      { ok: boolean; event_item_id: number; mirror_booking_id: number; field_name: string },
      { sessionToken: string; entryId: number }
    >({
      query: ({ sessionToken, entryId }) => ({
        url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/event-items/changelog/${entryId}/reject`,
        method: 'POST',
      }),
      invalidatesTags: (result) => [
        'MirrorEventItems',
        'PortalBooking',
        ...(result
          ? [
              { type: 'EventItemChangelog' as const, id: result.event_item_id },
              { type: 'EventItemChangelog' as const, id: `bk-${result.mirror_booking_id}` },
            ]
          : []),
      ],
    }),

    /* ── Accept/Unaccept (Portal) ────────────────────────────── */

    acceptPortalEventItem: builder.mutation<{ ok: boolean }, { sessionToken: string; itemId: number }>({
      query: ({ sessionToken, itemId }) => ({
        url: `${BASE}/portal/${sessionToken}/event-items/${itemId}/accept`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'MirrorEventItems', id: 'LIST' }, 'PortalBooking'],
    }),
    unacceptPortalEventItem: builder.mutation<{ ok: boolean }, { sessionToken: string; itemId: number }>({
      query: ({ sessionToken, itemId }) => ({
        url: `${BASE}/portal/${sessionToken}/event-items/${itemId}/accept`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'MirrorEventItems', id: 'LIST' }, 'PortalBooking'],
    }),

    /* ── Last Change (lightweight) ───────────────────────────── */

    getItemLastChange: builder.query<EventItemChangelogEntry | null, number>({
      query: (itemId) => `${BASE}/event-items/${itemId}/last-change`,
      providesTags: (_r, _e, itemId) => [{ type: 'EventItemChangelog', id: itemId }],
    }),
    getPortalItemLastChange: builder.query<{ entry: EventItemChangelogEntry | null }, { sessionToken: string; itemId: number }>({
      query: ({ sessionToken, itemId }) =>
        `${BASE}/portal/${sessionToken}/event-items/${itemId}/last-change`,
    }),
    getPortalBookingChangelog: builder.query<EventItemChangelogEntry[], string>({
      query: (sessionToken) => `${BASE}/portal/${encodeURIComponent(sessionToken)}/changelog`,
      providesTags: ['PortalBooking'],
    }),

    createNotification: builder.mutation<
      ConfservNotification,
      {
        title: string;
        message?: string;
        severity?: string;
        notification_type?: string;
        property_id?: number;
        mirror_booking_id?: number;
      }
    >({
      query: (body) => ({ url: `${BASE}/notifications`, method: 'POST', body }),
      invalidatesTags: ['Notification'],
    }),
    getNotifications: builder.query<
      ConfservNotification[],
      { property_id?: number; status?: string; limit?: number } | void
    >({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg && typeof arg === 'object') {
          if (arg.property_id != null) params.set('property_id', String(arg.property_id));
          if (arg.status) params.set('status', arg.status);
          if (arg.limit != null) params.set('limit', String(arg.limit));
        }
        const q = params.toString();
        return `${BASE}/notifications${q ? `?${q}` : ''}`;
      },
      providesTags: ['Notification'],
    }),
    getNotificationOpenCount: builder.query<{ open_count: number }, { property_id?: number } | void>({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg && typeof arg === 'object' && arg.property_id != null) {
          params.set('property_id', String(arg.property_id));
        }
        const q = params.toString();
        return `${BASE}/notifications/open-count${q ? `?${q}` : ''}`;
      },
      providesTags: ['Notification'],
    }),
    patchNotification: builder.mutation<
      ConfservNotification,
      { id: number; status: 'resolved' | 'dismissed' | 'open' }
    >({
      query: ({ id, status }) => ({
        url: `${BASE}/notifications/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Notification'],
    }),
  }),
});

export const {
  useListMirrorPropertiesQuery,
  useListConfservPropertiesFullQuery,
  useGetConfservPropertyQuery,
  useListDocumentTemplatesForPropertyQuery,
  useListPropertyItemsForPropertyQuery,
  useListDocumentSectionsForPropertyQuery,
  useListSectionRevClassesForPropertyQuery,
  useGetPropertyCatalogMergesQuery,
  useListPropertyCatalogMergeHistoryQuery,
  useCreatePropertyCatalogMergeMutation,
  useDeletePropertyCatalogMergeMutation,
  useGetPropertyCatalogConfigQuery,
  useGetPropertyCatalogSectionConfigsQuery,
  useReorderPropertyCatalogSectionsMutation,
  usePatchPropertyCatalogSectionMutation,
  usePatchPropertyCatalogItemMutation,
  useBulkPatchPropertyCatalogItemsMutation,
  useListBookingEventsQuery,
  useSyncBookingEventsFromDelphiMutation,
  useSyncPropertyWorkbookFromDelphiMutation,
  useListMirrorBookingsFullQuery,
  useListMirrorEventItemsFullQuery,
  useGetBookingDetailQuery,
  useListEventsForBookingQuery,
  useListEventItemsForBookingQuery,
  useListItemsForEventQuery,
  useSyncMirrorBookingsTodayFromDelphiMutation,
  useListBeoDocumentsForBookingQuery,
  useListBeoDocumentsFullQuery,
  usePullTemplatesForPropertyMutation,
  useListBookingJobsQueueQuery,
  useListExtractionJobsByBookingQuery,
  useListBookingJobsQuery,
  useGetBookingJobQuery,
  useGetBookingJobForBookingQuery,
  usePatchBookingJobMutation,
  useEnsureSessionLinkMutation,
  useInitiateBookingJobMutation,
  useListEmailsForJobQuery,
  useSendBookingJobEmailMutation,
  useGetPortalBookingQuery,
  useVerifyPortalOtpMutation,
  useListPortalEmailsQuery,
  useSendPortalBookingJobEmailMutation,
  useUploadPortalDocumentMutation,
  useTriggerExtractionMutation,
  useGetExtractionStatusQuery,
  useApplyExtractionMutation,
  useApproveExtractionResultMutation,
  useRejectExtractionResultMutation,
  useUpdateExtractionResultMutation,
  useBulkApproveExtractionResultsMutation,
  useGetExtractionEventMappingQuery,
  useUpdateExtractionEventMappingMutation,
  useCreateExtractionResultMutation,
  useGetBookingExtractionSourceQuery,
  useGetPortalExtractionSourceQuery,
  useGetItemExtractionSourceQuery,
  useGetPortalItemExtractionSourceQuery,
  useGetBookingChangelogQuery,
  useGetItemChangelogQuery,
  useUpdateEventItemMutation,
  useCreateEventItemMutation,
  useDeleteEventItemMutation,
  useClearEventItemsMutation,
  useClearBookingEventItemsMutation,
  useUpdatePortalEventItemMutation,
  useCreatePortalEventItemMutation,
  useDeletePortalEventItemMutation,
  useAcceptEventItemMutation,
  useUnacceptEventItemMutation,
  useRejectClientChangeMutation,
  useApproveFieldChangeMutation,
  useApprovePortalFieldChangeMutation,
  useRejectPortalFieldChangeMutation,
  useAcceptPortalEventItemMutation,
  useUnacceptPortalEventItemMutation,
  useGetItemLastChangeQuery,
  useGetPortalItemLastChangeQuery,
  useGetPortalBookingChangelogQuery,
  useCreateNotificationMutation,
  useGetNotificationsQuery,
  useGetNotificationOpenCountQuery,
  usePatchNotificationMutation,
} = bookingEventsApi;
