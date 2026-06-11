/** Catalog of Delphi (Salesforce NIHRM) → local mirror pull operations. */

export type DelphiSyncStep = {
  order: number;
  title: string;
  detail: string;
};

export type DelphiSyncOperation = {
  id: string;
  title: string;
  summary: string;
  endpoint: string;
  method: 'POST';
  scope: 'portfolio' | 'property' | 'booking';
  status: 'active' | 'legacy' | 'sub-step';
  uiTriggers: string[];
  salesforceObjects: string[];
  localTables: string[];
  steps: DelphiSyncStep[];
  parameters?: string[];
  prerequisites?: string[];
  notes?: string[];
};

export type DelphiSyncSection = {
  id: string;
  label: string;
  description: string;
  operations: DelphiSyncOperation[];
};

export const DELPHI_SYNC_RECOMMENDED_ORDER = [
  'POST /api/booking-events/properties/sync-workbook — seed all properties from NIHRM Location',
  'POST /api/booking-events/properties/{id}/pull-templates — per-hotel catalog (templates, items, sections)',
  'POST /api/booking-events/bookings/sync-today — bookings, events, line items, BEO docs (+ jobs)',
];

export const DELPHI_SYNC_ENV_VARS = [
  { name: 'DELPHI_SF_ORG', affects: 'Salesforce org (highgate, viceroy, hilton)' },
  { name: 'DELPHI_PROPERTY_WORKBOOK_LIMIT', affects: 'Bulk property sync SOQL LIMIT' },
  { name: 'DELPHI_BOOKING_PULL_LIMIT', affects: 'Booking pull SOQL LIMIT (name search capped at 200)' },
  { name: 'DELPHI_BOOKING_PULL_EXTRA_WHERE', affects: 'Extra AND clause on event pull' },
  { name: 'DELPHI_BOOKING_PULL_STATUS_FIELD', affects: 'Booking status field (default nihrm__CustomBookingStatusName__c)' },
  { name: 'DELPHI_BE_DATE_WINDOW_DAYS', affects: 'Legacy /sync forward window (default 3 days)' },
  { name: 'APP_ENV', affects: 'ADLS path segment for template files' },
];

export const DELPHI_SYNC_SECTIONS: DelphiSyncSection[] = [
  {
    id: 'property',
    label: 'Property',
    description: 'Location workbook fields into confserv_property — portfolio-wide or single property refresh.',
    operations: [
      {
        id: 'sync-workbook',
        title: 'Property workbook sync (bulk)',
        summary: 'Pull all NIHRM Location rows and upsert the property directory.',
        endpoint: '/api/booking-events/properties/sync-workbook',
        method: 'POST',
        scope: 'portfolio',
        status: 'active',
        uiTriggers: ['/manage/properties — toolbar “Sync from Delphi”'],
        salesforceObjects: ['nihrm__Location__c'],
        localTables: ['confserv_property'],
        steps: [
          { order: 1, title: 'Build SOQL', detail: 'SELECT Id, Name + workbook-mapped fields from Location (optional LIMIT from env).' },
          { order: 2, title: 'Authenticate', detail: 'SalesforceService OAuth2 client credentials (Key Vault).' },
          { order: 3, title: 'Query all pages', detail: 'query_all() paginated SOQL.' },
          { order: 4, title: 'Upsert rows', detail: 'Match on salesforce_id → UPDATE or INSERT confserv_property.' },
        ],
        parameters: ['DELPHI_PROPERTY_WORKBOOK_LIMIT (server env, optional SOQL LIMIT)'],
        notes: ['Run first before per-property catalog pull.'],
      },
      {
        id: 'refresh-location',
        title: 'Single property refresh',
        summary: 'Re-pull one Location row by Salesforce Id (no standalone API).',
        endpoint: '(inside pull-templates)',
        method: 'POST',
        scope: 'property',
        status: 'sub-step',
        uiTriggers: ['Runs automatically as step 1 of Property catalog pull'],
        salesforceObjects: ['nihrm__Location__c'],
        localTables: ['confserv_property'],
        steps: [
          { order: 1, title: 'Lookup property', detail: 'confserv_property.salesforce_id for mirror property id.' },
          { order: 2, title: 'SOQL single row', detail: 'WHERE Id = {sf_id} LIMIT 1.' },
          { order: 3, title: 'Upsert', detail: 'Same workbook field map as bulk sync.' },
        ],
        prerequisites: ['Property must have salesforce_id (run workbook sync first).'],
      },
    ],
  },
  {
    id: 'catalog',
    label: 'Catalog',
    description: 'BEO templates, item catalog, and document section structure for one property.',
    operations: [
      {
        id: 'pull-templates',
        title: 'Property catalog pull (combined)',
        summary: 'One endpoint runs four sequential sub-pulls for the active property.',
        endpoint: '/api/booking-events/properties/{property_id}/pull-templates',
        method: 'POST',
        scope: 'property',
        status: 'active',
        uiTriggers: [
          '/manage/properties/{id} — “Pull from Delphi”',
          'EventFieldSections empty state — “Pull BEO sections from Delphi”',
        ],
        salesforceObjects: [
          'nihrm__Location__c',
          'nihrm__DocumentTemplate__c',
          'ContentDocumentLink / ContentVersion',
          'nihrm__Item__c',
          'nihrm__DocumentSection__c',
          'nihrm__DocumentSectionRevClass__c',
        ],
        localTables: [
          'confserv_property',
          'booking_mirror_document_template',
          'booking_mirror_property_item',
          'booking_mirror_document_section',
          'booking_mirror_section_rev_class',
        ],
        steps: [
          { order: 1, title: 'Authenticate SF', detail: 'Single session reused for all sub-pulls.' },
          { order: 2, title: 'Refresh Location', detail: 'refresh_confserv_property_workbook_by_mirror_id.' },
          { order: 3, title: 'Document templates', detail: 'Active templates for Location → download .doc/.docx → ADLS → upsert template rows.' },
          { order: 4, title: 'Property items', detail: 'All nihrm__Item__c for Location → upsert booking_mirror_property_item.' },
          { order: 5, title: 'Document sections', detail: 'Sections + section↔revenue class mappings for Location.' },
          { order: 6, title: 'Return counts', detail: 'templates, items, sections, rev-classes + warnings + debug SOQL.' },
        ],
        prerequisites: ['confserv_property.salesforce_id must exist.'],
      },
      {
        id: 'pull-templates-docs',
        title: 'Sub-pull: Document templates',
        summary: 'BEO / banquet check Word templates and ADLS file storage.',
        endpoint: '(step 3 of pull-templates)',
        method: 'POST',
        scope: 'property',
        status: 'sub-step',
        uiTriggers: ['Part of Property catalog pull'],
        salesforceObjects: ['nihrm__DocumentTemplate__c', 'ContentDocumentLink', 'ContentVersion'],
        localTables: ['booking_mirror_document_template'],
        steps: [
          { order: 1, title: 'Query templates', detail: 'Active templates WHERE nihrm__Location__c = property SF id.' },
          { order: 2, title: 'Resolve files', detail: 'ContentDocumentLink → latest ContentVersion per template.' },
          { order: 3, title: 'Upload ADLS', detail: 'ConfServ/{APP_ENV}/templates/{property}/{timestamp}/{file}.' },
          { order: 4, title: 'Upsert', detail: 'Key: template salesforce_id; stores ADLS path + metadata.' },
        ],
      },
      {
        id: 'pull-items',
        title: 'Sub-pull: Property items',
        summary: 'Delphi setup / catering / AV catalog (~1,500+ rows per hotel).',
        endpoint: '(step 4 of pull-templates)',
        method: 'POST',
        scope: 'property',
        status: 'sub-step',
        uiTriggers: ['Part of Property catalog pull'],
        salesforceObjects: ['nihrm__Item__c'],
        localTables: ['booking_mirror_property_item'],
        steps: [
          { order: 1, title: 'SOQL items', detail: 'WHERE nihrm__Location__c = property SF id ORDER BY Name.' },
          { order: 2, title: 'Upsert', detail: 'Key: item salesforce_id; full column update + synced_at.' },
        ],
      },
      {
        id: 'pull-sections',
        title: 'Sub-pull: Document sections & revenue classes',
        summary: 'BEO section structure and section ↔ revenue class mapping.',
        endpoint: '(step 5 of pull-templates)',
        method: 'POST',
        scope: 'property',
        status: 'sub-step',
        uiTriggers: ['Part of Property catalog pull'],
        salesforceObjects: ['nihrm__DocumentSection__c', 'nihrm__DocumentSectionRevClass__c'],
        localTables: ['booking_mirror_document_section', 'booking_mirror_section_rev_class'],
        steps: [
          { order: 1, title: 'Query sections', detail: 'All DocumentSection rows for Location.' },
          { order: 2, title: 'Query rev classes', detail: 'All DocumentSectionRevClass rows for Location.' },
          { order: 3, title: 'Upsert both', detail: 'Key: salesforce_id on each table.' },
        ],
      },
    ],
  },
  {
    id: 'bookings',
    label: 'Bookings',
    description: 'Booking header, events, line items, BEO documents, and auto-created processing jobs.',
    operations: [
      {
        id: 'sync-today',
        title: 'Booking + events pull (sync-today)',
        summary: 'Primary booking mirror pull — three SOQL passes with delete-then-insert for events.',
        endpoint: '/api/booking-events/bookings/sync-today',
        method: 'POST',
        scope: 'booking',
        status: 'active',
        uiTriggers: [
          '/cs/bookings — header sync pill (today, prospect+definite)',
          'AppHeader / PullButton — booking & event detail (last 90 days)',
          '/manage/bookings — toolbar with date presets & status filters',
        ],
        salesforceObjects: [
          'nihrm__BookingEvent__c (+ Booking + Location traversals)',
          'nihrm__EventItem__c',
          'nihrm__BookingDocument__c',
        ],
        localTables: [
          'confserv_property',
          'booking_mirror_booking',
          'booking_mirror_booking_event',
          'booking_mirror_event_item',
          'booking_mirror_beo_document',
          'confserv_booking_job',
        ],
        steps: [
          { order: 1, title: 'Validate body', detail: 'status_filters required; date range XOR booking_name_search.' },
          { order: 2, title: 'Pass 1 — Events', detail: 'Event-anchored SOQL → upsert property & booking → DELETE child rows → INSERT events.' },
          { order: 3, title: 'Ensure jobs', detail: 'ensure_booking_jobs_for_mirror_booking_ids for new bookings.' },
          { order: 4, title: 'Pass 2 — Event items', detail: 'EventItem WHERE Event IN (...) → INSERT (source=delphi, changelog).' },
          { order: 5, title: 'Pass 3 — BEO docs', detail: 'BookingDocument WHERE Booking IN (...) → INSERT.' },
        ],
        parameters: [
          'status_filters: prospect | definite | lost | turn_down',
          'arrival_start (required) + arrival_end (optional; omit for unbounded future pull)',
          'property_salesforce_ids (optional; property sync page scopes SOQL to selected hotels)',
          'booking_name_search (LIKE, max 200 rows)',
        ],
        notes: [
          'Status slugs map to nihrm__CustomBookingStatusName__c picklist labels.',
          'Deletes existing events, items, and BEO docs for affected bookings before re-insert.',
        ],
      },
      {
        id: 'sync-legacy',
        title: 'Legacy rolling-window event sync',
        summary: 'Older path — events only, no items, BEO docs, or jobs. Not wired in UI.',
        endpoint: '/api/booking-events/sync',
        method: 'POST',
        scope: 'booking',
        status: 'legacy',
        uiTriggers: ['API only — useSyncBookingEventsFromDelphiMutation exported but unused'],
        salesforceObjects: ['nihrm__BookingEvent__c'],
        localTables: ['confserv_property', 'booking_mirror_booking', 'booking_mirror_booking_event'],
        steps: [
          { order: 1, title: 'SOQL events', detail: 'StartDate >= TODAY AND <= NEXT_N_DAYS (default 3).' },
          { order: 2, title: 'Delete window', detail: 'DELETE events in date window for affected bookings.' },
          { order: 3, title: 'Upsert + insert', detail: 'Property, booking upsert; events INSERT only.' },
        ],
        parameters: ['DELPHI_BE_DATE_WINDOW_DAYS', 'DELPHI_BE_EXTRA_WHERE'],
        notes: ['Superseded by sync-today for full mirror + jobs.'],
      },
    ],
  },
];
