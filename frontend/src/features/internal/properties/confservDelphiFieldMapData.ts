/**
 * Static reference for Internal → Properties → "Delphi map" tab.
 * Mirrors backend: PROPERTY_FIELDS, BOOKING_FIELDS, EVENT_FIELDS, EVENT_ITEM_FIELDS
 * from specs/mirrored_field.py + location_field_map.py workbook sync.
 */

export type DelphiMapRow = {
  sf: string;
  sql: string;
  note?: string;
};

export type DelphiMapSection = {
  id: string;
  sfObject: string;
  sqlTable: string;
  subtitle: string;
  accent: string;
  borderAccent: string;
  rows: DelphiMapRow[];
};

export const CONF_SERV_DELPHI_MAP_SECTIONS: DelphiMapSection[] = [
  {
    id: 'location',
    sfObject: 'nihrm__Location__c',
    sqlTable: 'confserv.confserv_property',
    subtitle: 'Workbook pull: POST /api/booking-events/properties/sync-workbook',
    accent: 'rgba(124, 58, 237, 0.14)',
    borderAccent: 'rgba(124, 58, 237, 0.45)',
    rows: [
      { sf: 'Id', sql: 'salesforce_id' },
      { sf: 'Name', sql: 'property_name' },
      { sf: 'nihrm__AddressLine1__c', sql: 'address_line_1' },
      { sf: 'nihrm__AddressLine2__c', sql: 'address_line_2' },
      { sf: 'nihrm__City__c', sql: 'city' },
      { sf: 'nihrm__PostalCode__c', sql: 'postal_code' },
      { sf: 'nihrm__Country__c', sql: 'country' },
      { sf: 'nihrm__Phone__c', sql: 'phone' },
      { sf: 'nihrm__Abbreviation__c', sql: 'abbreviation' },
      { sf: 'nihrm__PropertyCode__c', sql: 'property_code' },
      { sf: 'nihrm__BrandName__c', sql: 'brand_name' },
      { sf: 'nihrm__Region__c', sql: 'region' },
      { sf: 'nihrm__DefaultCurrency__c', sql: 'default_currency' },
      { sf: 'nihrm__DocMerge8__c', sql: 'doc_merge_8' },
      { sf: 'nihrm__DocMerge10__c', sql: 'doc_merge_10' },
    ],
  },
  {
    id: 'booking',
    sfObject: 'nihrm__Booking__c',
    sqlTable: 'confserv.booking_mirror_booking',
    subtitle: 'Pulled via nihrm__Booking__r on the event-anchored mirror SOQL',
    accent: 'rgba(14, 165, 233, 0.12)',
    borderAccent: 'rgba(14, 165, 233, 0.5)',
    rows: [
      { sf: 'Id', sql: 'salesforce_id' },
      { sf: 'Name', sql: 'booking_name' },
      { sf: 'nisc_Master_Acct__c', sql: 'nisc_master_acct' },
      { sf: 'nisc_Billing_Method__c', sql: 'nisc_billing_method' },
      { sf: 'nihrm__IsTaxExempt__c', sql: 'is_tax_exempt', note: 'bool' },
      { sf: 'nihrm__RevenueType__c', sql: 'revenue_type' },
      { sf: 'nihrm__Account__c', sql: 'account_salesforce_id' },
      { sf: 'nihrm__ArrivalDate__c', sql: 'arrival_date', note: 'date' },
      { sf: 'nihrm__DepartureDate__c', sql: 'departure_date', note: 'date' },
      { sf: 'nihrm__Account__r.Name', sql: 'account_name', note: 'nested via DELPHI_BOOKING_ACCOUNT_REL' },
      { sf: 'nihrm__BookingContact__r.Name', sql: 'booking_contact_name', note: 'nested via DELPHI_BOOKING_CONTACT_REL' },
      { sf: 'nihrm__BookingContact__r.MailingStreet', sql: 'booking_contact_street' },
      { sf: 'nihrm__BookingContact__r.MailingCity', sql: 'booking_contact_city' },
      { sf: 'nihrm__BookingContact__r.MailingState', sql: 'booking_contact_state' },
      { sf: 'nihrm__BookingContact__r.MailingPostalCode', sql: 'booking_contact_postal_code' },
      { sf: 'nihrm__BookingContact__r.MailingCountry', sql: 'booking_contact_country' },
      { sf: 'nihrm__BookingContact__r.Phone', sql: 'booking_contact_phone' },
      { sf: 'nihrm__BookingContact__r.Email', sql: 'booking_contact_email' },
      { sf: 'nihrm__OnsiteContact__r.Name', sql: 'onsite_contact_name', note: 'nested via DELPHI_BOOKING_ONSITE_CONTACT_REL' },
      { sf: 'nihrm__OnsiteContact__r.MobilePhone', sql: 'onsite_contact_mobile' },
      { sf: 'Owner.Name', sql: 'owning_user_name', note: 'nested via DELPHI_BOOKING_OWNING_USER_REL' },
      { sf: 'nihrm__ServiceManager__r.Name', sql: 'service_manager_name', note: 'nested via DELPHI_BOOKING_SERVICE_MANAGER_REL' },
      {
        sf: 'DELPHI_BOOKING_DESCRIPTION_FIELD',
        sql: 'booking_description',
        note: 'optional env override; omit = no SOQL field',
      },
      {
        sf: 'DELPHI_BOOKING_PULL_STATUS_FIELD',
        sql: 'custom_booking_status_name',
        note: 'defaults to nihrm__BookingStatus__c via env',
      },
      { sf: 'nihrm__StatusReasonName__c', sql: 'status_reason_name' },
      { sf: 'nihrm__ForecastRoomnightsTotal__c', sql: 'forecast_roomnights_total', note: 'decimal' },
      { sf: 'nihrm__ForecastRevenueTotal__c', sql: 'forecast_revenue_total', note: 'decimal' },
      { sf: 'nihrm__GuaranteedMaxAttendance__c', sql: 'guaranteed_max_attendance', note: 'int' },
    ],
  },
  {
    id: 'event',
    sfObject: 'nihrm__BookingEvent__c',
    sqlTable: 'confserv.booking_mirror_booking_event',
    subtitle: 'Event row fields + nested room lookup; DELPHI_BE_* env vars can override API names',
    accent: 'rgba(245, 158, 11, 0.14)',
    borderAccent: 'rgba(245, 158, 11, 0.55)',
    rows: [
      { sf: 'Id', sql: 'salesforce_id' },
      { sf: 'Name', sql: 'event_name' },
      { sf: 'nihrm__StartDate__c', sql: 'start_date', note: 'date; env: DELPHI_BE_START_DATE' },
      { sf: 'nihrm__StartTime12Hour__c', sql: 'start_time_12_hour', note: 'env: DELPHI_BE_START_TIME_12' },
      { sf: 'nihrm__EndTime12Hour__c', sql: 'end_time_12_hour' },
      { sf: 'nihrm__EndDate__c', sql: 'end_date', note: 'date' },
      { sf: 'nihrm__StatusName__c', sql: 'event_status', note: 'env: DELPHI_BE_EVENT_STATUS' },
      { sf: 'nihrm__EventStatus__c', sql: 'event_status_code' },
      { sf: 'nihrm__CustomEventStatusName__c', sql: 'custom_event_status_name' },
      { sf: 'nihrm__CustomEventStatus__c', sql: 'custom_event_status' },
      { sf: 'nihrm__FunctionRoom__r.Name', sql: 'function_room_name', note: 'nested lookup' },
      { sf: 'nihrm__FunctionRoom__c', sql: 'function_room_salesforce_id' },
      { sf: 'nihrm__FunctionRoomSetupName__c', sql: 'function_room_setup_name' },
      { sf: 'nihrm__FunctionRoomSetup__c', sql: 'function_room_setup_salesforce_id' },
      { sf: 'nihrm__Set__c', sql: 'event_set' },
      { sf: 'nihrm__FunctionRoomRental__c', sql: 'function_room_rental', note: 'decimal' },
      { sf: 'nihrm__EventClassificationName__c', sql: 'event_classification_name' },
      { sf: 'nihrm__Description__c', sql: 'event_description' },
      { sf: 'nihrm__ForecastAttendance__c', sql: 'expected_attendance', note: 'int; env: DELPHI_BE_EXPECTED' },
      { sf: 'nihrm__GuaranteedAttendance__c', sql: 'guaranteed_attendance', note: 'int; env: DELPHI_BE_GUARANTEED' },
      { sf: 'nihrm__ForecastMaxAttendance__c', sql: 'forecast_max_attendance', note: 'int; optional env' },
      { sf: 'nihrm__BookedQuantity__c', sql: 'booked_quantity', note: 'decimal; optional env' },
      { sf: '(computed weekday)', sql: 'start_day_of_week', note: 'Python weekday or DELPHI_BE_START_DAY_OF_WEEK' },
    ],
  },
  {
    id: 'event_item',
    sfObject: 'nihrm__EventItem__c',
    sqlTable: 'confserv.booking_mirror_event_item',
    subtitle: 'BEO line items pulled in second pass after events; keyed by nihrm__BookingEvent__c',
    accent: 'rgba(16, 185, 129, 0.14)',
    borderAccent: 'rgba(16, 185, 129, 0.55)',
    rows: [
      { sf: 'Id', sql: 'salesforce_id' },
      { sf: 'Name', sql: 'item_name' },
      { sf: 'nihrm__BeoSection__c', sql: 'beo_section' },
      { sf: 'nihrm__RichDescription__c', sql: 'rich_description' },
      { sf: 'nihrm__ActualQuantity__c', sql: 'actual_quantity', note: 'decimal' },
      { sf: 'nihrm__ActualQuantityBreakdown__c', sql: 'actual_quantity_breakdown' },
      { sf: 'nihrm__BookedQuantity__c', sql: 'booked_quantity', note: 'decimal' },
      { sf: 'nihrm__ServingUnit__c', sql: 'serving_unit' },
      { sf: 'nihrm__UnitPrice__c', sql: 'unit_price', note: 'decimal' },
      { sf: 'nihrm__SoldByUnit__c', sql: 'sold_by_unit' },
      { sf: 'nihrm__RevenueClassification__c', sql: 'revenue_classification' },
      { sf: 'nihrm__ServiceStartTime12Hour__c', sql: 'service_start_time' },
      { sf: 'nihrm__ServiceEndTime12Hour__c', sql: 'service_end_time' },
      { sf: 'nihrm__HideQuantityOnBeo__c', sql: 'hide_quantity_on_beo', note: 'bool' },
      { sf: 'nihrm__SortOrder__c', sql: 'sort_order', note: 'decimal' },
    ],
  },
];
