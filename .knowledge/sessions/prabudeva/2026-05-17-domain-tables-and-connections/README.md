# ConfServ — Domain Tables & Connections

> **Session:** 2026-05-17 · Prabudeva
> **Scope:** All business/domain tables in `[confserv]` schema + `[dbo]` RLM catalogue.
> Excludes: Django core (`django_content_type`, `auth_group`, `auth_permission`, `auth_group_permissions`), users/auth (`temporary_user`, `users`, `users_groups`, `users_user_permissions`), portal RBAC (`cs_portal_permission`, `cs_portal_role`, `cs_portal_role_permission`, `cs_portal_user_access`, `cs_portal_user_access_property`).

---

## 1. Table Inventory (12 domain tables)

### Property & Region (shared dimension)

| # | Table | SF Object | PK | Key Columns |
|---|-------|-----------|-----|-------------|
| 1 | **`cs_region`** | — | `region_id` | `region_code`, `region_name`, `is_active` |
| 2 | **`confserv_property`** | `nihrm__Location__c` | `id` (bigint) | `salesforce_id` (unique, nullable), `property_name`, `property_code`, `brand_name`, `region` (display), `region_id` (FK) |

### Delphi Booking Mirror (8 tables)

| # | Table | SF Object | PK | Key Columns |
|---|-------|-----------|-----|-------------|
| 3 | **`booking_mirror_booking`** | `nihrm__Booking__c` | `id` | `salesforce_id` (unique), `booking_name`, `mirror_property_id` (FK), `account_name`, `arrival_date`, `departure_date`, `custom_booking_status_name` |
| 4 | **`booking_mirror_booking_event`** | `nihrm__BookingEvent__c` | `id` | `salesforce_id` (unique), `mirror_booking_id` (FK), `mirror_property_id` (FK), `event_name`, `start_date`, `function_room_name`, `event_status` |
| 5 | **`booking_mirror_event_item`** | `nihrm__EventItem__c` | `id` | `salesforce_id` (unique), `mirror_event_id` (FK), `mirror_booking_id` (FK), `item_name`, `beo_section`, `unit_price`, `item_reference_salesforce_id`, `beo_section_salesforce_id` |
| 6 | **`booking_mirror_beo_document`** | `nihrm__BookingDocument__c` | `id` | `salesforce_id` (unique), `mirror_booking_id` (FK), `document_name`, `beo_status`, `document_type`, `event_date` |
| 7 | **`booking_mirror_document_template`** | `nihrm__DocumentTemplate__c` | `id` | `salesforce_id` (unique), `mirror_property_id` (FK), `template_name`, `template_type`, `adls_file_path` |
| 8 | **`booking_mirror_document_section`** | `nihrm__DocumentSection__c` | `id` | `salesforce_id` (unique), `mirror_property_id` (FK), `document_template_salesforce_id`, `section_name` |
| 9 | **`booking_mirror_section_rev_class`** | `nihrm__DocumentSectionRevClass__c` | `id` | `salesforce_id` (unique), `mirror_property_id` (FK), `document_section_salesforce_id`, `revenue_classification_name` |
| 10 | **`booking_mirror_property_item`** | `nihrm__Item__c` | `id` | `salesforce_id` (unique), `mirror_property_id` (FK), `item_name`, `beo_section`, `item_type`, `unit_price` |

### ConfServ booking job (processing — not a Salesforce mirror)

| # | Table | SF Object | PK | Key Columns |
|---|-------|-----------|-----|-------------|
| 12 | **`confserv_booking_job`** | — | `id` | `mirror_booking_id` (unique FK → `booking_mirror_booking`), `status` (PENDING / INITIATED / ENGAGED / URGENT / FAILED), `session_link` |

### RLM Catalogue (`dbo` schema — Django-managed)

| # | Table | PK | Key Columns |
|---|-------|----|-------------|
| 11 | **`rlm_delphi_field_mapping`** | `id` | `compound_key` (unique), `endpoint_name`, `attribute_api_name`, `description_for_ai_mapping`, `is_active`, `extractable_from_client_documents` |

---

## 2. Connections (Foreign Keys & Logical Links)

### 2.1 Hard FK Relationships

```
cs_region
  └──< confserv_property.region_id

confserv_property
  ├──< booking_mirror_booking.mirror_property_id
  ├──< booking_mirror_booking_event.mirror_property_id
  ├──< booking_mirror_document_template.mirror_property_id
  ├──< booking_mirror_document_section.mirror_property_id
  ├──< booking_mirror_section_rev_class.mirror_property_id
  └──< booking_mirror_property_item.mirror_property_id

booking_mirror_booking
  ├──< booking_mirror_booking_event.mirror_booking_id
  ├──< booking_mirror_event_item.mirror_booking_id
  ├──< booking_mirror_beo_document.mirror_booking_id
  └──< confserv_booking_job.mirror_booking_id  (1:1)

booking_mirror_booking_event
  └──< booking_mirror_event_item.mirror_event_id
```

### 2.2 Salesforce-ID Logical FKs (indexed, no DB constraint)

```
booking_mirror_event_item.item_reference_salesforce_id
  ──> booking_mirror_property_item.salesforce_id
      (which catalog item was booked onto this event)

booking_mirror_event_item.beo_section_salesforce_id
  ──> booking_mirror_document_section.salesforce_id
      (which BEO section this line item prints under)

booking_mirror_document_section.document_template_salesforce_id
  ──> booking_mirror_document_template.salesforce_id
      (which Word template this section belongs to)

booking_mirror_section_rev_class.document_section_salesforce_id
  ──> booking_mirror_document_section.salesforce_id
      (maps a revenue classification to a BEO section)

booking_mirror_booking_event.beo_document_salesforce_id
  ──> booking_mirror_beo_document.salesforce_id
      (which BEO document covers this event)
```

### 2.3 Standalone

```
rlm_delphi_field_mapping — no FK to other tables.
    Used by the automation repo (RLM extraction pipeline) as a field catalogue.
    Rows describe Delphi Salesforce fields the AI can extract from client documents.
```

---

## 3. Relationship Diagram (text)

```
                          ┌──────────────┐
                          │  cs_region   │
                          └──────┬───────┘
                                 │ 1
                                 ▼ *
                     ┌───────────────────────┐
                     │   confserv_property    │  ◄── unified property dimension
                     │  (portal + mirror)     │      (salesforce_id nullable)
                     └───┬──┬──┬──┬──┬──┬────┘
                         │  │  │  │  │  │
           ┌─────────────┘  │  │  │  │  └──────────────────┐
           │                │  │  │  │                      │
           ▼ *              │  │  │  │                      ▼ *
┌──────────────────┐        │  │  │  │         ┌─────────────────────────┐
│ booking_mirror   │        │  │  │  │         │ booking_mirror          │
│ _booking         │        │  │  │  │         │ _property_item          │
│ (nihrm__Booking) │        │  │  │  │         │ (nihrm__Item__c)        │
└──┬──┬──┬─────────┘        │  │  │  │         │ CATALOG per property    │
   │  │  │                  │  │  │  │         └─────────────────────────┘
   │  │  │                  │  │  │  │                    ▲
   │  │  │                  │  │  │  │                    │ SF ID link
   │  │  │                  ▼ *│  │  │                    │
   │  │  │    ┌──────────────────────────────┐            │
   │  │  │    │ booking_mirror_booking_event  │            │
   │  │  │    │ (nihrm__BookingEvent__c)      │            │
   │  │  │    └──────────┬───────────────────┘            │
   │  │  │               │ 1                              │
   │  │  │               ▼ *                              │
   │  │  │    ┌──────────────────────────────┐            │
   │  │  │    │ booking_mirror_event_item     │────────────┘
   │  │  │    │ (nihrm__EventItem__c)        │
   │  │  │    │ item_reference_salesforce_id  │───────────┐
   │  │  │    │ beo_section_salesforce_id     │──┐        │
   │  │  │    └──────────────────────────────┘  │        │
   │  │  │                                      │        │
   │  │  └──────────────────────┐               │        │
   │  │                         ▼ *             │        │
   │  │          ┌─────────────────────────┐    │        │
   │  │          │ booking_mirror          │    │        │
   │  │          │ _beo_document           │    │        │
   │  │          │ (nihrm__BookingDoc)     │    │        │
   │  │          └─────────────────────────┘    │        │
   │  │                                         │        │
   │  │         ┌───────────────────────────────┘        │
   │  │         ▼                                        │
   │  │  ┌───────────────────────────────┐               │
   │  │  │ booking_mirror                │               │
   │  │  │ _document_section             │◄──────────────┘
   │  │  │ (nihrm__DocumentSection__c)   │
   │  │  └──────┬──────────┬─────────────┘
   │  │         │          │
   │  │         │          ▼ *
   │  │         │  ┌──────────────────────────────┐
   │  │         │  │ booking_mirror               │
   │  │         │  │ _section_rev_class            │
   │  │         │  │ (nihrm__DocSectionRevClass)   │
   │  │         │  └──────────────────────────────┘
   │  │         │ SF ID link
   │  │         ▼
   │  │  ┌───────────────────────────────┐
   │  │  │ booking_mirror               │
   │  │  │ _document_template           │
   │  │  │ (nihrm__DocumentTemplate__c) │
   │  │  │ + ADLS file path             │
   │  │  └───────────────────────────────┘
   │  │
   │  │
   │  │  (standalone — no FK)
   │  │  ┌───────────────────────────┐
   │  │  │ rlm_delphi_field_mapping  │
   │  │  │ (dbo schema)             │
   │  │  │ AI extraction catalogue  │
   │  │  └───────────────────────────┘
```

---

## 4. How Data Flows In

| Source | Sync Method | Target Tables |
|--------|-------------|---------------|
| Delphi (Salesforce) SOQL | `booking_pull_sync.py` (backend management command) | `confserv_property`, `booking_mirror_booking`, `booking_mirror_booking_event`, `booking_mirror_event_item`, `booking_mirror_beo_document`, `booking_mirror_document_template`, `booking_mirror_document_section`, `booking_mirror_section_rev_class`, `booking_mirror_property_item`, **`confserv_booking_job`** (PENDING row per affected booking) |
| Portal seed / admin | Django admin or seed script | `cs_region`, `confserv_property` (portal-only rows with `salesforce_id = NULL`) |
| Delphi AI workbook (Excel) | `manage.py import_rlm_fields_from_xlsx` | `rlm_delphi_field_mapping` |

---

## 5. Quick Column Counts

| Table | Columns |
|-------|---------|
| `cs_region` | 8 |
| `confserv_property` | 20 |
| `booking_mirror_booking` | 27 |
| `booking_mirror_booking_event` | 27 |
| `booking_mirror_event_item` | 27 |
| `booking_mirror_beo_document` | 20 |
| `booking_mirror_document_template` | 12 |
| `booking_mirror_document_section` | 7 |
| `booking_mirror_section_rev_class` | 7 |
| `booking_mirror_property_item` | 20 |
| `confserv_booking_job` | 6 |
| `rlm_delphi_field_mapping` | 10 |
