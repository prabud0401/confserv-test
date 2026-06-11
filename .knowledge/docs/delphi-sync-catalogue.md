# Delphi sync catalogue — Salesforce NIHRM → local mirror

**Source of truth (code):** `frontend.highgate_conference_services/src/features/settings/delphiSyncCatalog.ts`  
**UI:**

| Location | Route |
|----------|-------|
| Settings | `/:prefix/settings/delphi-sync` — `DelphiSyncSettingsPage` |
| Property admin | `/:prefix/property/sync` — `PropertySyncPage` (Property / Catalog / Bookings tabs) |

**T10:** operational pulls shipped on both routes (2026-05-25 → main). Task: [`sessions/prabudeva/2026-05-23-task-t10-delphi-sync-management/README.md`](../sessions/prabudeva/2026-05-23-task-t10-delphi-sync-management/README.md). Property-scoped UX: **`docs/cs-property-admin.md`**.

All pulls require JWT auth and Azure SQL (`[confserv]` schema). Salesforce access: `SalesforceService` (OAuth2 client credentials, org default `highgate` via `DELPHI_SF_ORG`).

---

## Recommended pull order

1. `POST /api/booking-events/properties/sync-workbook` — seed all properties from NIHRM Location  
2. `POST /api/booking-events/properties/{id}/pull-templates` — per-hotel catalog (templates, items, sections)  
3. `POST /api/booking-events/bookings/sync-today` — bookings, events, line items, BEO docs (+ jobs)

---

## Active endpoints (4 POST)

| Endpoint | Scope | UI trigger | Status |
|----------|-------|------------|--------|
| `POST /properties/sync-workbook` | Portfolio | `/manage/properties` toolbar | Active |
| `POST /properties/{id}/pull-templates` | Property | Property detail, EventFieldSections empty state | Active |
| `POST /bookings/sync-today` | Booking | CS bookings header, PullButton, `/manage/bookings` | Active |
| `POST /sync` | Booking | *(none — API only)* | Legacy |

---

## Section 1 — Property

### 1A. Property workbook sync (bulk)

| | |
|---|---|
| **Handler** | `sync_confserv_properties_workbook()` → `property_sync.sync_location_properties_from_workbook_json()` |
| **SF object** | `nihrm__Location__c` |
| **Local table** | `confserv_property` |
| **Upsert** | Key: `salesforce_id` |

**Steps:** Build SOQL from workbook field map → authenticate → `query_all()` → upsert each Location row.

**Parameters:** `DELPHI_PROPERTY_WORKBOOK_LIMIT` (optional SOQL LIMIT).

### 1B. Single property refresh (sub-step)

Runs inside `pull-templates` only. `WHERE Id = {salesforce_id} LIMIT 1` on Location. Same upsert as 1A.

**Prerequisite:** `confserv_property.salesforce_id` must exist (run 1A first).

---

## Section 2 — Catalog (per property)

**Endpoint:** `POST /properties/{property_id}/pull-templates`  
**Handler:** `pull_document_templates_from_delphi()` — one SF session, four sequential sub-pulls.

| Step | SF objects | Local table | Notes |
|------|------------|-------------|-------|
| 1 | `nihrm__Location__c` | `confserv_property` | Refresh workbook fields |
| 2 | `nihrm__DocumentTemplate__c`, ContentDocumentLink, ContentVersion | `booking_mirror_document_template` | Download .doc/.docx → ADLS `ConfServ/{APP_ENV}/templates/...` |
| 3 | `nihrm__Item__c` | `booking_mirror_property_item` | Full catalog for Location |
| 4 | `nihrm__DocumentSection__c`, `nihrm__DocumentSectionRevClass__c` | `booking_mirror_document_section`, `booking_mirror_section_rev_class` | BEO section structure |

---

## Section 3 — Bookings

### 3A. Booking + events pull (`sync-today`) — primary

| | |
|---|---|
| **Handler** | `sync_bookings_today_from_delphi()` → `booking_pull_sync.sync_bookings_today_with_events()` |
| **Anchor SF object** | `nihrm__BookingEvent__c` (+ Booking + Location traversals) |

**Pass 1 — Events**

- Filters: `status_filters` (prospect, definite, lost, turn_down), arrival date range on `Booking.nihrm__ArrivalDate__c` (`arrival_start` required; `arrival_end` optional) OR `booking_name_search` (max 200); optional **`property_salesforce_ids`** → `{br}.nihrm__Location__c IN (...)` (property sync page)
- **SQL:** Large pulls batch `IN (...)` clauses via `persistence/sql_batches.py` (ODBC 2100-param limit)
- Upsert: `confserv_property`, `booking_mirror_booking`
- **Delete-then-insert:** events, event items, BEO docs for affected bookings
- Insert: `booking_mirror_booking_event`
- Auto: `confserv_booking_job` via `ensure_booking_jobs_for_mirror_booking_ids`

**Pass 2 — Event items**

- SF: `nihrm__EventItem__c` WHERE `Event IN (...)`
- Table: `booking_mirror_event_item` (INSERT, `source='delphi'`, changelog)

**Pass 3 — BEO documents**

- SF: `nihrm__BookingDocument__c` WHERE `Booking IN (...)`
- Table: `booking_mirror_beo_document`

**UI defaults** (2026-05-26 — arrival-date pull fix)

| Location | Default params |
|----------|----------------|
| Property sync `/cs/property/sync` Bookings tab | Preset **All bookings (from today)** + **`property_salesforce_ids`** from sidebar filter (hotel-scoped SOQL) |
| Settings → Delphi sync → Bookings | Same shared preset (persisted); **portfolio-wide** (no property ids) |
| `/cs/bookings` header / PullButton | Shared settings via `useDelphiBookingsPull` — **portfolio-wide** |
| `/manage/bookings` filter popover | Arrival date range; shortcuts 30d / 90d / All (future-oriented) |

**API body (date mode):** `status_filters` + `arrival_start` (required) + optional `arrival_end` (omit = all future arrivals) + optional `property_salesforce_ids`. Legacy `created_start` / `created_end` removed.

**Worker:** Gunicorn request timeout **300s** (`Dockerfile`) for large pulls.

### 3B. Legacy rolling-window sync

| | |
|---|---|
| **Endpoint** | `POST /sync` |
| **Handler** | `sync_booking_events_from_delphi()` |
| **Tables** | `confserv_property`, `booking_mirror_booking`, `booking_mirror_booking_event` only |
| **Window** | `StartDate >= TODAY` AND `<= NEXT_N_DAYS` (default 3, `DELPHI_BE_DATE_WINDOW_DAYS`) |
| **Note** | No items, BEO docs, or jobs. Superseded by `sync-today`. |

---

## Environment variables

| Variable | Affects |
|----------|---------|
| `DELPHI_SF_ORG` | Salesforce org key |
| `DELPHI_PROPERTY_WORKBOOK_LIMIT` | Bulk property sync LIMIT |
| `DELPHI_BOOKING_PULL_LIMIT` | Booking pull LIMIT |
| `DELPHI_BOOKING_PULL_EXTRA_WHERE` | Extra AND on event pull |
| `DELPHI_BOOKING_PULL_STATUS_FIELD` | Status field on booking |
| `DELPHI_BE_DATE_WINDOW_DAYS` | Legacy `/sync` window |
| `APP_ENV` | ADLS template path segment |

---

## Upsert patterns (`mirror_writes.py`)

| Function | Table | Strategy |
|----------|-------|----------|
| `upsert_property_row` | `confserv_property` | By `salesforce_id` |
| `upsert_booking_row` | `booking_mirror_booking` | By `salesforce_id` |
| `insert_event_row` | `booking_mirror_booking_event` | After delete for booking |
| `insert_event_item_row` | `booking_mirror_event_item` | Append + changelog |
| `insert_beo_document_row` | `booking_mirror_beo_document` | Append |
| `upsert_document_template_row` | `booking_mirror_document_template` | By template SF id |
| `upsert_property_item_row` | `booking_mirror_property_item` | By item SF id |
| `upsert_document_section_row` | `booking_mirror_document_section` | By section SF id |
| `upsert_section_rev_class_row` | `booking_mirror_section_rev_class` | By rev-class SF id |

---

## Diagrams

- Flow: `flow/backend-delphi-pull-and-persist.mmd`
- ERD: `flow/backend-confserv-mirror-erd.mmd`
- DBML: `database/confserv_dbdiagram.dbml`

---

## Related frontend files

| File | Role |
|------|------|
| `src/features/settings/delphiSyncCatalog.ts` | Catalog data |
| `src/features/settings/DelphiSyncPanel.tsx` | Settings UI |
| `src/pages/admin/PropertySettingsPage.tsx` | Property settings tabs |
| `src/services/bookingEventsApi.ts` | RTK mutations |
| `src/features/internal/bookings/PullButton.tsx` | Detail-page pull |
