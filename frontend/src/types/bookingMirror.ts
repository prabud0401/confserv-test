import type { BookingJobRow } from './bookingJob';

export type DelphiMirrorProperty = {
  id: number;
  property_name: string;
};

export type ConfservPropertyRow = {
  id: number;
  salesforce_id: string | null;
  region_id: number | null;
  property_name: string;
  property_address: string | null;
  property_contact: string | null;
  property_timezone: string | null;
  is_active: boolean;
  doc_merge_preview: string | null;
  address_line_1: string | null;
  address_line_2: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
  phone: string | null;
  abbreviation: string | null;
  property_code: string | null;
  brand_name: string | null;
  region: string | null;
  default_currency: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type BookingEventRow = {
  id: number;
  salesforce_id: string;
  mirror_booking_id: number;
  mirror_property_id: number;
  property_name: string;
  booking_name: string;
  event_name: string;
  start_date: string;
  start_day_of_week: string | null;
  start_time_12_hour: string | null;
  end_time_12_hour: string | null;
  end_date: string | null;
  event_status: string | null;
  event_status_code: string | null;
  custom_event_status_name: string | null;
  custom_event_status: string | null;
  function_room_name: string | null;
  function_room_salesforce_id: string | null;
  function_room_setup_name: string | null;
  function_room_setup_salesforce_id: string | null;
  event_set: string | null;
  function_room_rental: number | null;
  event_classification_name: string | null;
  event_description: string | null;
  expected_attendance: number | null;
  guaranteed_attendance: number | null;
  forecast_max_attendance: number | null;
  booked_quantity: number | null;
  beo_document_salesforce_id: string | null;
  beo_number: number | null;
  beo_number_text: string | null;
  is_beo_revised: boolean | null;
  last_beo_revised_date: string | null;
  item_count: number;
  synced_at: string;
};

export type BookingMirrorFullRow = {
  id: number;
  salesforce_id: string;
  booking_name: string;
  property_name: string;
  mirror_property_id: number;
  nisc_master_acct: string | null;
  nisc_billing_method: string | null;
  is_tax_exempt: boolean | null;
  revenue_type: string | null;
  account_salesforce_id: string | null;
  arrival_date: string | null;
  departure_date: string | null;
  custom_booking_status_name: string | null;
  status_reason_name: string | null;
  booking_description: string | null;
  forecast_roomnights_total: number | null;
  forecast_revenue_total: number | null;
  guaranteed_max_attendance: number | null;
  account_name: string | null;
  booking_contact_name: string | null;
  booking_contact_street: string | null;
  booking_contact_city: string | null;
  booking_contact_state: string | null;
  booking_contact_postal_code: string | null;
  booking_contact_country: string | null;
  booking_contact_phone: string | null;
  booking_contact_email: string | null;
  onsite_contact_name: string | null;
  onsite_contact_mobile: string | null;
  owning_user_name: string | null;
  service_manager_name: string | null;
  event_count: number;
  created_at: string | null;
  updated_at: string | null;
};

export type BookingEventItemFullRow = {
  id: number;
  salesforce_id: string;
  mirror_event_id: number;
  mirror_booking_id: number;
  property_name: string;
  booking_name: string;
  event_name: string;
  event_start_date: string | null;
  item_name: string;
  beo_section: string | null;
  beo_section_sort_order: number | null;
  rich_description: string | null;
  description: string | null;
  item_type: string | null;
  actual_quantity: number | null;
  actual_quantity_breakdown: string | null;
  booked_quantity: number | null;
  serving_unit: string | null;
  unit_price: number | null;
  sold_by_unit: string | null;
  revenue_classification: string | null;
  service_start_time: string | null;
  service_end_time: string | null;
  hide_quantity_on_beo: boolean | null;
  hide_price_on_beo: boolean | null;
  do_not_print_on_beo: boolean | null;
  sort_order: number | null;
  booked_ext_price: number | null;
  actual_ext_price: number | null;
  admin_charge: number | null;
  gratuity: number | null;
  sales_discount: number | null;
  display_on_beo: boolean | null;
  item_reference_salesforce_id: string | null;
  beo_section_salesforce_id: string | null;
  source: string | null;
  extraction_result_id: number | null;
  accepted_at: string | null;
  accepted_by: string | null;
  accepted_by_name: string | null;
  synced_at: string;
};

export type BEODocumentRow = {
  id: number;
  salesforce_id: string;
  mirror_booking_id: number;
  property_name: string;
  booking_name: string;
  document_name: string | null;
  document_number: number | null;
  beo_name: string | null;
  beo_status: string | null;
  beo_status_custom: string | null;
  document_status: string | null;
  document_type: string | null;
  event_date: string | null;
  is_revised: boolean | null;
  is_done: boolean | null;
  last_revised_date: string | null;
  last_sent_date: string | null;
  comments_setup: string | null;
  comments_food: string | null;
  comments_beverage: string | null;
  comments_audio_visual: string | null;
  advanced_booking: string | null;
  share_on_portal: boolean | null;
  distributed_internally: boolean | null;
  synced_at: string;
};

export type DocumentTemplateRow = {
  id: number;
  salesforce_id: string;
  mirror_property_id: number;
  template_name: string | null;
  template_type: string | null;
  is_active: boolean | null;
  file_extension: string | null;
  content_version_salesforce_id: string | null;
  adls_file_path: string | null;
  file_size_bytes: number | null;
  salesforce_modified_at: string | null;
  synced_at: string;
};

export type DocumentTemplatePullResult = {
  mirror_property_id: number;
  property_salesforce_id: string;
  property_refreshed?: boolean;
  templates_queried: number;
  files_uploaded: number;
  rows_upserted: number;
  warnings: string[];
  debug_soql: string;
  items_queried?: number;
  item_rows_upserted?: number;
  items_debug_soql?: string;
  sections_queried?: number;
  section_rows_upserted?: number;
  rev_class_queried?: number;
  rev_class_rows_upserted?: number;
};

export type PropertyItemRow = {
  id: number;
  salesforce_id: string;
  mirror_property_id: number;
  item_name: string | null;
  beo_section: string | null;
  item_type: string | null;
  item_category_name: string | null;
  description: string | null;
  rich_description: string | null;
  unit_price: number | null;
  serving_unit: string | null;
  sold_by_unit: string | null;
  admin_charge: number | null;
  gratuity: number | null;
  is_active: boolean | null;
  is_inclusive: boolean | null;
  hide_price_on_beo: boolean | null;
  hide_quantity_on_beo: boolean | null;
  do_not_print_on_beo: boolean | null;
  sort_order: string | null;
  revenue_classification: string | null;
  synced_at: string;
};

export type DocumentSectionRow = {
  id: number;
  salesforce_id: string;
  mirror_property_id: number;
  document_template_salesforce_id: string | null;
  template_name: string | null;
  section_name: string | null;
  is_guestroom_section: boolean | null;
  is_packages_section: boolean | null;
  synced_at: string;
};

export type SectionRevClassRow = {
  id: number;
  salesforce_id: string;
  mirror_property_id: number;
  document_section_salesforce_id: string | null;
  section_name: string | null;
  revenue_classification_name: string | null;
  synced_at: string;
};

export type CatalogMergeGroupRow = {
  id: number;
  mirror_property_id: number;
  section_name: string;
  canonical_item_id: number;
  member_item_ids: number[];
  created_at: string;
  updated_at: string;
};

export type CatalogMergeHistoryRow = {
  id: number;
  mirror_property_id: number;
  merge_group_id: number | null;
  action: string;
  section_name: string;
  canonical_item_id: number;
  member_item_ids: number[];
  actor_user_id: number | null;
  actor_display_name: string | null;
  created_at: string;
};

export type PropertyCatalogMergeState = {
  groups: CatalogMergeGroupRow[];
  hidden_item_ids: number[];
};

export type PropertyCatalogSectionConfigRow = {
  id: number;
  mirror_property_id: number;
  section_name: string;
  section_key: string;
  sort_order: number;
  section_tier: string | null;
  show_external: boolean;
  show_internal: boolean;
  disabled: boolean;
  updated_at: string | null;
  updated_by_user_id: number | null;
};

export type PropertyCatalogItemConfigRow = {
  id: number;
  property_item_id: number;
  show_external: boolean;
  show_internal: boolean;
  disabled: boolean;
  updated_at: string | null;
  updated_by_user_id: number | null;
};

export type PropertyCatalogConfigState = {
  sections: PropertyCatalogSectionConfigRow[];
  items: PropertyCatalogItemConfigRow[];
};

export type SectionConfigReorderPayload = {
  section_keys: string[];
};

export type SectionConfigPatchPayload = {
  show_external?: boolean;
  show_internal?: boolean;
  disabled?: boolean;
  sort_order?: number;
};

export type ItemConfigPatchPayload = {
  property_item_id: number;
  show_external?: boolean;
  show_internal?: boolean;
  disabled?: boolean;
};

export type ItemConfigBulkPayload = {
  items: ItemConfigPatchPayload[];
};

export type CatalogMergePayload = {
  section_name: string;
  canonical_item_id: number;
  member_item_ids: number[];
};

export type BookingEmailRow = {
  id: number;
  job_id: number;
  direction: string;
  sender_email: string;
  sender_name: string | null;
  recipient_to: string;
  recipient_cc: string | null;
  recipient_bcc: string | null;
  subject: string;
  body_html: string;
  body_text: string | null;
  status: string;
  message_id: string | null;
  in_reply_to: number | null;
  attachments_json: string | null;
  error_detail: string | null;
  sent_at: string | null;
  created_at: string | null;
};

/** Response from POST /booking-events/jobs/:id/initiate */
export type InitiateBookingJobResult = {
  job: BookingJobRow;
  email: BookingEmailRow;
};

/** Public client portal payload (GET /booking-events/portal/:token) */
export type PortalJobContext = {
  id: number;
  status: string;
  assigned_email?: string | null;
  assigned_display_name?: string | null;
};

export type PortalBookingPayload = {
  booking: BookingMirrorFullRow;
  events: BookingEventRow[];
  items: BookingEventItemFullRow[];
  property_detail: ConfservPropertyRow | null;
  document_sections: DocumentSectionRow[];
  job?: PortalJobContext | null;
};

export type PortalOtpRequired = {
  otp_required: true;
  message: string;
};

export type PortalGateResponse = PortalBookingPayload | PortalOtpRequired;

export type OtpVerifyResult = {
  verified: boolean;
  error?: string | null;
};

/* ── AI Extraction Pipeline ──────────────────────────────────────────── */

export type ExtractionJobBookingSummary = {
  mirror_booking_id: number;
  status: string;
};

export type ExtractionUploadResult = {
  job_id: number;
  file_name: string;
  status: string;
};

export type ExtractionJob = {
  id: number;
  status: string;
  progress_pct: number;
  file_name: string;
  created_at: string | null;
  completed_at: string | null;
  events_mapped?: number | null;
  events_total?: number | null;
  has_event_gaps?: boolean;
};

export type ExtractionResult = {
  id: number;
  item_name: string;
  beo_section: string | null;
  extracted_quantity: number | null;
  extracted_unit_price: number | null;
  confidence: number;
  snippet: string | null;
  match_status: 'MATCHED' | 'REVIEW' | 'NOT_AVAILABLE';
  event_name: string | null;
  event_id: number | null;
  property_item_id: number | null;
  user_accepted?: boolean | null;
  approved_at?: string | null;
  rejected_at?: string | null;
  rejected_reason?: string | null;
  target_event_id?: number | null;
  target_beo_section?: string | null;
};

export type ExtractionStatusResponse = {
  job: ExtractionJob;
  results: ExtractionResult[];
  source_document_text?: string | null;
};

export type ApproveExtractionResultBody = {
  extracted_quantity?: number;
  extracted_unit_price?: number;
  target_beo_section?: string;
  target_event_id?: number;
};

export type ExtractionSourceJob = {
  job_id: number;
  file_name: string;
  created_at: string | null;
  source_document_text: string | null;
};

export type BookingExtractionSourceResponse = {
  jobs: ExtractionSourceJob[];
};

export type ItemExtractionSourceResponse = {
  extraction_result_id: number;
  snippet: string | null;
  confidence: number;
  match_status: string;
  job_id: number;
  file_name: string;
  source_document_text: string | null;
};

export type CreateExtractionResultBody = {
  item_name: string;
  beo_section: string;
  match_status?: string;
  snippet?: string;
};

export type EventMappingStatusResponse = {
  mappings: Array<{
    event_id: number | null;
    event_name_in_doc: string;
    delphi_event_name: string | null;
    confidence: number;
    items_count: number;
  }>;
  events_total: number;
  events_mapped: number;
  has_gaps: boolean;
  doc_only_events: Array<Record<string, unknown>>;
  unmapped_delphi_event_ids: number[];
};

export type EventMappingUpdateBody = {
  mappings: Array<{
    event_id: number | null;
    event_name_in_doc: string;
    confidence: number;
  }>;
  doc_only_events: Array<Record<string, unknown>>;
  unmapped_delphi_event_ids: number[];
};

export type TriggerExtractResult = {
  job_id: number;
  status: string;
};

export type ApplyExtractionResult = {
  applied_count: number;
  skipped_duplicates?: number;
};

export type EventItemChangelogEntry = {
  id: number;
  event_item_id: number;
  mirror_booking_id: number;
  field_name: string;
  old_value: string | null;
  new_value: string | null;
  changed_by: string;
  changed_by_name: string | null;
  changed_at: string;
  item_name?: string;
};

export type EventItemUpdatePayload = {
  item_name?: string;
  beo_section?: string;
  description?: string;
  item_type?: string;
  booked_quantity?: number;
  unit_price?: number;
  serving_unit?: string;
  sold_by_unit?: string;
  revenue_classification?: string;
  service_start_time?: string;
  service_end_time?: string;
  admin_charge?: number;
  gratuity?: number;
  sort_order?: number;
};

export type EventItemCreatePayload = {
  mirror_event_id: number;
  item_name: string;
  beo_section?: string;
  description?: string;
  item_type?: string;
  booked_quantity?: number;
  unit_price?: number;
  serving_unit?: string;
  sold_by_unit?: string;
  revenue_classification?: string;
  service_start_time?: string;
  service_end_time?: string;
  admin_charge?: number;
  gratuity?: number;
  sort_order?: number;
};
