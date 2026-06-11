# ConfServ — Complete System Flow

> Source of truth for end-to-end system architecture, data flows, and lifecycle.
> Use this document to generate flowcharts, diagrams, and technical documentation.

---

## 1. System Architecture Overview

### Repositories

| Repo | Stack | Purpose |
|------|-------|---------|
| `frontend.highgate_conference_services` | React 19, Vite, RTK Query, TypeScript | Admin UI + Client Portal SPA |
| `backend.highgate_conference_services` | Django 5, Django Ninja, Azure SQL (mssql-django) | REST API, Delphi sync, portal auth, extraction orchestration |
| `highgate_conference_services` | Python 3.11, pydantic-ai, pyodbc | AI automation: document classification, extraction, catalog matching |

### Deployment Topology

```mermaid
flowchart LR
    subgraph k8s [K8s Cluster - ns-highgate-conf-serv]
        FE[Frontend Pod<br/>Nginx + React SPA]
        BE[Backend Pod<br/>Gunicorn + Django]
    end

    subgraph azure [Azure Services]
        SQL[(Azure SQL<br/>confserv schema)]
        ADLS[(ADLS Gen2<br/>hgconfserv)]
        KV[Key Vault<br/>kv-bluocn-cstmr-prod]
        LA_EMAIL[Logic App<br/>Email Sender]
        LA_K8[Logic App<br/>K8 Executor]
    end

    subgraph external [External]
        SF[Salesforce / Delphi<br/>NIHRM Objects]
        OAI[OpenAI<br/>GPT-4o-mini]
    end

    Browser -->|HTTPS| FE
    FE -->|/api/*| BE
    BE --> SQL
    BE --> ADLS
    BE --> KV
    BE -->|POST| LA_EMAIL
    BE -->|POST trigger| LA_K8
    LA_K8 -->|K8 Job| AutoPod[Automation Container]
    AutoPod --> SQL
    AutoPod --> ADLS
    AutoPod --> KV
    AutoPod --> OAI
    BE --> SF
```

### Key URLs

| Environment | Frontend | Backend API |
|-------------|----------|-------------|
| Local Dev | `http://localhost:5180` | `http://localhost:8010/api/` |
| Deployed Dev | `https://highgate-conference-services.blueoceansp.dev` | Same origin `/api/` |

---

## 2. Database Schema

### Table Inventory (29 tables)

#### Mirror Tables (pulled from Delphi/Salesforce) — 8 tables

| Table | Salesforce Object | Purpose |
|-------|-------------------|---------|
| `booking_mirror_booking` | `nihrm__Booking__c` | Booking header: dates, status, contacts, forecasts |
| `booking_mirror_booking_event` | `nihrm__BookingEvent__c` | Event within a booking: room, times, status, BEO refs |
| `booking_mirror_event_item` | `nihrm__EventItem__c` | BEO line items: sections, quantities, prices, flags |
| `booking_mirror_beo_document` | `nihrm__BookingDocument__c` | BEO document headers, statuses, comments |
| `booking_mirror_document_template` | `nihrm__DocumentTemplate__c` | Word/DOCX templates stored in ADLS |
| `booking_mirror_document_section` | `nihrm__DocumentSection__c` | Section headers within templates (e.g. "Food", "Beverage") |
| `booking_mirror_section_rev_class` | `nihrm__DocumentSectionRevClass__c` | Revenue classification → section mapping |
| `booking_mirror_property_item` | `nihrm__Item__c` | Property catalog: all available event items |

#### Hybrid Table — 1 table

| Table | Purpose |
|-------|---------|
| `confserv_property` | Unified property row: portal seed + Delphi mirror fields. `salesforce_id` nullable for portal-only rows |

#### ConfServ Native (operational) — 5 tables

| Table | Purpose |
|-------|---------|
| `confserv_booking_job` | 1:1 with booking — processing status + session_link for portal |
| `confserv_booking_email` | Email thread (outbound/inbound) tied to a job |
| `confserv_extraction_job` | AI upload/extraction run state per booking |
| `confserv_extraction_result` | Per-line extraction outcome (match status, confidence) |
| `confserv_event_item_changelog` | Field-level audit trail on event items |

#### Portal / Auth Tables — 13 tables

| Table | Purpose |
|-------|---------|
| `django_content_type` | Django content-type registry |
| `auth_group` | Django groups |
| `auth_permission` | Django permissions |
| `auth_group_permissions` | Group ↔ permission M2M |
| `cs_region` | Internal region catalogue |
| `cs_portal_permission` | Portal permission catalogue |
| `cs_portal_role` | Portal roles (admin, user) |
| `cs_portal_role_permission` | Role ↔ permission M2M |
| `temporary_user` | Pre-auth JWT stub |
| `users` | Custom auth user (AUTH_USER_MODEL) |
| `users_groups` | User ↔ groups M2M |
| `users_user_permissions` | User ↔ permissions M2M |
| `cs_portal_user_access` | Portal RBAC by email + role |
| `cs_portal_user_access_property` | Property allow-list per user |

#### RLM Table (dbo schema) — 1 table

| Table | Purpose |
|-------|---------|
| `dbo.rlm_delphi_field_mapping` | AI field catalogue: endpoint + SF attribute + compound key |

### Data Hierarchy (FK Chain)

```mermaid
erDiagram
    cs_region ||--o{ confserv_property : "region_id"
    confserv_property ||--o{ booking_mirror_booking : "mirror_property_id"
    confserv_property ||--o{ booking_mirror_property_item : "mirror_property_id"
    confserv_property ||--o{ booking_mirror_document_template : "mirror_property_id"
    confserv_property ||--o{ booking_mirror_document_section : "mirror_property_id"
    confserv_property ||--o{ booking_mirror_section_rev_class : "mirror_property_id"

    booking_mirror_booking ||--o{ booking_mirror_booking_event : "mirror_booking_id"
    booking_mirror_booking ||--o{ booking_mirror_beo_document : "mirror_booking_id"
    booking_mirror_booking ||--|| confserv_booking_job : "mirror_booking_id UNIQUE"
    booking_mirror_booking ||--o{ confserv_extraction_job : "mirror_booking_id"

    booking_mirror_booking_event ||--o{ booking_mirror_event_item : "mirror_event_id"

    booking_mirror_event_item ||--o{ confserv_event_item_changelog : "event_item_id"

    confserv_booking_job ||--o{ confserv_booking_email : "job_id CASCADE"
    confserv_booking_email ||--o{ confserv_booking_email : "in_reply_to SELF"

    confserv_extraction_job ||--o{ confserv_extraction_result : "extraction_job_id CASCADE"
```

### Logical Links (via Salesforce IDs, not enforced FKs)

- `booking_mirror_event_item.item_reference_salesforce_id` ↔ `booking_mirror_property_item.salesforce_id`
- `booking_mirror_event_item.beo_section_salesforce_id` ↔ `booking_mirror_document_section.salesforce_id`

---

## 3. Property Setup Flow

### Purpose

Before any bookings can be processed, the property must be set up with its catalog data from Delphi.

### Flow

```mermaid
flowchart TD
    A[Admin triggers Property Sync] -->|"POST /booking-events/properties/sync-workbook"| B[SOQL: nihrm__Location__c]
    B --> C[Upsert confserv_property rows]
    C --> D[Admin selects property]
    D -->|"POST /properties/{id}/pull-templates"| E[Per-Property Enrichment]

    E --> F[Pull Document Templates<br/>SOQL + Salesforce Files → ADLS]
    E --> G[Pull Property Items<br/>nihrm__Item__c → booking_mirror_property_item]
    E --> H[Pull Document Sections<br/>nihrm__DocumentSection__c]
    E --> I[Pull Section Rev Classes<br/>nihrm__DocumentSectionRevClass__c]
```

### Tables Written

| Step | Table | Action |
|------|-------|--------|
| Workbook sync | `confserv_property` | Upsert (by salesforce_id) |
| Pull templates | `booking_mirror_document_template` | Delete/re-insert for property |
| Pull items | `booking_mirror_property_item` | Delete/re-insert for property |
| Pull sections | `booking_mirror_document_section` | Delete/re-insert for property |
| Pull rev classes | `booking_mirror_section_rev_class` | Delete/re-insert for property |

### API Endpoints

- `POST /api/booking-events/properties/sync-workbook` — bulk location sync
- `POST /api/booking-events/properties/{property_id}/pull-templates` — per-property enrichment
- `GET /api/booking-events/properties/full` — list all with detail
- `GET /api/booking-events/properties/{id}/items` — catalog items
- `GET /api/booking-events/properties/{id}/document-sections` — BEO sections
- `GET /api/booking-events/properties/{id}/section-rev-classes` — revenue class mappings

---

## 4. Daily Booking Pull Flow

### Purpose

Sync new/updated bookings from Delphi into the mirror tables daily. Only `Definite` and `Prospect` stage bookings are pulled.

### Trigger

There is **no in-repo scheduler**. An external mechanism calls the backend:

- **Azure Logic App** (timer trigger) OR
- **K8s CronJob** calling `POST /api/booking-events/bookings/sync-today`

### Flow

```mermaid
flowchart TD
    CRON[External Trigger<br/>Logic App / CronJob] -->|"POST /bookings/sync-today<br/>status_filters: [definite, prospect]"| API[Backend API]
    API --> SOQL[SOQL Query<br/>FROM nihrm__BookingEvent__c<br/>WHERE Booking.CreatedDate = TODAY<br/>AND Status IN Definite,Prospect]
    SOQL --> SF[Salesforce REST API]
    SF --> PARSE[Parse Response]

    PARSE --> UP_PROP[Upsert confserv_property<br/>if new location]
    PARSE --> UP_BK[Upsert booking_mirror_booking]
    UP_BK --> DEL_EV[Delete existing events<br/>for affected bookings]
    DEL_EV --> INS_EV[Insert booking_mirror_booking_event]
    INS_EV --> DEL_EI[Delete existing event items]
    DEL_EI --> INS_EI[Insert booking_mirror_event_item<br/>source = delphi]
    INS_EI --> LOG[log_initial_values → changelog]

    UP_BK --> JOB[ensure_booking_jobs<br/>Insert confserv_booking_job<br/>status = PENDING]
```

### SOQL Query Details

- **Anchored on**: `nihrm__BookingEvent__c` (joins parent booking + location)
- **Status field**: env `DELPHI_BOOKING_PULL_STATUS_FIELD` (default `nihrm__BookingStatus__c`)
- **Status values**: `Definite`, `Prospect` (expanded from slugs `definite`, `prospect`)
- **Date filter**: `CreatedDate` range (today by default) OR `booking_name_search` (LIKE)
- **NOT pulled**: `lost`, `turn_down`, `withdrawn`, `cancelled`

### Tables Written

| Table | Action |
|-------|--------|
| `confserv_property` | Upsert (if new location encountered) |
| `booking_mirror_booking` | Upsert (by salesforce_id) |
| `booking_mirror_booking_event` | Delete + re-insert for booking |
| `booking_mirror_event_item` | Delete + re-insert for booking (source=delphi) |
| `booking_mirror_beo_document` | Delete + re-insert for booking |
| `confserv_event_item_changelog` | Delete (FK cascade) + initial values logged |
| `confserv_booking_job` | Insert if not exists (status=PENDING) |

---

## 5. Admin Booking Lifecycle

### Job Statuses

| Status | Meaning | How set |
|--------|---------|---------|
| `PENDING` | New booking pulled, awaiting admin action | Auto on Delphi pull |
| `INITIATED` | Email sent to client with portal link | Auto on successful initiate |
| `ENGAGED` | Client has started interacting | Manual (PATCH) |
| `URGENT` | Requires immediate attention | Manual (PATCH) |
| `FAILED` | Email send or other failure | Auto on error |

### Admin UI Flow

```mermaid
flowchart TD
    INBOX[Admin Inbox<br/>ConfServInbox component] -->|Lists jobs by status| QUEUE[GET /jobs/queue]
    INBOX -->|Click booking| DETAIL[BookingWorkspace<br/>/admin/bookings/:id]

    DETAIL --> TABS[Context Tabs:<br/>Source / Emails / Activity / Versions]
    DETAIL --> CENTER[Center: FORM view or BEO Preview]
    DETAIL --> HEADER[Header: Workflow Stepper<br/>Pending → In Review → Approved → Signing → Delphi]

    DETAIL -->|Click Initiate| ENSURE[POST /jobs/:id/ensure-session-link]
    ENSURE --> MODAL[InitiateModal opens]
    MODAL -->|Compose email| SEND[POST /jobs/:id/initiate<br/>recipient, subject, body_html]
    SEND --> LOGIC_APP[Logic App sends email<br/>with portal link]
    LOGIC_APP --> STATUS[Job status → INITIATED]
    LOGIC_APP --> EMAIL_ROW[Insert confserv_booking_email<br/>direction=OUTBOUND, status=SENT]
```

### Initiation Details

1. Admin clicks **Initiate** on a PENDING or FAILED job
2. `POST /jobs/{id}/ensure-session-link` creates a `uuid4().hex` token if none exists
3. `InitiateModal` opens with recipient email pre-filled from booking contact
4. Admin composes/edits email subject and body
5. `POST /jobs/{id}/initiate` sends email via Logic App
6. Portal URL in email: `https://highgate-conference-services.blueoceansp.dev/client/{token}`
7. Job status → `INITIATED`, email row logged

### Admin API Endpoints

- `GET /api/booking-events/jobs/queue` — all jobs with booking/property info
- `GET /api/booking-events/jobs/{id}` — single job
- `GET /api/booking-events/bookings/{id}/job` — job for a booking
- `PATCH /api/booking-events/jobs/{id}` — update status manually
- `POST /api/booking-events/jobs/{id}/ensure-session-link` — create/get session token
- `POST /api/booking-events/jobs/{id}/initiate` — send email, set INITIATED
- `GET /api/booking-events/jobs/{id}/emails` — email thread

---

## 6. Client Portal Flow

### Session Token Mechanics

- Stored in `confserv_booking_job.session_link`
- 32-char hex string (uuid4 without dashes)
- Validates as 16–64 hex chars
- Resolves to a booking via the job table
- All portal endpoints are **unauthenticated** (public, keyed by token)

### Portal Routes

| Path | Component | Purpose |
|------|-----------|---------|
| `/client/:token` | `Landing.tsx` | Welcome + choose Upload or Form |
| `/client/:token/events` | `Step1.tsx` | Steps 1-2-3 event workflow |
| `/client/:token/changes` | `ChangesRequested` | Changes requested (static demo) |
| `/client/:token/esign` | `ESign` | E-signature (static demo) |
| `/client/:token/signed` | `PostSign` | Post-sign confirmation (static demo) |
| `/client/:token/done` | `AllSubmitted` | Submission complete |

### End-to-End Client Flow

```mermaid
flowchart TD
    EMAIL[Client receives email] -->|Clicks portal link| LANDING[Landing Page<br/>/client/:token]
    LANDING -->|"GET /portal/:token"| LOAD[Load booking, events, items, property, sections]

    LOAD --> CHOICE{Choose path}
    CHOICE -->|Upload document| UPLOAD[Upload File]
    CHOICE -->|Fill manually| FORM[Start Form → Step 1]

    UPLOAD -->|"POST /portal/:token/upload"| ADLS_STORE[Store in ADLS<br/>Create extraction_job PENDING]
    ADLS_STORE -->|"POST /portal/:token/extract/:jobId"| EXTRACT[Trigger AI Extraction]
    EXTRACT --> POLL[Poll status<br/>GET .../extract/:jobId/status]
    POLL -->|COMPLETE| RESULTS[Show extraction results<br/>MATCHED / REVIEW / NOT_AVAILABLE]
    RESULTS -->|"POST .../extract/:jobId/apply"| APPLY[Apply to event items]
    APPLY --> STEP1[Navigate to Step 1]

    FORM --> STEP1

    STEP1[Step 1: Event Overview<br/>Read-only event cards] -->|Continue| STEP2[Step 2: Form Sections<br/>BEO fields + sidebar]
    STEP2 -->|Continue| STEP3[Step 3: Review & Confirm<br/>Summary + BEO Preview]
    STEP3 -->|Submit| DONE[All Submitted<br/>/client/:token/done]
```

### Step Details

**Step 1 — Event Overview**
- Displays all events for the booking (read-only cards)
- Shows event name, dates, room, setup time, status
- "Continue" moves to Step 2

**Step 2 — Event Details (Form + Sidebar)**
- Left: Form sections grouped by BEO section (Setup, Menu, Food, Audio Visual, Beverage, Additional Notes, Other)
- Sidebar tabs: BEO Preview | AI Upload | Source
- AI Upload in sidebar: additional file upload → extract → apply per event
- Source badges show item origin (delphi/ai/manual/review) with click-to-view history

**Step 3 — Review & Confirm**
- Summary of all sections with item counts
- Full BEO Preview (PDF-like, zoomable)
- Submit button navigates to `/done`

### Portal API Endpoints (all unauthenticated)

- `GET /api/booking-events/portal/{token}` — full portal payload
- `POST /api/booking-events/portal/{token}/upload` — upload file
- `POST /api/booking-events/portal/{token}/extract/{jobId}` — trigger extraction
- `GET /api/booking-events/portal/{token}/extract/{jobId}/status` — poll status + results
- `POST /api/booking-events/portal/{token}/extract/{jobId}/apply` — apply matched items

---

## 7. AI Document Extraction Pipeline

### Overview

The extraction pipeline takes an uploaded document and produces structured BEO line items by matching content against the property's item catalog.

### Execution Modes

| Mode | Condition | Behavior |
|------|-----------|----------|
| **In-process** (local dev) | `confserv_rlm` module importable | Runs synchronously, returns result |
| **K8 Executor** (deployed) | Module not importable | Fires lean payload to Logic App, returns immediately |

### Full Pipeline Flow

```mermaid
flowchart TD
    subgraph backend [Backend - Django]
        UP[Client uploads file] --> ADLS_UP[Upload to ADLS<br/>ConfServ/dev/portal-uploads/:bookingId/:uid_filename]
        ADLS_UP --> JOB[Insert confserv_extraction_job<br/>status=PENDING]
        JOB --> TRIGGER{Trigger mode?}
        TRIGGER -->|In-process| LOCAL[Load catalog from DB<br/>Run catalog_extract directly]
        TRIGGER -->|Deployed| K8[POST to Logic App<br/>Lean payload with IDs]
    end

    subgraph automation [Automation Container]
        K8 --> ENTRY[master.py → CatalogExtractFlow.main]
        ENTRY --> RESOLVE[Resolve file bytes<br/>from ADLS path]
        RESOLVE --> CONTEXT[Load context from DB:<br/>property_items, sections,<br/>rev_classes, events, booking_name]
        CONTEXT --> STATUS1[Update job: PARSING 10%]
    end

    subgraph pipeline [Document Processing]
        STATUS1 --> CLASSIFY[Classify document<br/>PDF/Excel/Word/MSG]
        CLASSIFY --> SPLIT[Split into segments<br/>by BEO number or headers]
        SPLIT --> GROUP[Group catalog items<br/>by inferred BEO section]
        GROUP --> GPT[Per-section GPT extraction<br/>gpt-4o-mini via pydantic-ai<br/>max 120 items per chunk<br/>5 concurrent sections]
        GPT --> MATCH[Validate matches:<br/>catalog_item_id exists?<br/>confidence >= 0.2?]
        MATCH --> EVENT[Event assignment:<br/>GPT returns event_index<br/>resolve to event ID]
    end

    subgraph persist [Persistence]
        EVENT --> STATUS2[Update job: MATCHING 70%]
        STATUS2 --> RESULTS[Insert confserv_extraction_result<br/>per matched/unmatched item]
        RESULTS --> COMPLETE[Update job: COMPLETE 100%<br/>result_json, sections_processed]
    end
```

### Catalog Item Grouping Logic

When `beo_section` is NULL on property items (common), the system infers section:

1. `revenue_classification` → mapped via `section_rev_classes` table
2. `item_category_name` → hardcoded category-to-section map
3. Fallback: `"Other"`

Priority for revenue class → section mapping: Food > Beverage > Setup > AV > other sections.

### K8 Executor Payload

```json
{
  "module": "confserv_rlm.catalog_extract_flow",
  "process": "main",
  "email_list": ["prabudeva@blueoceansp.ai"],
  "payload": {
    "extraction_job_id": 123,
    "mirror_booking_id": 59,
    "mirror_property_id": 40,
    "file_name": "event-agenda.pdf",
    "adls_file_path": "ConfServ/dev/portal-uploads/59/abc123_event-agenda.pdf",
    "session_token": "9ac14aa2ad88495b84517ee7380941f4",
    "is_prod": false,
    "trigger_type": "portal_upload",
    "triggered_by": "confserv-backend"
  }
}
```

### Apply Extraction (frontend → backend)

When the client reviews results and clicks "Continue to Full Form":

1. `POST /portal/{token}/extract/{jobId}/apply` with list of result IDs to accept
2. Backend iterates MATCHED and REVIEW items
3. **Deduplication check**: skip if same `item_name` + `beo_section` already exists for the event
4. Insert into `booking_mirror_event_item` with `source='ai'` or `source='review'`
5. `log_initial_values()` creates changelog baseline entries
6. Returns `{ applied_count, skipped_duplicates }`

### Extraction Job Statuses

`PENDING` → `PARSING` (10%) → `EXTRACTING` (25%) → `MATCHING` (70%) → `COMPLETE` (100%) | `FAILED`

### Extraction Result Match Statuses

| Status | Meaning |
|--------|---------|
| `MATCHED` | Confidence >= 0.7, catalog item found |
| `REVIEW` | Confidence 0.2–0.7, needs human review |
| `NOT_AVAILABLE` | Item not in property catalog |

---

## 8. Field-Level Versioning

### Source Tracking

Every `booking_mirror_event_item` row has a `source` column:

| Source | Meaning |
|--------|---------|
| `delphi` | Pulled from Salesforce/Delphi sync |
| `ai` | Created by AI extraction (confidence >= 0.7) |
| `review` | Created by AI extraction (needs review, confidence 0.2–0.7) |
| `manual` | Edited/created by admin via PATCH endpoint |

### Changelog Table

`confserv_event_item_changelog` tracks every field-level change:

| Column | Purpose |
|--------|---------|
| `event_item_id` | FK to the item row |
| `mirror_booking_id` | FK to booking (for bulk queries) |
| `field_name` | Which field changed (from TRACKED_FIELDS set) |
| `old_value` | Previous value (NULL for initial) |
| `new_value` | New value |
| `changed_by` | Source: delphi, ai, manual, review, system |
| `changed_by_name` | Human-readable: "Delphi Sync", "AI Extraction", user name |
| `changed_at` | UTC timestamp |

### Tracked Fields (25 fields)

`item_name`, `beo_section`, `beo_section_sort_order`, `description`, `rich_description`, `item_type`, `actual_quantity`, `booked_quantity`, `serving_unit`, `unit_price`, `sold_by_unit`, `revenue_classification`, `service_start_time`, `service_end_time`, `hide_quantity_on_beo`, `hide_price_on_beo`, `do_not_print_on_beo`, `sort_order`, `booked_ext_price`, `actual_ext_price`, `admin_charge`, `gratuity`, `sales_discount`, `display_on_beo`

### Write Paths That Log Changes

| Path | Source | Function |
|------|--------|----------|
| Delphi daily pull | `delphi` | `log_initial_values()` on insert |
| AI extraction apply | `ai` / `review` | `log_initial_values()` on insert |
| Admin manual edit | `manual` | `log_field_changes()` comparing old vs new |

### Admin UI Integration

- **Versions Tab**: Groups changelog entries into "versions" by timestamp clusters
- **Activity Tab**: Filters by source type, displays as timeline
- **Source Badges**: Colored badges on event items (clickable → field history panel)

---

## 9. Email Communication Flow

### Outbound Email (Initiation)

```mermaid
sequenceDiagram
    participant Admin
    participant Backend
    participant LogicApp as Logic App (Email)
    participant Client

    Admin->>Backend: POST /jobs/:id/initiate<br/>{recipient, subject, body_html}
    Backend->>Backend: Validate job status (PENDING/FAILED)
    Backend->>Backend: Set session_link if null
    Backend->>LogicApp: POST email payload<br/>{to, subject, html, specialSender: "highgate"}
    LogicApp->>Client: Send email with portal link
    Backend->>Backend: Update job → INITIATED
    Backend->>Backend: Insert confserv_booking_email<br/>direction=OUTBOUND, status=SENT
    Backend-->>Admin: 200 OK
```

### Email Table Schema

| Column | Purpose |
|--------|---------|
| `job_id` | FK to confserv_booking_job |
| `direction` | `OUTBOUND` or `INBOUND` |
| `sender` | Sender email address |
| `recipients` | JSON array of recipients |
| `subject` | Email subject |
| `body_html` | Full HTML body |
| `status` | `SENT`, `DELIVERED`, `FAILED`, `DRAFT` |
| `message_id` | External message ID for threading |
| `in_reply_to` | Self-FK for reply chains |
| `attachments` | JSON array of attachment metadata |

### Current Limitations

- **Inbound email capture**: Schema supports it (`direction=INBOUND`, `in_reply_to`), but no webhook/receiver is implemented in these repos
- **Email transport**: Uses Logic App HTTP POST, not Microsoft Graph API directly

---

## 10. Legacy RLM Pipeline (Still Present)

### Purpose

The original extraction approach used Delphi field mappings rather than property catalog matching.

### How It Differs from Catalog Extract

| Aspect | Legacy RLM | Catalog Extract (current) |
|--------|-----------|--------------------------|
| Context | `dbo.rlm_delphi_field_mapping` (compound keys) | `booking_mirror_property_item` + sections |
| Matching | Field-level mapping against Delphi attributes | Item-level matching against hotel catalog |
| Output | JSON file only | DB (extraction_job + results) + JSON |
| Entry | `flow.confserv_rlm.rlm_adls_extract` (default) | `flow.confserv_rlm.catalog_extract_flow` |

### Legacy is still the default flow

`config.py` defaults: `FLOW_DEFAULT_MODULE = "flow.confserv_rlm.rlm_adls_extract"`. The catalog flow must be explicitly specified via module parameter.

---

## 11. Complete API Endpoint Map

### Backend Router Groups (mounted at `/api/`)

| Prefix | Module | Auth | Purpose |
|--------|--------|------|---------|
| `/user` | `user/api.py` | JWT | Login, logout, user info, portal access CRUD |
| `/booking-events` | `booking_mirror/api/routes.py` | Mixed | Mirror reads, Delphi syncs, jobs, email, portal |
| `/internal/rlm_delphi_field_mapping` | `rlm_delphi/api.py` | JWT | Delphi field mapping CRUD |
| `/internal/ddl-tables` | `internal_ddl/api.py` | JWT | Generic table browser/editor |
| `/auth/login`, `/auth/callback` | `user/msal_views.py` | Public | MSAL SSO flow |

### Portal Endpoints (no auth, token in path)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/portal/{token}` | Full booking payload |
| POST | `/portal/{token}/upload` | Upload document |
| POST | `/portal/{token}/extract/{jobId}` | Trigger AI extraction |
| GET | `/portal/{token}/extract/{jobId}/status` | Poll extraction status + results |
| POST | `/portal/{token}/extract/{jobId}/apply` | Apply matched items to DB |

### Admin Endpoints (JWT auth)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/jobs/queue` | Job queue with booking/property info |
| GET | `/jobs/{id}` | Single job detail |
| PATCH | `/jobs/{id}` | Update job status |
| POST | `/jobs/{id}/ensure-session-link` | Create session token |
| POST | `/jobs/{id}/initiate` | Send email, set INITIATED |
| GET | `/jobs/{id}/emails` | Email thread for job |
| GET | `/bookings/full` | All bookings with detail |
| GET | `/bookings/{id}` | Single booking |
| GET | `/bookings/{id}/events` | Events for booking |
| GET | `/bookings/{id}/event-items` | Items for booking |
| GET | `/bookings/{id}/changelog` | Changelog for booking |
| PATCH | `/event-items/{id}` | Manual edit (source=manual) |
| GET | `/event-items/{id}/changelog` | Item field history |
| POST | `/bookings/sync-today` | Trigger Delphi pull |
| POST | `/properties/sync-workbook` | Bulk property sync |
| POST | `/properties/{id}/pull-templates` | Per-property enrichment |

---

## 12. Gaps and Future Work

### Identified Gaps

| # | Gap | Current State | Impact |
|---|-----|---------------|--------|
| 1 | **Form submission endpoint** | No dedicated POST for client manual field fills | Client form fills don't persist to DB directly |
| 2 | **Inbound email capture** | Schema ready (direction, in_reply_to) but no webhook | Can't receive/log client replies |
| 3 | **Auto job status progression** | Only PENDING→INITIATED is automatic | ENGAGED/URGENT must be set manually |
| 4 | **Changes Requested flow** | Static demo UI, no backend | Can't request changes from client |
| 5 | **E-Sign flow** | Static demo UI, no backend | No real e-signature integration |
| 6 | **Daily cron scheduling** | No in-repo scheduler | Relies on external Logic App / K8s CronJob |
| 7 | **Proposal document generation** | Not implemented | "Initiate" sends email only, no BEO/proposal PDF |
| 8 | **Client notification of changes** | No push/webhook to client | Client must re-visit portal to see updates |

### What Works End-to-End Today

1. Property setup (admin triggers sync)
2. Booking pull from Delphi (via authenticated API call)
3. Admin review of bookings in inbox/workspace
4. Initiation email with portal link
5. Client upload → AI extraction → apply items
6. Field-level versioning and source tracking
7. Admin manual edits with changelog
8. Deployed mode: K8 executor via Logic App for AI extraction

---

## 13. Example: Hotel Bradeau End-to-End

Using "Hotel Bradeau" (property in confserv_property) as a concrete example:

1. **Setup**: Admin runs workbook sync → Bradeau appears in `confserv_property`. Runs pull-templates → 514 catalog items loaded into `booking_mirror_property_item`

2. **Daily Pull**: External cron calls sync-today for Bradeau → "BoomPop for GiddyUp" booking (Definite) appears in `booking_mirror_booking`. 3 events created. `confserv_booking_job` row created (PENDING)

3. **Admin Review**: Conference services person sees "BoomPop for GiddyUp" in inbox (PENDING). Clicks into workspace, reviews events and existing items from Delphi

4. **Initiation**: Clicks Initiate → modal pre-fills client email → sends portal link → status INITIATED

5. **Client Upload**: Client opens link → uploads event agenda PDF → system extracts items by matching against Bradeau's 514 catalog items → groups by BEO section (Food, Beverage, Setup, AV) → assigns to correct event by timeline

6. **Apply**: Client reviews matches → clicks Continue → items inserted into `booking_mirror_event_item` with `source='ai'`

7. **Admin Sees**: Versions tab shows changelog, Activity tab shows AI entries, source badges on items

---

## References

### Backend Files

- `conference_services/booking_mirror/api/routes.py` — main CRUD endpoints
- `conference_services/booking_mirror/api/email_routes.py` — job routes + initiation + portal
- `conference_services/booking_mirror/api/extraction_routes.py` — upload, extract, apply
- `conference_services/booking_mirror/persistence/tables.py` — table name constants
- `conference_services/booking_mirror/persistence/mirror_writes.py` — insert/delete logic
- `conference_services/booking_mirror/persistence/changelog_persistence.py` — changelog helpers
- `conference_services/booking_mirror/delphi_workbook_sync/booking_pull_sync.py` — Delphi SOQL pull
- `conference_services/booking_mirror/delphi_workbook_sync/property_sync.py` — property enrichment
- `conference_services/booking_mirror/job/constants.py` — job status enum
- `common_utils/email_helper.py` — Logic App email sender

### Frontend Files

- `src/App.tsx` — route definitions
- `src/services/bookingEventsApi.ts` — all RTK Query endpoints
- `src/pages/client/Landing.tsx` — portal landing + upload
- `src/pages/client/Step1.tsx` — 3-step event workflow
- `src/pages/client/AllSubmitted.tsx` — submission complete
- `src/components/shared/BookingWorkspace.tsx` — admin booking detail
- `src/components/shared/ConfServInbox.tsx` — admin job queue
- `src/components/shared/InitiateModal.tsx` — email compose + send

### Automation Files

- `master.py` — CLI entry point
- `flow/confserv_rlm/catalog_extract_flow.py` — catalog extraction orchestrator
- `confserv_rlm/catalog_extractor.py` — GPT extraction logic
- `confserv_rlm/catalog_prompts.py` — prompt templates
- `confserv_rlm/event_matcher.py` — event assignment
- `confserv_rlm/document/classifier.py` — document type detection
- `confserv_rlm/document/splitter.py` — segment extraction
- `confserv_rlm/db_catalog_loader.py` — direct DB access for context
- `config.py` — Key Vault, ADLS, OpenAI config

### Database

- `.knowledge_confserv/database/confserv_create_tables.sql` — complete DDL
- `.knowledge_confserv/database/confserv_dbdiagram.dbml` — visual model
