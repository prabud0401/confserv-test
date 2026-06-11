# Software Requirements Specification — Hotel Bardo Event Portal

| Field | Value |
|-------|-------|
| **Project** | Highgate Conference Services (ConfServ) — Hotel Bardo Pilot |
| **Document** | SRS — Event Portal (customer journey + staff handoff) |
| **Version** | 1.0.0-draft |
| **Date** | 2026-06-04 |
| **Authors** | Blue Ocean SP (Prabudeva Udayasooriyan, Barath R. Bangalore) |
| **Status** | Draft for stakeholder sign-off |

### Stakeholder sign-off

| Name | Role | Sign-off | Date |
|------|------|----------|------|
| Larissa Szynski | Stay Bardo — email / customer template | ☐ Pending | |
| Ileana Gaskill | Highgate — Delphi fields & API | ☐ Pending | |
| Prabudeva Udayasooriyan | Engineering lead | ☐ Pending | |
| Barath R. Bangalore | Product / architecture | ☐ Pending | |

---

## 1. Project Overview

### 1.1 What ConfServ is

ConfServ is Highgate’s conference-services operations platform. It mirrors booking data from Delphi (Salesforce NIHRM), lets Highgate staff initiate a tokenized **Event Portal** for event contacts, and lets customers upload documents, run AI catalog extraction, and edit event line items. Staff review changes via an admin workspace with field-level changelog.

**End-to-end today (built):** property/catalog sync → daily booking pull → admin inbox → initiate email (Logic App) → client portal (`/client/:sessionToken`) → upload/extract/apply items → admin changelog review.

**Not built today (this SRS specs):** formal “submit all” for manual form completion, cutoff/guarantee dates in mirror, event schedule presentation per pilot UX, reminder emails, staff notification on submission, approval-gated Delphi write-back.

### 1.2 Hotel Bardo pilot scope

| In scope | Out of scope (see §12) |
|----------|-------------------------|
| Event Portal naming and single initiate email | Other Highgate properties (rollout later) |
| Manual initiate by CS staff; bookings **≥ 7 days** before arrival | E-sign, changes-requested backend |
| `event_cutoff_date` / `final_guarantee_date` (manual per booking) | Auto-initiate on Delphi status change |
| Portal link at **top** of email | Delphi merge-tool add-in |
| Event schedule display (non-popup) | Inbound email webhook |
| Submit → staff approval → Delphi write-back | Admin BEO approval (already separate) |

### 1.3 Product decisions absorbed inline (Pilot #3, 2026-06-03)

- Portal product name: **Event Portal** (Ileana to confirm Highgate-wide with Adi).
- **One** initiate email only; portal link at **top** of body.
- Bookings **&lt; 7 days** out: managed internally — **no** portal initiate.
- **Event cutoff date** and **final guarantee date** are **manual per booking** in Delphi — not derived from arrival. Rationale: hotels and groups negotiate 7 / 14 / 21 / 30-day F&B deadlines and varying guarantee windows; auto-calculation would violate negotiated terms.
- Contracted event schedule (≈2 pages) **cannot** live in a modal popup; requires dedicated portal surface (§6 FR-PORTAL-DETAIL).

### 1.4 Product decisions absorbed inline (Pilot #2, 2026-05-26)

- **Guided step UX preferred** — Larissa agreed customers see a step flow (setup → menu/food → AV). However, the Step1/2/3 wizard was later **archived**; replaced by a single-page workspace with event selector. The principle survives: customer-facing sections follow the logical order Food → Beverage → Setup → AV → Additional Notes/Other.
- **Customer-facing catalog = curated active menu only** — customers pick from the hotel's active property items (`booking_mirror_property_item` where `is_active = 1`). Inactive/internal-only rows are hidden. Custom requests go in notes fields; CS negotiates (e.g. "Chinese buffet" → "Vietnamese noodle station").
- **Show External / Show Internal flags** — dual visibility per catalog item (`PropertyCatalogItemConfigRow.show_external` / `show_internal`) and per section (`PropertyCatalogSectionConfigRow.show_external` / `show_internal`). Portal customers see only items where `show_external = true`; staff workspace shows all.
- **Section display order** confirmed: Food → Beverage → Setup → AV → Additional Notes/Other. Billing, event notes, function room rental below the fold. Managed via `PropertyCatalogSectionConfigRow.sort_order` per property.
- **Guest counts** — Expected (`expected_attendance`) pulled from Delphi (read-only in portal). Guaranteed (`guaranteed_attendance`) editable by customer. Set count (`event_set`) pulled from Delphi (read-only) — shown at event header.
- **BEO creation/numbering stays in Delphi** — portal pushes item selections; CS assigns BEO numbers in Delphi. Portal does not create BEOs.
- **Catalog cleanup (Hotel Bardo)** — ~1,800 Setup items; Larissa marks column F Keep/Remove in Excel; inactive in Delphi means hidden but **not deleted**. Cleanup order: Setup first → Food → Beverage → AV.

---

## 2. Current System State

### 2.1 Built and working

| Capability | Components / endpoints |
|------------|----------------------|
| Delphi pull | `POST /api/booking-events/bookings/sync-today`, mirror tables |
| Booking job + session link | `confserv_booking_job`, `POST /jobs/{id}/initiate` |
| Initiate email | Logic App via `EmailHandler`, template `email_initiate_client` |
| Client portal route | `GET /api/booking-events/portal/{session_token}`, FE `/client/:sessionToken` |
| Portal UI | `ClientPortalPage.tsx` → `BookingEventsWorkspaceView` (Step1/2/3 **archived**) |
| OTP gate (optional) | `email_initiate_client.requires_otp`, `POST /portal/{token}/verify-otp` |
| Item CRUD (portal) | `POST/PATCH/DELETE /portal/{token}/event-items*` |
| AI extraction | upload → extract → 3-panel review → apply (`source='ai'`) |
| Changelog / accept | `confserv_event_item_changelog`, accept/reject flows |
| Admin workspace | `BookingWorkspace.tsx`, `ConfServInbox.tsx`, `InitiateModal.tsx` |

### 2.2 Partially built (UI only)

| Feature | State |
|---------|--------|
| Changes requested | Static demo — no API |
| E-sign | Static demo — no API |
| Post-sign confirmation | Static demo — no API |

### 2.3 Missing (this SRS designs)

1. `POST /portal/{token}/submit` and `POST /portal/{token}/submit-final`
2. Delphi write-back after approved submission
3. Mirror columns `event_cutoff_date`, `final_guarantee_date` + SOQL pull
4. Portal display/enforcement of cutoff dates
5. Event schedule dedicated view (events grid + optional BEO PDF)
6. Reminder email automation
7. Staff notification on customer submission
8. Submission staging / job status extension (e.g. `SUBMITTED`, `CHANGES_REQUESTED`)

### 2.4 Code vs. knowledge-base conflicts

See **§13 Conflicts Found**.

---

## 3. System Architecture

### 3.0 TypeScript types (frontend source of truth)

All data shapes live in `src/types/bookingMirror.ts` and `src/types/bookingJob.ts`. Key types used in portal:

| Type | File | Usage |
|------|------|-------|
| `BookingMirrorFullRow` | `bookingMirror.ts` | Booking header in portal |
| `BookingEventRow` | same | Event schedule rows |
| `BookingEventItemFullRow` | same | Line items (editable) |
| `ConfservPropertyRow` | same | Property display (name, address, timezone) |
| `DocumentSectionRow` | same | BEO section catalogue for grouping |
| `BEODocumentRow` | same | BEO document headers |
| `PortalJobContext` | same | `{ id, status, assigned_email, assigned_display_name }` |
| `PortalGateResponse` | same | OTP gate shape |
| `PortalData` | `PortalContext.tsx` | Assembled context: booking + events + items + property + sections + sessionToken + job |
| `BookingJobRow` | `bookingJob.ts` | Admin job row |
| `BookingJobEnriched` | same | Inbox enriched row |

Portal context (`PortalContext.tsx`) derives:
- `itemsByEvent: Map<number, BookingEventItemFullRow[]>` — items keyed by `mirror_event_id`
- `eventDays: string[]` — unique `start_date` values sorted ascending
- `clientFirstName`, `hotelName`, `hotelCity`, `coordinatorName` — display strings from booking/property

### 3.1 Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, TypeScript, RTK Query |
| Backend | Django 5, Django Ninja, Azure SQL (`[confserv]`) |
| Automation | Python 3.11, OpenAI GPT-4o-mini, K8s job via Logic App |
| Email | Azure Logic App (`EMAIL_LOGIC_APP_URL`) |
| Files | ADLS `hgconfserv`, path `ConfServ/{env}/portal-uploads/...` |
| CRM | Salesforce NIHRM (Delphi API) |

### 3.2 Deployment

| Env | Frontend | API |
|-----|----------|-----|
| Dev | `https://highgate-conference-services.blueoceansp.dev` | Same-origin `/api/` |
| Prod | `https://highgate-conference-services.blueoceansp.ai` | Same-origin `/api/` |

K8s namespace: `ns-highgate-conf-serv`. Secrets via Key Vault `kv-bluocn-cstmr-prod`.

### 3.3 Data flow (target state — this phase)

```
Delphi (read) → booking_mirror_* + confserv_booking_job
       ↓
Staff initiate → Logic App email → Customer token URL
       ↓
Portal: view schedule → edit items / extract → submit-final
       ↓
confserv_portal_submission [NEW] + job.status = SUBMITTED
       ↓
Staff approve → Delphi write (EventItem / Booking fields) + changelog
       ↓
Customer confirmation email + job.status = CONFIRMED
```

### 3.4 What changes vs. stays

| Stays | Changes |
|-------|---------|
| Token auth, extraction pipeline, mirror pull | New submit APIs, submission table, job statuses |
| `BookingEventsWorkspaceView` shell | Cutoff banners, schedule panel, submit CTA |
| Logic App email transport | New templates: reminder, submission confirm, staff alert |

---

## 4. User Roles & Access Model

### 4.1 Customer (event contact)

| Aspect | Specification |
|--------|----------------|
| Identity | No login; `session_link` token on `confserv_booking_job` (hex 16–64 chars) |
| Scope | **One mirror booking per token** (current `PortalBookingOut`); cannot access other bookings |
| Auth | Optional OTP per `email_initiate_client.requires_otp` |
| Can do | View booking/events/items, upload/extract, CRUD event items, submit (new) |
| Cannot do | See other customers’ data, admin routes, initiate email |

### 4.2 Highgate Conference Services staff

| Aspect | Specification |
|--------|----------------|
| Identity | JWT (MSAL SSO) |
| Permissions | `cs.bookings`, workspace routes |
| Can do | Inbox, initiate, review submission, approve/reject, request changes (new), manual Delphi sync |
| Cannot do | Impersonate customer token without `session_link` |

### 4.3 CS Admin (portal admin)

| Aspect | Specification |
|--------|----------------|
| Identity | JWT |
| Permissions | `manage.users`, property setup, outbound email templates |
| Can do | Property/catalog sync, template edit, user access |
| Cannot do | Bypass approval write-back without `cs.bookings` approve action (audit) |

### 4.4 Ileana / Delphi authority

Not a portal user. Owns Salesforce field creation (`event_cutoff_date`, `final_guarantee_date` API names), SOQL field availability, Chatter hotel comms.

---

## 5. Functional Requirements

Format: **FR-XXX** | Description | Acceptance criteria | Dependencies | Priority

---

### FR-EMAIL — Email initiation

**FR-EMAIL-01 | Initiate trigger**

Description: Initiate email is sent **manually** by CS staff from admin workspace when booking is eligible.

Rationale: No automated cron or Delphi trigger exists in code; pilot needs human judgment for &lt;7-day exclusions and relationship management. Auto-initiate is a future enhancement.

Acceptance criteria:
- Staff with `cs.bookings` opens `InitiateModal`, sends to `booking_contact_email` (override via `CLIENT_EMAIL_OVERRIDE` in dev).
- Bookings with `arrival_date` &lt; 7 days from UTC today: UI shows warning; send disabled unless `cs.bookings.override_short_lead` [NEW permission] (optional).
- Job status `PENDING` or `FAILED` only; on success → `INITIATED`, `session_link` set.

Dependencies: Existing `POST /jobs/{job_id}/initiate`.  
Priority: **P1**

**FR-EMAIL-02 | Email structure**

Description: Single email; **portal URL first** (above fold), then body merge content, then schedule summary table.

Portal URL: `{FRONTEND_URL}/client/{session_token}`.

Acceptance criteria: Template `email_initiate_client` renders `{portal_url}` in first HTML block; mobile-responsive (Larissa requirement).

Priority: **P1**

**FR-EMAIL-03 | Merge fields**

| Placeholder | Source column | SF API (when synced) |
|-------------|---------------|----------------------|
| `{portal_url}` | `confserv_booking_job.session_link` | — |
| `{booking_name}` | `booking_mirror_booking.booking_name` | `Name` |
| `{account_name}` | `booking_mirror_booking.account_name` | Account |
| `{arrival_date}` | `booking_mirror_booking.arrival_date` | `nihrm__ArrivalDate__c` |
| `{departure_date}` | `booking_mirror_booking.departure_date` | `nihrm__DepartureDate__c` |
| `{booking_contact_name}` | `booking_mirror_booking.booking_contact_name` | Contact |
| `{service_manager_name}` | `booking_mirror_booking.service_manager_name` | Service Manager |
| `{property_name}` | via `confserv_property.property_name` | Location |
| `{event_cutoff_date}` | `booking_mirror_booking.event_cutoff_date` [NEW] | `nihrm__Event_Cutoff_Date__c` [ASSUMPTION — confirm with: Ileana] |
| `{final_guarantee_date}` | `booking_mirror_booking.final_guarantee_date` [NEW] | `nihrm__Final_Guarantee_Date__c` [ASSUMPTION — confirm with: Ileana] |
| `{group_rooms_name}` | **Gap** — use `booking_name` fallback in template until field exists | TBD |

**FR-EMAIL-04 | Reminder emails**

Description: Up to **two** automated reminders per booking job after initiate.

| # | Trigger | Template key [NEW] |
|---|---------|-------------------|
| R1 | 7 calendar days before `event_cutoff_date` (if set) | `email_portal_reminder_cutoff` |
| R2 | 1 calendar day before `final_guarantee_date` (if set) | `email_portal_reminder_guarantee` |

Rationale: Balances nagging vs. missed deadlines; aligns with manual negotiated dates.

Skip send if: job already `SUBMITTED`/`CONFIRMED`, or customer submitted (see EC-20).

Implementation: Azure Logic App daily scheduler calling `POST /jobs/{id}/send-reminder` [NEW] with internal auth — **not** in-repo cron today.

Priority: **P2**

---

### FR-PORTAL-LIST — Portal list view

**Note:** Current portal loads **one booking** per token. Multi-booking list is **phase 1.1** [ASSUMPTION — confirm with: Larissa, Ileana].

**FR-PORTAL-LIST-01 | Booking header**

Description: Customer sees booking summary header in `ClientPortalPage` (property, contact, dates).

Acceptance criteria: Displays `booking_name`, `arrival_date`, `departure_date`, `property_name`, cutoff dates when non-null (styled alert if within 14 days).

Priority: **P1**

**FR-PORTAL-LIST-02 | Cutoff prominence**

Description: When `event_cutoff_date` or `final_guarantee_date` present, show banner: label, date, days remaining; red if past cutoff (warn mode per FR-FORM-03).

Priority: **P1**

---

### FR-PORTAL-DETAIL — Schedule & detail

**FR-PORTAL-DETAIL-01 | Event schedule display**

Description: **Dedicated schedule panel** (not modal): read-only table from `booking_mirror_booking_event` columns: `event_name`, `start_date`, `start_time_12_hour`, `end_time_12_hour`, `function_room_name`, `function_room_setup_name`, `expected_attendance`, `guaranteed_attendance`, `event_status`.

Optional: link to BEO PDF when `booking_mirror_beo_document.adls_file_path` populated (future: pull PDF to ADLS).

Rationale: Two-page contract cannot fit popup (Barath/Larissa, 2026-06-03).

Acceptance criteria: Panel always visible above item workspace on desktop; collapsible accordion on mobile.

Priority: **P1**

**FR-PORTAL-DETAIL-02 | Read-only vs editable**

| Data | Editable by customer | Notes |
|------|---------------------|-------|
| Booking header (all fields) | No | Delphi-owned |
| Event schedule rows | No | Delphi-owned |
| `expected_attendance` | No | Pulled from Delphi |
| `guaranteed_attendance` | **Yes** | Customer editable (2026-05-26 decision) |
| `event_set` | No | Display at event header |
| `booking_mirror_event_item` rows | Yes | CRUD + extract; see §10.3 for per-field detail |
| Cutoff/guarantee dates | No | Banner display only |

Priority: **P1**

---

### FR-FORM — Event details form

**FR-FORM-01 | Multi-event structure**

Description: **One workspace with event selector** (tabs or left rail) — each event shows its items filtered by `mirror_event_id`.

Rationale: Matches `BookingEventsWorkspaceView`; separate pages per event add navigation cost for 8+ event conferences.

[ASSUMPTION — confirm with: Barath]

Priority: **P1**

**FR-FORM-02 | Field grouping + catalog visibility**

Items grouped by `beo_section` (Food, Beverage, Setup, AV, etc.) using `PropertyCatalogSectionConfigRow.sort_order` from property config.

Display order (confirmed 2026-05-26): Food → Beverage → Setup → AV → Additional Notes/Other.

**Catalog visibility rules (portal customer view):**
- Sections: only where `PropertyCatalogSectionConfigRow.show_external = true` and `disabled = false`.
- Items: only where `PropertyCatalogItemConfigRow.show_external = true` and `disabled = false`, and `booking_mirror_property_item.is_active = true`.
- Staff workspace shows all items regardless of `show_external`.

Manual creates: `source='manual'` on insert (portal routes already set via changelog path).

Dependencies: `GET /properties/{id}/catalog-config`, `PropertyCatalogConfigState` type.

Priority: **P1**

**FR-FORM-03 | Cutoff enforcement**

| Condition | Behavior |
|-----------|----------|
| Before `event_cutoff_date` | Full edit |
| After `event_cutoff_date`, before `final_guarantee_date` | **Warn** banner; allow edit and submit with checkbox “I confirm late submission” |
| After `final_guarantee_date` | **Block** `submit-final`; read-only portal except staff-issued `request-changes` reopen |

Rationale: F&B deadline is soft-negotiable; final guarantee is hard operational cutoff (Ileana: typically 72h before event).

[ASSUMPTION — confirm with: Larissa, Ileana]

Priority: **P1**

**FR-FORM-04 | Save draft**

Description: **Implicit draft** — every portal item CRUD persists immediately to `booking_mirror_event_item` (no separate draft table).

Rationale: APIs already persist; customers closing browser lose only unsubmitted *workflow* state, not saved rows.

On return: same token reloads current DB state.

Priority: **P1**

---

### FR-EXTRACTION — AI extraction (as-is + pilot notes)

Document existing flow per `extraction_routes.py`: upload (10MB max; pdf, docx, xlsx, xls, doc, csv, msg) → K8/inline extract → 3-panel UI (`ExtractionThreePanelView`, `ExtractionSourcePanel`, `ExtractionMappingPanel`, `ExtractionItemsPanel`).

**FR-EXTRACTION-01**: Hotel Bardo may upload **event agenda / BEO PDF** as extraction input; event mapper assigns items to `booking_mirror_booking_event.id`.

No change to OpenAI model in this phase.

Priority: **P2** (existing P1 for parity)

---

### FR-SUBMIT — Submission

**FR-SUBMIT-01 | Submit endpoint**

```
POST /api/booking-events/portal/{session_token}/submit
Auth: none (token)
Request: { "notes": string | null }
Response: { "ok": true, "submission_id": int, "submitted_at": string }
Side effects:
  - Insert confserv_portal_submission [NEW]
  - Set confserv_booking_job.status = 'SUBMITTED' [NEW status]
  - Idempotent: second call returns 409 if already SUBMITTED
Errors: 400 empty booking validation; 403 cutoff blocked; 404 bad token
```

**FR-SUBMIT-02 | Validation before submit**

- At least one event on booking (`event_count >= 1`) — else 400 (EC-04).
- If all items empty quantities and no rows: warn modal; allow submit only with confirm (EC-19).
- OTP verified if required.

**FR-SUBMIT-03 | Customer confirmation**

Description: Send `email_portal_submission_confirm` [NEW] to `booking_contact_email` with summary + read-only portal link.

Priority: **P1**

---

### FR-APPROVAL — Staff review

**FR-APPROVAL-01 | Notification**

On `submit-final` or `submit`: create `confserv_notification` (type `portal_submission_received`) + email to assigned external user / service manager email.

[ASSUMPTION — confirm with: Larissa] Both in-app and email.

**FR-APPROVAL-02 | Review UI**

Staff sees diff summary: changelog since job `INITIATED`, extraction-sourced vs manual items, cutoff flags.

**FR-APPROVAL-03 | Approve**

```
PATCH /api/booking-events/jobs/{job_id}/approve-submission
Auth: JWT cs.bookings
Response: { "ok": true, "writeback": { "items_written": int, "errors": [] } }
Side effects: Delphi write-back (FR-DELPHI-WRITEBACK), job.status = CONFIRMED
```

**FR-APPROVAL-04 | Request changes**

```
PATCH /api/booking-events/jobs/{job_id}/request-changes
Body: { "message": string }
Side effects: job.status = REVISED, email to customer with same portal link, portal edit unlocked
```

Re-submit cycles: **unlimited**; each cycle increments `confserv_portal_submission.revision_number`.

[ASSUMPTION — confirm with: Barath]

Priority: **P1**

---

### FR-DELPHI-WRITEBACK — Write-back

**FR-DELPHI-WRITEBACK-01 | Objects**

| Object | Operation |
|--------|-----------|
| `nihrm__EventItem__c` | Update quantities, descriptions, times for changed mirror rows with `salesforce_id` |
| `nihrm__BookingEvent__c` | Update attendance fields if edited |
| `nihrm__Booking__c` | No write in pilot except future cutoff fields if customer-editable (not in pilot) |

**FR-DELPHI-WRITEBACK-02 | Partial failure (EC-10)**

On partial failure: transaction log per item; job stays `SUBMITTED` with `writeback_status='PARTIAL'` [NEW column]; staff UI lists failed SF IDs; retry button calls `POST /jobs/{id}/retry-writeback` [NEW].

Priority: **P1**

---

## 6. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-SEC-01 | Token cannot enumerate other bookings; validate `session_link` → single `mirror_booking_id` |
| NFR-SEC-02 | Portal responses exclude other tenants’ PII |
| NFR-PERF-01 | `GET /portal/{token}` &lt; 2s P95 on prod |
| NFR-PERF-02 | Extraction complete &lt; 3 min P95 (K8 path) |
| NFR-MOB-01 | Portal usable on 375px width; schedule accordion; sticky submit bar |
| NFR-AVAIL-01 | Cutoff enforcement uses server UTC dates; display property timezone [NEW] `confserv_property.property_timezone` |

---

## 7. Data Model Changes

### 7.1 `booking_mirror_booking`

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `event_cutoff_date` [NEW] | DATE | YES | NULL | From Delphi; manual per booking |
| `final_guarantee_date` [NEW] | DATE | YES | NULL | From Delphi; manual per booking |

Migration: `database/migrations/2026-06-XX_booking_cutoff_dates.sql`

### 7.2 `confserv_booking_job.status`

Extend CHECK constraint:

Existing: `PENDING`, `INITIATED`, `REVISED`, `CONFIRMED`, `ENGAGED`, `URGENT`, `FAILED`

Add: `SUBMITTED`, `CHANGES_REQUESTED` [ASSUMPTION — map REVISED to customer-facing “changes requested” or add distinct status — confirm with: Prabudeva]

### 7.3 `confserv_portal_submission` [NEW]

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | BIGINT | NO | IDENTITY(1,1) | PK |
| `job_id` | BIGINT | NO | — | FK → confserv_booking_job(id) |
| `mirror_booking_id` | BIGINT | NO | — | Denorm for fast queries |
| `revision_number` | INT | NO | 1 | Increments on resubmit (EC-07) |
| `submitted_at` | DATETIME2(7) | NO | SYSUTCDATETIME() | Customer submit timestamp |
| `submitted_by_token` | NVARCHAR(128) | NO | — | Session token used |
| `customer_notes` | NVARCHAR(MAX) | YES | NULL | Free-text from submit form |
| `reviewed_at` | DATETIME2(7) | YES | NULL | When staff acted |
| `reviewed_by` | NVARCHAR(200) | YES | NULL | Staff email/name |
| `review_action` | NVARCHAR(20) | YES | NULL | `APPROVED` or `CHANGES_REQUESTED` |
| `writeback_status` | NVARCHAR(20) | YES | NULL | `COMPLETE` / `PARTIAL` / `FAILED` / `CHANGES_REQUESTED` |
| `writeback_detail_json` | NVARCHAR(MAX) | YES | NULL | Per-item write results |
| `created_at` | DATETIME2(7) | NO | SYSUTCDATETIME() | — |

Indexes: `IX_ps_job_id` on `(job_id, revision_number DESC)`

### 7.4 `confserv_reminder_schedule` [NEW] (optional P2)

Tracks R1/R2 sends per job to prevent duplicates (EC-20).

---

## 8. API Contract (new / changed)

Full existing portal API inventory is in backend `email_routes.py`, `extraction_routes.py` — unchanged unless noted.

### 8.0 Existing portal endpoint (document for completeness)

```
GET /api/booking-events/portal/{session_token}
Auth: none (token)
Response 200 (PortalBookingOut):
{
  "booking": BookingMirrorRowOut,          // all booking header fields
  "events": BookingEventRowOut[],          // schedule rows
  "items": BookingEventItemRowOut[],       // line items
  "property_detail": ConfservPropertyRowOut | null,
  "document_sections": DocumentSectionRowOut[],
  "job": {                                 // PortalJobContextOut
    "id": int,
    "status": str,                         // PENDING|INITIATED|SUBMITTED|...
    "assigned_email": str | null,
    "assigned_display_name": str | null
  } | null
}
Response 202 (PortalOtpRequiredOut):
{
  "otp_required": true,
  "message": "Enter the verification code sent to your email."
}
Errors: 404 invalid token
```

### 8.1 `GET /api/booking-events/portal/{session_token}/schedule` [NEW]

```
Auth: none (token)
Response 200 (PortalScheduleOut) [NEW schema]:
{
  "events": [
    {
      "id": int,
      "event_name": str,
      "start_date": str,
      "start_day_of_week": str | null,
      "start_time_12_hour": str | null,
      "end_time_12_hour": str | null,
      "end_date": str | null,
      "function_room_name": str | null,
      "function_room_setup_name": str | null,
      "event_set": str | null,
      "expected_attendance": int | null,
      "guaranteed_attendance": int | null,
      "event_status": str | null,
      "event_classification_name": str | null
    }
  ],
  "beo_documents": [
    {
      "id": int,
      "document_name": str | null,
      "beo_name": str | null,
      "event_date": str | null,
      "beo_status": str | null
    }
  ],
  "event_cutoff_date": str | null,         // DATE "2026-08-01" or null
  "final_guarantee_date": str | null        // DATE "2026-09-14" or null
}
Errors: 404 bad token
```

### 8.2 `POST /api/booking-events/portal/{session_token}/submit` [NEW]

```
Auth: none (token)
Request body (PortalSubmitIn) [NEW schema]:
{
  "customer_notes": str | null
}
Response 200 (PortalSubmitOut) [NEW schema]:
{
  "ok": true,
  "submission_id": int,
  "revision_number": int,
  "submitted_at": str,                     // ISO datetime
  "job_status": "SUBMITTED"
}
Side effects:
  - INSERT confserv_portal_submission row
  - UPDATE confserv_booking_job SET status = 'SUBMITTED'
  - Idempotent: second call returns 409 {"detail": "Already submitted"}
Errors:
  400 — no events on booking (EC-04), or empty form without confirm (EC-19)
  403 — past final_guarantee_date (EC-02)
  404 — bad token
  409 — already SUBMITTED/CONFIRMED
```

### 8.3 `POST /api/booking-events/portal/{session_token}/submit-final` [NEW]

Same handler as 8.2 but also triggers staff notification (in-app + email).

### 8.4 `PATCH /api/booking-events/jobs/{job_id}/approve-submission` [NEW]

```
Auth: JWT (cs.bookings)
Request body: {} (no body)
Response 200 (ApproveSubmissionOut) [NEW schema]:
{
  "ok": true,
  "job_id": int,
  "job_status": "CONFIRMED",
  "writeback": {
    "items_written": int,
    "items_failed": int,
    "failed_salesforce_ids": [str],
    "writeback_status": "COMPLETE" | "PARTIAL"
  }
}
Side effects:
  - Delphi write-back per FR-DELPHI-WRITEBACK
  - UPDATE confserv_booking_job SET status = 'CONFIRMED'
  - UPDATE confserv_portal_submission SET writeback_status, reviewed_at, reviewed_by
  - Send email_portal_submission_confirm to customer
Errors:
  404 — job not found
  409 — job not in SUBMITTED status (EC-09 concurrent approve)
```

### 8.5 `PATCH /api/booking-events/jobs/{job_id}/request-changes` [NEW]

```
Auth: JWT (cs.bookings)
Request body (RequestChangesIn) [NEW schema]:
{
  "message": str                            // staff message to customer
}
Response 200:
{
  "ok": true,
  "job_id": int,
  "job_status": "REVISED"
}
Side effects:
  - UPDATE confserv_booking_job SET status = 'REVISED'
  - UPDATE confserv_portal_submission SET reviewed_at, reviewed_by, writeback_status = 'CHANGES_REQUESTED'
  - Send email to customer with same portal link + staff message
  - Portal becomes editable again
```

### 8.6 `POST /api/booking-events/jobs/{job_id}/send-reminder` [NEW]

```
Auth: internal (Logic App scheduler token or JWT)
Request body (SendReminderIn) [NEW schema]:
{
  "reminder_type": "cutoff" | "guarantee"
}
Response 200:
{
  "ok": true,
  "email_id": int,
  "skipped": false
}
Response 200 (skipped):
{
  "ok": true,
  "email_id": null,
  "skipped": true,
  "reason": "already_submitted"
}
```

### 8.7 `POST /api/booking-events/jobs/{job_id}/retry-writeback` [NEW]

```
Auth: JWT (cs.bookings)
Response 200: same shape as 8.4
Side effects: re-attempts Delphi write for items with writeback_status = 'PARTIAL'
```

---

## 9. Integration Specifications

### 9.1 Delphi read (SOQL)

Update booking pull in `booking_pull_sync.py` to include:
- `nihrm__Event_Cutoff_Date__c` → `event_cutoff_date` [ASSUMPTION — confirm API name with: Ileana]
- `nihrm__Final_Guarantee_Date__c` → `final_guarantee_date`

### 9.2 Delphi write

Use existing `SalesforceService` composite updates; map from `booking_mirror_event_item` dirty changelog entries approved by staff.

### 9.3 Logic App email

Register templates in `confserv_notification_type`: `email_portal_reminder_cutoff`, `email_portal_reminder_guarantee`, `email_portal_submission_confirm`, `email_staff_submission_alert`.

### 9.4 OpenAI / extraction

No model change. Document: `catalog_extractor.py`, GPT-4o-mini, prompts in `catalog_prompts.py`.

---

## 10. Field Mapping Table (Rosetta Stone)

### 10.1 Booking-level fields (read-only in portal)

TS type: `BookingMirrorFullRow`

| Portal label | DB column | Table | SF API name | Email placeholder | Editable |
|--------------|-----------|-------|-------------|-------------------|----------|
| Booking name | `booking_name` | `booking_mirror_booking` | `Name` | `{booking_name}` | No |
| Arrival date | `arrival_date` | same | `nihrm__ArrivalDate__c` | `{arrival_date}` | No |
| Departure date | `departure_date` | same | `nihrm__DepartureDate__c` | `{departure_date}` | No |
| Account name | `account_name` | same | `Account.Name` | `{account_name}` | No |
| Contact name | `booking_contact_name` | same | Contact fields | `{booking_contact_name}` | No |
| Contact email | `booking_contact_email` | same | Contact email | (recipient) | No |
| Contact phone | `booking_contact_phone` | same | Contact phone | — | No |
| Contact street | `booking_contact_street` | same | Contact street | — | No |
| Contact city | `booking_contact_city` | same | Contact city | — | No |
| Contact state | `booking_contact_state` | same | Contact state | — | No |
| Contact postal | `booking_contact_postal_code` | same | Contact postal | — | No |
| Contact country | `booking_contact_country` | same | Contact country | — | No |
| Service manager | `service_manager_name` | same | SM lookup | `{service_manager_name}` | No |
| Onsite contact | `onsite_contact_name` | same | `nihrm__On_Site_Contact__r.Name` | — | No |
| Onsite mobile | `onsite_contact_mobile` | same | Contact mobile | — | No |
| Booking status | `custom_booking_status_name` | same | Status | — | No |
| Status reason | `status_reason_name` | same | Status reason | — | No |
| Description | `booking_description` | same | Description | — | No |
| Room nights | `forecast_roomnights_total` | same | `nihrm__ForecastRoomNightsTotal__c` | — | No |
| Revenue total | `forecast_revenue_total` | same | `nihrm__ForecastRevenueTotal__c` | — | No |
| Max attendance | `guaranteed_max_attendance` | same | `nihrm__GuaranteedMaxAttendance__c` | — | No |
| Property name | `property_name` | `confserv_property` | Location.Name | `{property_name}` | No |
| Event cutoff | `event_cutoff_date` [NEW] | `booking_mirror_booking` | `nihrm__Event_Cutoff_Date__c` [ASSUMPTION] | `{event_cutoff_date}` | No |
| Final guarantee | `final_guarantee_date` [NEW] | same | `nihrm__Final_Guarantee_Date__c` [ASSUMPTION] | `{final_guarantee_date}` | No |
| Group rooms name | — **GAP** | — | TBD | `{group_rooms_name}` fallback `booking_name` | — |

### 10.2 Event-level fields (read-only schedule panel)

TS type: `BookingEventRow`

| Portal label | DB column | Table | SF API name | Editable |
|--------------|-----------|-------|-------------|----------|
| Event name | `event_name` | `booking_mirror_booking_event` | `Name` | No |
| Start date | `start_date` | same | `nihrm__StartDate__c` | No |
| Day of week | `start_day_of_week` | same | (derived) | No |
| Start time | `start_time_12_hour` | same | `nihrm__StartTime12Hour__c` | No |
| End time | `end_time_12_hour` | same | `nihrm__EndTime12Hour__c` | No |
| End date | `end_date` | same | `nihrm__EndDate__c` | No |
| Event status | `event_status` | same | `nihrm__EventStatus__c` | No |
| Function room | `function_room_name` | same | FR lookup | No |
| Room setup | `function_room_setup_name` | same | Setup lookup | No |
| Event set | `event_set` | same | `nihrm__EventSet__c` | No (display at header) |
| Classification | `event_classification_name` | same | Classification | No |
| Description | `event_description` | same | Description | No |
| Expected attend. | `expected_attendance` | same | `nihrm__ExpectedAttendance__c` | No (Delphi-owned) |
| Guaranteed attend. | `guaranteed_attendance` | same | `nihrm__GuaranteedAttendance__c` | **Yes** (customer editable) |
| Max attend. | `forecast_max_attendance` | same | `nihrm__ForecastMaxAttendance__c` | No |
| Room rental | `function_room_rental` | same | Rental | No |
| BEO number | `beo_number_text` | same | BEO text | No |
| Item count | `item_count` | same | (computed) | No |

### 10.3 Event item fields (customer-editable)

TS type: `BookingEventItemFullRow`

| Portal label | DB column | Table | SF API name | Customer editable | Source tracking |
|--------------|-----------|-------|-------------|-------------------|----------------|
| Item name | `item_name` | `booking_mirror_event_item` | `Name` | Yes | `source` |
| BEO section | `beo_section` | same | Section | Yes | — |
| Section order | `beo_section_sort_order` | same | Sort order | No (auto) | — |
| Description | `description` | same | Description | Yes | — |
| Rich description | `rich_description` | same | Rich text | Yes | — |
| Item type | `item_type` | same | Type | Yes | — |
| Booked qty | `booked_quantity` | same | `nihrm__BookedQuantity__c` | Yes | Tracked |
| Actual qty | `actual_quantity` | same | `nihrm__ActualQuantity__c` | No (staff) | Tracked |
| Qty breakdown | `actual_quantity_breakdown` | same | Breakdown | No | — |
| Unit price | `unit_price` | same | `nihrm__UnitPrice__c` | Yes | Tracked |
| Serving unit | `serving_unit` | same | Serving | Yes | Tracked |
| Sold by unit | `sold_by_unit` | same | SoldBy | Yes | Tracked |
| Revenue class | `revenue_classification` | same | RevClass | Yes | Tracked |
| Start time | `service_start_time` | same | Start | Yes | Tracked |
| End time | `service_end_time` | same | End | Yes | Tracked |
| Admin charge | `admin_charge` | same | AdminChg | Yes | Tracked |
| Gratuity | `gratuity` | same | Gratuity | Yes | Tracked |
| Sort order | `sort_order` | same | SortOrder | Yes | Tracked |
| Booked ext price | `booked_ext_price` | same | BookedExt | No (computed) | — |
| Actual ext price | `actual_ext_price` | same | ActualExt | No (computed) | — |
| Sales discount | `sales_discount` | same | Discount | No (staff) | — |
| Display on BEO | `display_on_beo` | same | Display | No (staff) | — |
| Hide qty on BEO | `hide_quantity_on_beo` | same | HideQty | No (staff) | — |
| Hide price on BEO | `hide_price_on_beo` | same | HidePrice | No (staff) | — |
| Source | `source` | same | — | No (system) | `delphi`/`ai`/`manual` |
| Extraction ref | `extraction_result_id` | same | — | No | FK |
| Accepted at | `accepted_at` | same | — | No | Via accept flow |
| Accepted by | `accepted_by` / `accepted_by_name` | same | — | No | Token or name |

**Tracked** = field changes logged to `confserv_event_item_changelog` per `TRACKED_FIELDS` in `changelog_persistence.py`.

### 10.4 Catalog item fields (property menu shown to customer)

TS type: `PropertyItemRow`

Customers see only items where `show_external = true` (from `PropertyCatalogItemConfigRow`), in sections where `show_external = true` (from `PropertyCatalogSectionConfigRow`), ordered by `sort_order`.

| Catalog label | DB column | Table | Visible to customer |
|---------------|-----------|-------|---------------------|
| Item name | `item_name` | `booking_mirror_property_item` | Yes |
| Section | `beo_section` | same | Yes (grouping) |
| Description | `description` | same | Yes |
| Unit price | `unit_price` | same | Yes |
| Serving unit | `serving_unit` | same | Yes |
| Is active | `is_active` | same | Filter (only active) |

*Extend with each catalog-driven field Larissa annotates on email template.*

---

## 11. Open Assumptions & Decisions Log

| ID | Question | Design decision | Marked | Owner to confirm |
|----|----------|-----------------|--------|------------------|
| Q1 | Email trigger auto vs manual? | **Manual** staff initiate only | [ASSUMPTION] | Ileana, Larissa |
| Q2 | Multi-property one link? | **One booking per token** in pilot; portfolio list deferred | [ASSUMPTION] | Ileana, Larissa |
| Q3 | Multi-event form layout? | **Tabbed/selector** within workspace | [ASSUMPTION] | Barath |
| Q4 | Schedule display? | **Dedicated table panel** + optional BEO PDF link | Decided | Larissa |
| Q5 | Post-submit Delphi sync? | **Staff approval required** before write-back | [ASSUMPTION] | Ileana |
| Q6 | Cutoff enforcement? | **Warn** after event cutoff; **block** after final guarantee | [ASSUMPTION] | Larissa, Ileana |
| Q7 | Reminders? | **2** emails (7d before cutoff, 1d before guarantee) | [ASSUMPTION] | Larissa |
| Q8 | Staff notification? | **In-app + email** | [ASSUMPTION] | Larissa |
| Q9 | Data conflicts? | Staff resolve in workspace using changelog approve/reject | Decided | — |
| Q10 | `group_rooms_name`? | **Not in mirror**; template uses `booking_name` until Delphi field confirmed | Gap | Ileana |

---

## 12. Out of Scope

- Admin BEO document approval workflow (existing separate feature)
- E-sign integration and changes-requested **backend** (UI demo only)
- Inbound email capture webhook
- Auto-initiate on Delphi booking confirmation
- Properties other than Hotel Bardo pilot config
- Delphi merge-tool add-in
- Replacing daily sync delete-insert strategy (see EC-18 mitigation only)

---

## 13. Edge Cases (EC-01 – EC-23)

| ID | Scenario | System behavior | User-visible | DB/API state |
|----|----------|-----------------|--------------|--------------|
| EC-01 | Portal opened after `event_cutoff_date` | Warn banner; submit allowed with late confirm | Yellow banner | No auto-change |
| EC-02 | Opened after `final_guarantee_date` | Read-only; submit blocked | Red banner + disabled submit | 403 on submit |
| EC-03 | Cutoff dates NULL | Hide cutoff banners; no enforcement | Normal edit | — |
| EC-04 | 0 events on booking | Block submit; show “contact your coordinator” | Error state | 400 |
| EC-05 | 8+ events | Event selector scroll/tabs; perf: paginate items | Usable mobile | — |
| EC-06 | Multi-property same email | **Pilot:** separate tokens per booking/job | N/A until list view | — |
| EC-07 | Reject → resubmit | `REVISED` + email; unlimited cycles | Message from staff | New submission row |
| EC-08 | Browser closed mid-edit | Items already saved persist | Reload shows data | Items committed |
| EC-09 | Two staff approve same submit | Optimistic lock on job; second gets 409 | “Already processed” | First wins |
| EC-10 | Partial Delphi write | `writeback_status=PARTIAL`; retry UI | Staff alert list | Per-item error log |
| EC-11 | AI 0 catalog matches | All rows `NOT_AVAILABLE`; manual add | Empty match panel | Results stored |
| EC-12 | K8 extractor down | Job `FAILED`; staff notification | “Try again later” | extraction_job FAILED |
| EC-13 | Unsupported file type | 400 on upload | Inline error | No job |
| EC-14 | File too large (&gt;10MB) | 400 | Size error | No job |
| EC-15 | Initiate email fails | Job stays PENDING/FAILED; `error_detail` on email row | Staff sees failed send | Retry initiate |
| EC-16 | Token used after CONFIRMED | Portal read-only; message “submission complete” | Locked UI | 200 read-only |
| EC-17 | Booking Lost/Turndown after partial fill | Next sync updates status; portal banner “booking cancelled” | Read-only | Mirror status |
| EC-18 | Sync overwrites customer items | **Mitigation:** sync must not delete rows where `source IN ('manual','ai')` and `accepted_at IS NOT NULL` without staff flag [NEW sync rule] | — | Preserve rows |
| EC-19 | Submit with empty form | Confirm dialog; allow if staff policy “empty OK” default **block** | Modal | 400 unless confirm |
| EC-20 | Reminder after submit | Skip reminder | No email | reminder log |
| EC-21 | Re-initiate email | Same `session_link` unless staff checks “rotate token” [NEW] | Same URL | Optional new token |
| EC-22 | Bad contact email | Logic App bounce → email FAILED; notification to staff | — | FAILED row |
| EC-23 | No event schedule in Delphi | Schedule panel shows “Schedule not yet available”; form still usable | Empty table | — |

---

## 14. Conflicts Found

| # | Meeting / doc says | Code reality | Resolution in this SRS |
|---|-------------------|--------------|------------------------|
| C1 | Task brief references Step1/2/3 wizard | `ClientPortalPage` + `BookingEventsWorkspaceView` | Spec workspace model |
| C2 | “Portal list view 15 columns” for customer | Portal = single booking workspace | Defer multi-booking list; header + schedule |
| C3 | `flow/confserv-complete-system-flow.md` references `Landing.tsx` | Route uses `ClientPortalPage.tsx` | Update flow doc when implementing |
| C4 | `group_rooms_name` in email template | Not in `booking_mirror_booking` SELECT | Fallback + gap Q10 |
| C5 | Auto job progression expected | Only PENDING→INITIATED automatic | Document manual statuses |

---

## 15. Implementation Order (recommended)

1. DB migration: cutoff columns + submission table + job status
2. Delphi SOQL pull for new fields
3. `GET .../schedule` + portal UI schedule panel + cutoff banners
4. `POST .../submit` + customer confirm email
5. Staff notification + approve/request-changes + write-back
6. Reminder scheduler (Logic App)
7. Sync rule EC-18

---

*End of SRS. This document is intended to replace ad-hoc knowledge-folder references for Hotel Bardo Event Portal delivery.*
