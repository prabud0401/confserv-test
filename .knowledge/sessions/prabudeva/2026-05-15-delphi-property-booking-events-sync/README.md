# Delphi → Azure SQL: property booking events mirror (2026-05-15 → 2026-05-17)

| Field | Value |
|-------|-------|
| **Session folder** | `2026-05-15-delphi-property-booking-events-sync` |
| **Owner** | prabudeva |
| **Started** | 2026-05-15 |
| **Last updated** | 2026-05-17 |
| **Status** | Complete |

## Goal

Pull Delphi (Salesforce NIHRM) data into the ConfServ Azure SQL mirror so the full hierarchy — **Property → Bookings → Events → Event Items → BEO Documents** — plus the property catalog of **Templates, Document Sections, Section-Rev-Class Mappings, and Property Items** stays correct and queryable from the internal admin UI.

## Repos touched

| Repository | Branch | Commit(s) |
|-----------|--------|-----------|
| `backend.highgate_conference_services` | `dev` | `3f74c9b` → `84b965d` |
| `frontend.highgate_conference_services` | `frontend-change` → merged to `dev` | `8b3b99e` → `db529f8` → `47ab273` |
| `highgate_conference_services` | `dev` | `7a6be77` → `40d7086` |
| `.knowledge` | `main` | `4334cdc` → `197eb82` |

---

## Phase 1: Delphi Workbook Sync — Property, Booking, Event, Event Item, BEO Document

### What was built

Created the `delphi_workbook_sync` package with modular sync modules:

| Module | SF Object | SQL Table | Purpose |
|--------|-----------|-----------|---------|
| `property_sync.py` | `nihrm__Location__c` | `confserv_property` | Property dimension refresh |
| `booking_pull_sync.py` | `nihrm__Booking__c`, `nihrm__BookingEvent__c`, `nihrm__EventItem__c`, `nihrm__BookingDocument__c` | `booking_mirror_booking`, `booking_mirror_booking_event`, `booking_mirror_event_item`, `booking_mirror_beo_document` | Full booking-event-item chain pull with status filtering |
| `template_pull_sync.py` | `nihrm__DocumentTemplate__c` + ContentVersion | `booking_mirror_document_template` + ADLS | Template metadata + .docx files to Azure Data Lake |
| `property_item_sync.py` | `nihrm__Item__c` | `booking_mirror_property_item` | Per-property catering item catalog |

### Key technical details

- **SOQL builder pattern:** Each sync module builds SOQL from `MirroredField` specs → deduped selects → parameterized WHERE.
- **Upsert by `salesforce_id`:** All tables use `salesforce_id NVARCHAR(18)` as the natural key for idempotent upsert.
- **Column limits:** `persistence/limits.py` clips strings to DDL-declared widths before writing.
- **Shared `SalesforceService`:** Reused across all pulls in the same endpoint call (single auth token).
- **Status slug expansion:** `booking_pull_sync` maps slugs (`definite`, `prospect`, `lost`, `turn_down`) to configurable SF labels.
- **Nested parent traversal:** Supports `nihrm__BeoSection__r.Name`, `nihrm__RevenueClassification__r.Name`, etc. via `MirroredField.nested_parent`.

### Config env vars added (`config/env.py`)

- `SOBJECT_PROPERTY_ITEM`, `PROPERTY_ITEM_LOCATION_FIELD` — item catalog object/filter field.
- `DOCUMENT_TEMPLATE_TYPE_FIELD` — optional template type discriminator.
- `TEMPLATE_ADLS_SEGMENT_PREFIX` (legacy) → new path format `dev/{property_name}/{datetime}/`.

### ADLS path restructure

Refactored `backend/adls_storage.py` from `DataLakeServiceClient` (DFS API) to `BlobServiceClient` (Blob API) to fix `EndpointUnsupportedAccountFeatures` error. Template .docx files now upload to structured paths: `dev/{property_name}/{YYYY-MM-DD_HHMMSS}/{filename}.docx`.

---

## Phase 2: Property Item Catalog (`booking_mirror_property_item`)

### What was built

- DDL: `booking_mirror_property_item` table with 20+ columns (item name, type, category, prices, flags, revenue classification).
- Backend: `PROPERTY_ITEM_FIELDS` mirrored field spec (19 fields including nested `nihrm__RevenueClassification__r.Name`).
- Backend: `upsert_property_item_row()` in `mirror_writes.py`.
- Backend: `property_item_sync.py` with `pull_property_items_for_property()`.
- API: `GET /properties/{id}/items` list endpoint + `PropertyItemRowOut` schema.
- Frontend: `PropertyItemRow` type, RTK Query `listPropertyItemsForProperty`, property detail table.

### Verified

Hotel Bardo: 1,274 items pulled and upserted successfully.

---

## Phase 3: Item Reference FK (`item_reference_salesforce_id`)

### What was built

Added `item_reference_salesforce_id NVARCHAR(18)` to `booking_mirror_event_item` — links event items back to their catalog origin (`nihrm__ItemReference__c` → `nihrm__Item__c`).

- DDL: Column + `IX_bm_event_item_item_ref` index.
- DBML: Column + `Ref: event_item.item_reference_salesforce_id > property_item.salesforce_id`.
- Backend: Added to `EVENT_ITEM_FIELDS`, schema, persistence.
- Frontend: Added to `BookingEventItemFullRow` type.

### Data analysis finding

Only 33% of event items org-wide have `ItemReference` populated — many items are created directly on events without linking to the catalog.

---

## Phase 4: Document Sections & Section-Rev-Class Mapping

### Salesforce data analysis

Performed extensive live SOQL analysis to understand the BEO section hierarchy:

1. **`nihrm__DocumentSection__c`** — BEO section headers per template (e.g., Food, Beverage, Setup, AudioVisual).
2. **`nihrm__DocumentSectionRevClass__c`** — Maps revenue classifications to sections (the routing table).
3. **`nihrm__BeoSection__c` on Item** — Always NULL across all 80+ properties (0% populated org-wide). Items link to sections **indirectly via revenue classification**.
4. **`nihrm__BeoSection__c` on EventItem** — 97% populated (direct FK to document section).

### Column reduction analysis

Compared 100 Hotel Bardo event items linked to catalog items:

| Field | Differs from catalog |
|-------|---------------------|
| `item_name` | 85% |
| `unit_price` | 84% |
| `gratuity` | 99% |
| `admin_charge` | 99% |
| `rich_description` | 90% |
| `item_type` | 0% (always matches) |
| `do_not_print_on_beo` | 0% (always matches) |

**Decision:** DO NOT remove columns from `booking_mirror_event_item`. Event items are heavily customized per event — the denormalized design is correct.

### What was built

**DDL (applied to live DB):**

- `booking_mirror_document_section` — 8 columns, indexes on `mirror_property_id` and `document_template_salesforce_id`.
- `booking_mirror_section_rev_class` — 7 columns, indexes on `mirror_property_id` and `document_section_salesforce_id`.
- `beo_section_salesforce_id` column + index on `booking_mirror_event_item`.

**DBML:** Both new tables, column, Ref links (section→template, rev_class→section, event_item→section), table group updated.

**Backend:**

- `MirrorEntity.DOCUMENT_SECTION` + `MirrorEntity.SECTION_REV_CLASS` enums.
- `DOCUMENT_SECTION_FIELDS` (5 fields), `SECTION_REV_CLASS_FIELDS` (4 fields with nested parents).
- `beo_section_salesforce_id` added to `EVENT_ITEM_FIELDS`.
- Table constants: `T_DOCUMENT_SECTION`, `T_SECTION_REV_CLASS`.
- Upsert functions: `upsert_document_section_row()`, `upsert_section_rev_class_row()`.
- Column limits for new tables in `limits.py`.
- `document_section_sync.py` — `pull_document_sections_for_property()` pulls both sections and rev-class mappings.
- Integrated into `pull-templates` endpoint orchestration.
- `DocumentTemplatePullOut` schema extended with `sections_queried`, `section_rows_upserted`, `rev_class_queried`, `rev_class_rows_upserted`.
- `GET /properties/{id}/document-sections` — list sections with template name join.
- `GET /properties/{id}/section-rev-classes` — list rev-class mappings.
- `DocumentSectionRowOut`, `SectionRevClassRowOut` Ninja schemas.

**Frontend:**

- `DocumentSectionRow`, `SectionRevClassRow` types.
- `beo_section_salesforce_id` on `BookingEventItemFullRow`.
- `DocumentTemplatePullResult` updated with section/rev-class counts.
- RTK Query: `listDocumentSectionsForProperty`, `listSectionRevClassesForProperty` with `DocumentSections` and `SectionRevClasses` tag types.
- Pull result toast shows section + rev-class upsert counts.
- Property detail page: two new `AdminTable` sections for document sections and rev-class mappings.
- Cache invalidation on pull for new tag types.

**Event item SQL fix:**

- `_EVENT_ITEM_SELECT` updated to include `item_reference_salesforce_id` and `beo_section_salesforce_id`.
- `_build_event_item_rows()` column indexes shifted to match.

### Verified

Hotel Bardo test pull: **12 document sections** (across 3 templates: BEO 2025, Banquet Check, Booking Check) and **26 rev-class-to-section mappings**. Idempotent upsert confirmed on re-run.

---

## Phase 5: Frontend Admin — Properties, Bookings, Events

### What was built (accumulated across phases)

- **Shared UI components:** `AdminTable`, `Breadcrumb`, `InfoGrid`, `IconButton`, `FilterPopover`, `StatusBadge`, `PageToolbar`.
- **Properties Manager:** List all `confserv_property` rows, link to detail page.
- **Property Detail View:** Info grid, document templates table, property items table, document sections table, rev-class mappings table, "Pull from Delphi" button with result toast.
- **Bookings Manager:** List bookings with property filter, status filter, search, pull button.
- **Booking Detail View:** Booking info, events list, event items, BEO documents.
- **Event Detail View:** Event info, event items table.
- **Internal sidebar:** Updated with new navigation sections.
- **RTK Query endpoints:** Full suite for bookings, events, items, documents, templates, sections, rev-classes, property items.

---

## Errors encountered and resolved

| Error | Root cause | Fix |
|-------|-----------|-----|
| `EndpointUnsupportedAccountFeatures` | `DataLakeServiceClient` incompatible with storage account features | Switched to `BlobServiceClient` |
| `Invalid object name 'confserv.booking_mirror_document_template'` | Table not created in DB | Ran DDL script to create table |
| Frontend "Pull failed" timeout | Backend took ~4.5 min (SF + ADLS uploads) exceeding client timeout | Identified as client-side timeout, not functional failure |
| `INVALID_QUERY_FILTER_OPERATOR` | Truncated Salesforce ID in SOQL filter | Used full 18-char ID from local DB |
| `MALFORMED_QUERY` | `SUM(CASE WHEN ...)` not supported in SOQL | Split into two separate SOQL queries |
| `INVALID_FIELD` | Wrong relationship name `nihrm__BookingEvent__r` | Used `delphi_describe_mirror` to find correct `nihrm__Event__r` |
| `django.utils.timezone.utc` deprecated | Django deprecation | Changed to `datetime.timezone.utc` |

---

## Final table landscape

| Table | SF Object | Purpose |
|-------|-----------|---------|
| `confserv_property` | `nihrm__Location__c` | Property dimension |
| `booking_mirror_booking` | `nihrm__Booking__c` | Booking headers |
| `booking_mirror_booking_event` | `nihrm__BookingEvent__c` | Events within a booking |
| `booking_mirror_event_item` | `nihrm__EventItem__c` | BEO line items (denormalized snapshot) |
| `booking_mirror_beo_document` | `nihrm__BookingDocument__c` | BEO document metadata |
| `booking_mirror_document_template` | `nihrm__DocumentTemplate__c` | BEO templates + .docx in ADLS |
| `booking_mirror_document_section` | `nihrm__DocumentSection__c` | Section headers per template |
| `booking_mirror_section_rev_class` | `nihrm__DocumentSectionRevClass__c` | Revenue classification → section mapping |
| `booking_mirror_property_item` | `nihrm__Item__c` | Per-property catering item catalog |

---

## Next steps (not yet started)

1. **"Create New BEO" flow** — UI to select items from property catalog organized by section, save as event items with overrides.
2. **BEO document generation** — Use template .docx from ADLS with section/item data to produce BEO PDFs.
