# Plan — Delphi mirror for property booking events + BEO data model

**Status:** Executed and complete (2026-05-15 → 2026-05-17)

---

## 1. Objective

Mirror the full Salesforce NIHRM hierarchy into Azure SQL so the internal admin UI can display and manage:

- Properties (Location)
- Bookings per property
- Events per booking
- Event items (BEO line items) per event
- BEO documents per booking
- Document templates per property (with .docx files in ADLS)
- Property item catalog (menu/service items available per property)
- Document sections (BEO section headers per template)
- Section → revenue classification mappings (routing table for items to sections)

"Done" means: all 9 mirror tables populated, API endpoints serving data, frontend tables rendering, and the "Pull from Delphi" button orchestrating the full refresh.

## 2. Data scope

### Salesforce objects

| SF Object | Mirror table | Key fields |
|-----------|-------------|------------|
| `nihrm__Location__c` | `confserv_property` | Name, Address, Phone, DocMerge |
| `nihrm__Booking__c` | `booking_mirror_booking` | Name, Status, Dates, Account, Contacts |
| `nihrm__BookingEvent__c` | `booking_mirror_booking_event` | Name, Dates, FunctionRoom, Status, Attendance |
| `nihrm__EventItem__c` | `booking_mirror_event_item` | Name, Section, Price, Quantity, Description, Flags |
| `nihrm__BookingDocument__c` | `booking_mirror_beo_document` | Name, Type, Status, Dates, Comments |
| `nihrm__DocumentTemplate__c` | `booking_mirror_document_template` | Name, Type, Active, ContentVersion → ADLS |
| `nihrm__Item__c` | `booking_mirror_property_item` | Name, Type, Category, Price, Description, RevClass |
| `nihrm__DocumentSection__c` | `booking_mirror_document_section` | Name, Template, IsGuestroom, IsPackages |
| `nihrm__DocumentSectionRevClass__c` | `booking_mirror_section_rev_class` | Section, RevClass Name |

### Filter strategy

- **Bookings:** Status slug filter (definite/prospect/lost/turn_down) + optional date range or name search.
- **Property data (templates, items, sections):** Filtered by `nihrm__Location__c` (property SF ID).
- **Full refresh:** All data for a property re-upserted on each pull (idempotent by `salesforce_id`).

## 3. Technical approach

### Architecture

```
Salesforce (SOQL) → SalesforceService → row_for_table() → upsert_*_row() → Azure SQL
                                                                              ↑
                                                             MirroredField specs drive both
                                                             SOQL SELECT and column mapping
```

### Upsert strategy

- Natural key: `salesforce_id NVARCHAR(18)` with UNIQUE constraint on every mirror table.
- Pattern: SELECT by salesforce_id → UPDATE if exists, INSERT if not.
- All FKs use `mirror_property_id BIGINT` referencing `confserv_property.id`.
- Cross-table SF ID FKs (e.g., `item_reference_salesforce_id`, `beo_section_salesforce_id`, `document_template_salesforce_id`) are NVARCHAR(18) storing the 18-char Salesforce ID.

### Error handling

- Column value clipping via `apply_column_limit()` prevents truncation errors.
- Empty/null salesforce_id records skipped silently.
- Salesforce auth reused across pulls in same request (single `SalesforceService` instance).
- HTTP errors mapped: `ValueError` → 400, `ConnectionError` → 502, generic → 502.

### ADLS integration

- Template .docx files downloaded from Salesforce ContentVersion, uploaded to Azure Blob Storage.
- Path format: `dev/{property_name}/{YYYY-MM-DD_HHMMSS}/{filename}.docx`.
- Uses `BlobServiceClient` (not DFS API) for compatibility with storage account features.

## 4. Risks and constraints

| Risk | Mitigation |
|------|-----------|
| Salesforce rate limits | Single auth token, sequential queries, no parallel bursts |
| Long pull times (4+ min for templates with ADLS) | Backend completes successfully; client timeout is cosmetic |
| `nihrm__BeoSection__c` NULL on Items | Discovered org-wide (0%); use rev-class mapping instead |
| Event item column redundancy | Data analysis proved 85-99% of values are customized; keep all columns |
| DB constraints (FK order) | Property upserted first, then dependent tables |

## 5. Verification

### Hotel Bardo (property_id=40) test results

| Table | Count |
|-------|-------|
| Document templates | 8 (with .docx in ADLS) |
| Property items | 1,274 |
| Document sections | 12 (across 3 templates) |
| Section rev-class mappings | 26 |
| Bookings | Multiple (pulled via status filter) |
| Event items | 35+ per booking |

### Idempotency

Re-running pulls produces identical row counts — UPDATE path exercised on existing rows, no duplicates created.

### API endpoints verified

- `GET /properties/{id}/templates` — returns template rows
- `GET /properties/{id}/items` — returns property items
- `GET /properties/{id}/document-sections` — returns sections with template name join
- `GET /properties/{id}/section-rev-classes` — returns rev-class mappings
- `POST /properties/{id}/pull-templates` — orchestrates full property data refresh
- `POST /bookings/sync-today` — pulls bookings with events and items

## 6. Implementation checklist

- [x] `delphi_workbook_sync` package created with modular sync modules
- [x] `property_sync.py` — property dimension refresh
- [x] `booking_pull_sync.py` — booking + event + item + BEO doc chain
- [x] `template_pull_sync.py` — template metadata + ADLS file upload
- [x] `property_item_sync.py` — per-property item catalog
- [x] `document_section_sync.py` — sections + rev-class mappings
- [x] DDL for all 9 mirror tables in `confserv_create_tables.sql`
- [x] DBML updated in `confserv_dbdiagram.dbml`
- [x] `MirroredField` specs for all entities
- [x] Upsert functions for all tables in `mirror_writes.py`
- [x] Column limits for all tables in `limits.py`
- [x] API schemas for all response types
- [x] API list endpoints for all tables
- [x] Pull endpoint orchestration (property refresh → templates → items → sections → rev-class)
- [x] Frontend types for all row types
- [x] RTK Query endpoints for all API routes
- [x] Frontend property detail page with all tables
- [x] Frontend bookings manager with pull and filter
- [x] DDL applied to live Azure SQL database
- [x] Test pull verified (Hotel Bardo)
- [x] All repos committed and pushed
