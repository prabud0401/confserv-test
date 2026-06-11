# Miro Flow — Hotel Bardo Event Portal

**Source of truth:** `SRS_Hotel_Bardo_Event_Portal.md` (same folder)
**Board purpose:** Paste-ready swimlanes, screenshot anchors, data cards, and decision diamonds for Miro build-out.

---

## Section 1 — Board Layout Instructions

Create one Miro board titled **"Hotel Bardo — Event Portal Journey"** with three horizontal zones:

| Zone | Y-position | Contents |
|------|------------|----------|
| **Zone 1 — Journey** | Top 55% | 5 swimlanes x 23 happy-path steps + 5 branch rows |
| **Zone 2 — Screenshots** | Middle 30% | Frame per step; paste screenshots or red dashed placeholders |
| **Zone 3 — Data strip** | Bottom 15% | Compact API/DB cards aligned under steps |

**Lane colors (sticky note fill):**

| Lane | Color | Hex suggestion |
|------|-------|----------------|
| Customer | Blue | `#4A90D9` |
| Email System | Orange | `#F5A623` |
| Portal UI | Green | `#7ED321` |
| Delphi Backend | Purple | `#9013FE` |
| Highgate Staff | Red | `#D0021B` |

**Status tags (small label on each sticky):**

- [BUILT] = already working in code
- [PARTIAL] = UI exists but backend missing
- [NOT BUILT] = needs implementation per SRS

---

## Section 2 — Swimlane Content

### Happy path (steps 1-23)

---

**Step 1 — Booking confirmed in Delphi (7+ days out)**
- **Lane:** Delphi Backend
- **Sticky:** "Booking reaches Definite (or eligible status) in Delphi. Arrival >= 7 days out. CS will not auto-send portal for short lead."
- **Color:** Purple | **Status:** [BUILT] (Delphi + sync)
- **Tags:** `nihrm__Booking__c`, daily pull

---

**Step 2 — Initiate trigger fires**
- **Lane:** Highgate Staff
- **Sticky:** "CS staff opens Inbox -> booking job PENDING -> clicks Initiate. System checks 7-day rule."
- **Color:** Red | **Status:** [BUILT]
- **Tags:** `InitiateModal`, manual only [ASSUMPTION]

---

**Step 3 — Initiate email composed**
- **Lane:** Email System
- **Sticky:** "Compose from template `email_initiate_client`. Merge: booking, dates, property, cutoff dates (when synced), `{portal_url}` prepared first in HTML."
- **Color:** Orange | **Status:** [BUILT]
- **Tags:** `compose_email_from_type`

---

**Step 4 — Email sent — portal link at top**
- **Lane:** Email System
- **Sticky:** "Logic App sends email. Log row in `confserv_booking_email` SENT/FAILED. Job -> INITIATED."
- **Color:** Orange | **Status:** [BUILT]

---

**Step 5 — Customer receives email**
- **Lane:** Customer
- **Sticky:** "Event contact opens email on phone/desktop. Primary CTA = portal link above fold."
- **Color:** Blue | **Status:** [BUILT] (process)

---

**Step 6 — Customer clicks portal link**
- **Lane:** Customer
- **Sticky:** "Navigates to `{FRONTEND_URL}/client/{session_token}`."
- **Color:** Blue | **Status:** [BUILT]

---

**Step 7 — Portal landing loads (token validated)**
- **Lane:** Portal UI
- **Sticky:** "`GET /portal/{token}` -> booking + events + items + property + document_sections. OTP gate if enabled (202 + verify). Welcome modal first visit. PortalContext populates `PortalData`."
- **Color:** Green | **Status:** [BUILT]
- **Tags:** `ClientPortalPage`, `LandingWelcomeModal`, `PortalContext.tsx`

---

**Step 8 — Booking summary + cutoff dates visible**
- **Lane:** Portal UI
- **Sticky:** "Header shows booking name, dates, property. Banners for `event_cutoff_date` / `final_guarantee_date` when set. Red if past cutoff."
- **Color:** Green | **Status:** [NOT BUILT] (columns + UI)

---

**Step 9 — Customer reviews context (single booking)**
- **Lane:** Customer
- **Sticky:** "Customer confirms correct booking (pilot: one booking per link)."
- **Color:** Blue | **Status:** [BUILT]

---

**Step 10 — Event schedule displayed**
- **Lane:** Portal UI
- **Sticky:** "Read-only schedule table: events, rooms, times, attendance. Not a popup — dedicated panel. Expected attendance read-only; event_set at header."
- **Color:** Green | **Status:** [NOT BUILT]
- **Tags:** `GET .../schedule` [NEW]

---

**Step 11 — Customer reviews schedule**
- **Lane:** Customer
- **Sticky:** "Customer reads contracted schedule vs. what they will enter."
- **Color:** Blue | **Status:** [NOT BUILT] (depends step 10)

---

**Step 12 — Customer opens event workspace**
- **Lane:** Portal UI
- **Sticky:** "`BookingEventsWorkspaceView`: pick event tab -> line items by BEO section. Sections ordered Food->Bev->Setup->AV->Notes (2026-05-26 decision). Customer sees only `show_external=true` catalog items from `PropertyCatalogItemConfigRow`."
- **Color:** Green | **Status:** [BUILT] (catalog config + section order)

---

**Step 13 — Customer fills event details**
- **Lane:** Customer
- **Sticky:** "Edit quantities, add manual items, F&B/setup/AV sections. `source=manual`. Guaranteed attendance editable by customer; Expected read-only from Delphi (2026-05-26 decision). Items grouped by `beo_section` per property config."
- **Color:** Blue | **Status:** [BUILT] (item CRUD)

---

**Step 14 — Customer uploads agenda (optional)**
- **Lane:** Customer
- **Sticky:** "Upload PDF/DOCX -> ADLS. Max 10MB. Supported: pdf, docx, xlsx, xls, doc, csv, msg. Optional branch — skip to step 17 if no upload."
- **Color:** Blue | **Status:** [BUILT]

---

**Step 15 — AI extraction runs**
- **Lane:** Portal UI
- **Sticky:** "K8 or inline: PENDING->PARSING(10%)->EXTRACTING(25%)->MATCHING(70%)->COMPLETE(100%). Progress bar shown. GPT-4o-mini via `catalog_extractor.py`."
- **Color:** Green | **Status:** [BUILT]

---

**Step 16 — 3-panel extraction review**
- **Lane:** Portal UI
- **Sticky:** "Source | Mapping | Items. Approve/reject rows; map events via `ExtractionEventMapper`. Match statuses: MATCHED / REVIEW / NOT_AVAILABLE."
- **Color:** Green | **Status:** [BUILT]
- **Tags:** `ExtractionThreePanelView`, `ExtractionSourcePanel`, `ExtractionMappingPanel`, `ExtractionItemsPanel`

---

**Step 17 — Customer applies extraction**
- **Lane:** Portal UI
- **Sticky:** "Apply -> rows in `booking_mirror_event_item` with `source=ai`. Changelog entries created. Duplicates skipped."
- **Color:** Green | **Status:** [BUILT]

---

**Step 18 — Customer submits**
- **Lane:** Customer
- **Sticky:** "Clicks Submit -> `POST /portal/{token}/submit`. Cutoff rules enforced (warn after event_cutoff; block after final_guarantee). Inserts `confserv_portal_submission`."
- **Color:** Blue | **Status:** [NOT BUILT]

---

**Step 19 — Submission confirmation**
- **Lane:** Portal UI
- **Sticky:** "Thank-you screen; email `email_portal_submission_confirm` to customer. Portal becomes read-only."
- **Color:** Green | **Status:** [NOT BUILT]

---

**Step 20 — Staff notification sent**
- **Lane:** Email System + Highgate Staff
- **Sticky:** "In-app `confserv_notification` (type `portal_submission_received`) + email `email_staff_submission_alert` to SM/assigned CS. Job -> SUBMITTED."
- **Color:** Orange / Red | **Status:** [NOT BUILT]

---

**Step 21 — Staff reviews submission**
- **Lane:** Highgate Staff
- **Sticky:** "Workspace: changelog diff since INITIATED, AI vs manual source badges, cutoff flags. `confserv_portal_submission` revision history."
- **Color:** Red | **Status:** [PARTIAL] (review UI exists; submit diff not wired)

---

**Step 22 — Staff approves**
- **Lane:** Highgate Staff
- **Sticky:** "Approve -> `PATCH /jobs/{id}/approve-submission` -> Delphi write-back all accepted changes. Optimistic lock prevents double-approve (EC-09)."
- **Color:** Red | **Status:** [NOT BUILT]

---

**Step 23 — Delphi write-back + customer email**
- **Lane:** Delphi Backend + Email System
- **Sticky:** "SF `nihrm__EventItem__c` updates via `SalesforceService`. Job -> CONFIRMED. Confirm email to customer. On partial failure: `writeback_status=PARTIAL`, retry UI (EC-10)."
- **Color:** Purple / Orange | **Status:** [NOT BUILT]

---

### Branch steps

**B1 — Multi-event booking**
- **Lane:** Portal UI
- **Sticky:** "Event selector tabs via `itemsByEvent` Map; each event has own items. Same submit once for whole booking. 8+ events scroll/paginate (EC-05)."
- **Color:** Green | **Status:** [BUILT] (selector) / [NOT BUILT] (submit)
- **Decision:** Consolidated workspace [ASSUMPTION]

**B2 — Multi-property customer**
- **Lane:** Customer
- **Sticky:** "Pilot: separate initiate per booking = separate tokens (EC-06). Future: portfolio list view."
- **Color:** Blue | **Status:** [NOT BUILT] (list)
- **Decision:** One token = one booking [ASSUMPTION]

**B3 — Customer misses cutoff**
- **Lane:** Portal UI
- **Sticky:** "After event cutoff: warn banner + late confirm checkbox. After final guarantee: block submit, read-only portal (EC-01, EC-02)."
- **Color:** Green | **Status:** [NOT BUILT]

**B4 — Staff requests changes**
- **Lane:** Highgate Staff -> Customer
- **Sticky:** "`PATCH /jobs/{id}/request-changes` -> job REVISED -> email to customer with same portal link + staff message -> customer re-enters, edits, resubmits. Unlimited cycles (EC-07)."
- **Color:** Red -> Blue | **Status:** [NOT BUILT]

**B5 — Delphi write-back fails**
- **Lane:** Delphi Backend
- **Sticky:** "`writeback_status=PARTIAL`; `writeback_detail_json` logs per-item errors; staff retry via `POST /jobs/{id}/retry-writeback` (EC-10)."
- **Color:** Purple | **Status:** [NOT BUILT]

**B6 — Daily sync vs customer data (EC-18)**
- **Lane:** Delphi Backend
- **Sticky:** "Daily pull must NOT delete event items where `source IN ('manual','ai') AND accepted_at IS NOT NULL`. New sync rule protects customer work."
- **Color:** Purple | **Status:** [NOT BUILT]

---

## Section 3 — Screenshot Placement Guide

| Step | Capture | URL / component | Annotation label | Status |
|------|---------|-----------------|------------------|--------|
| 2 | Inbox + Initiate button | `/cs/...` `ConfServInbox.tsx` | "Staff starts journey here" | Exists |
| 3 | Initiate modal compose | `InitiateModal.tsx` | "Template + merge fields" | Exists |
| 4 | Sent email (Outlook) | real mailbox | "Portal link at top" | Exists |
| 7 | Portal welcome | `/client/{token}` `LandingWelcomeModal` | "First visit modal" | Exists |
| 7b | OTP screen | same, when OTP on | "6-digit code entry" | Exists |
| 8 | Cutoff banners | `ClientPortalPage` header | "F&B due Aug 1 (warn)" | **Placeholder** |
| 10 | Schedule panel | `ClientPortalPage` | "Contracted events table" | **Placeholder** |
| 12 | Catalog config | Property admin catalog | "Show External / Internal toggles" | Exists |
| 12-13 | Item workspace | `BookingEventsWorkspaceView` | "Edit line items by section" | Exists |
| 14 | Upload dropzone | extraction upload UI | "Agenda PDF" | Exists |
| 16 | 3-panel extract | `ExtractionThreePanelView` | "Review AI matches" | Exists |
| 18 | Submit button | portal footer | "Submit all" | **Placeholder** |
| 19 | Confirmation | new screen | "Thank you + read-only" | **Placeholder** |
| 21 | Admin workspace Versions | `BookingWorkspace.tsx` | "Staff sees changelog diff" | Exists |
| 22 | Approve button | workspace toolbar | "Push to Delphi" | **Placeholder** |

**Placeholder style:** Red dashed frame, text "NOT BUILT -- see SRS FR-xxx".

---

## Section 4 — Data Flow Annotations

Align cards under steps in Zone 3.

| Step | API | Tables R/W | Delphi | Flags |
|------|-----|------------|--------|-------|
| 1 | `POST /bookings/sync-today` | `booking_mirror_*` W, `confserv_booking_job` W | `nihrm__Booking__c`, `nihrm__BookingEvent__c`, `nihrm__EventItem__c` | — |
| 2-4 | `POST /jobs/{id}/initiate` | `confserv_booking_job` W, `confserv_booking_email` W | — | — |
| 7 | `GET /portal/{token}` | booking + events + items + property + sections R | — | OTP cols |
| 8 | (included in 7) | `event_cutoff_date` [NEW], `final_guarantee_date` [NEW] | new SF fields [NEW] | NEW |
| 10 | `GET /portal/{token}/schedule` [NEW] | `booking_mirror_booking_event` R, `booking_mirror_beo_document` R | — | NEW |
| 12 | `GET /properties/{id}/catalog-config` | `confserv_property_catalog_*` R | — | show_external filter |
| 13-17 | `PATCH/POST/DELETE /portal/.../event-items` | `booking_mirror_event_item` W, `confserv_event_item_changelog` W | — | source tracking |
| 14-17 | upload/extract/apply | `confserv_extraction_job` W, `confserv_extraction_result` W | — | ADLS upload |
| 18 | `POST /portal/{token}/submit` [NEW] | `confserv_portal_submission` W, `confserv_booking_job` W | — | NEW |
| 20 | (side effect of 18) | `confserv_notification` W | — | NEW |
| 22 | `PATCH /jobs/{id}/approve-submission` [NEW] | `confserv_portal_submission` W, `confserv_booking_job` W | `nihrm__EventItem__c` W | NEW |
| 23 | retry optional | `confserv_portal_submission.writeback_detail_json` W | SF API | — |

---

## Section 5 — Decision Points

Use Miro diamond shape.

| ID | Label | Branch A | Branch B | Who decides | Status |
|----|-------|----------|----------|-------------|--------|
| D1 | Arrival < 7 days? | Internal only -- no portal | Allow initiate | Staff | Decided |
| D2 | OTP required? | Show OTP screen | Direct portal | System (template config) | [BUILT] |
| D3 | Upload document? | Go to extract 15-17 | Skip to submit 18 | Customer | [BUILT] |
| D4 | Past event cutoff? | Warn + allow late submit | Normal | System | [NOT BUILT] SRS spec'd |
| D5 | Past final guarantee? | Block submit | Allow | System | [NOT BUILT] SRS spec'd |
| D6 | Multi-event? | Tabs per event | N/A single | Product | [BUILT] ASSUMPTION |
| D7 | Staff approve? | Write Delphi | Request changes | Staff | [NOT BUILT] |
| D8 | Write-back OK? | Complete | Partial retry | System | [NOT BUILT] SRS EC-10 |
| D9 | Re-initiate email? | Same token | Rotate token | Staff | [NOT BUILT] ASSUMPTION |
| D10 | Reminder needed? | Send R1/R2 | Skip (submitted) | System | [NOT BUILT] P2 |
| D11 | Item show_external? | Show to customer | Hide (staff only) | Property config | [BUILT] |

---

## Section 6 — Quick build checklist

- [ ] Create 5 swimlanes with color headers
- [ ] Place steps 1-23 left-to-right with connectors
- [ ] Add B1-B6 branch connectors from steps 10, 7, 18, 21, 22, 1
- [ ] Insert screenshot frames from Section 3
- [ ] Paste data cards from Section 4 under each column
- [ ] Add decision diamonds D1-D11 at branch points
- [ ] Link board URL in `reference/miro-boards.md` when published

---

*End of Miro flow document. Build board after SRS stakeholder review if decisions change.*
