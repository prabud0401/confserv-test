# 04 — Design vs Codebase Alignment

> Mapping each element from Kasun's Claude design to what **already exists** in the backend, what **partially exists**, and what needs to be **built from scratch**.

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Backend fully supports this |
| 🟡 | Partially exists — needs extension |
| ❌ | Not in codebase — needs new work |

---

## A. Admin Portal — Dashboard (Artboard 02)

| Design element | Backend status | Details |
|---------------|----------------|---------|
| Contract list from Delphi | 🟡 | `delphi_router` has `/contracts/` endpoint but it's on-demand, not a live feed. No auto-sync to populate a "Pending" queue locally. |
| Status filter tabs | 🟡 | `submissions_router` supports `status` filter param. But no "Pending/Initiated/Engaged" lifecycle — current statuses are different (`draft`, `submitted`, `approved`, etc.) |
| Stats tiles (counts) | 🟡 | `/submissions/stats` endpoint exists but returns different metrics than the design's tile layout |
| Search | ✅ | Event/submission endpoints support text search |
| "My vs All" toggle | 🟡 | `internal_router` has user/property scoping but no "assigned_to_me" filter on submissions |
| Send Reminder action | 🟡 | `portal_router` has `/send-reminder/{event_id}` — exists! But no reminder count tracking |
| Initiate action (send link) | ✅ | `portal_router` has `/send-intro-email/{event_id}` — this IS the initiate action |
| Table columns (client, event, dates, status) | ✅ | All these fields exist on `ConfServEvent` model |

### Alignment verdict: 60% supported
The data and basic actions exist. Missing: lifecycle state machine (3 buckets), auto Delphi feed, reminder tracking, assignment-based filtering.

---

## B. Admin Portal — Submission Detail (Artboard 01)

| Design element | Backend status | Details |
|---------------|----------------|---------|
| Field-level review with values | ✅ | `ConfServSubmission` has per-field data; `submissions_router` has field-level endpoints |
| Field approval (approve/reject per field) | ✅ | `/submissions/{id}/approve-field` and related endpoints exist |
| Status per field (Accepted/Modified/Pending) | 🟡 | Field approval model exists but statuses may not map 1:1 to design's taxonomy |
| Confidence badge (AI ✓ / Manual / Review) | 🟡 | AI extraction stores confidence in blob output but not persisted per-field in submission model |
| Source pill (Email / Portal / Upload / Admin) | 🟡 | Source tracking exists in extraction but not explicit on each field in the submission |
| "Customer requested X, changed to Y" inline | 🟡 | Revision model captures old/new values but no "reason" text field |
| Workflow stepper (Pending → ... → Delphi) | 🟡 | BEO order has statuses but no explicit ordered stepper model; transitions aren't constrained |
| Right rail: BEO Preview tab | 🟡 | `beo_renderer` exists but unclear if it produces a "preview" document format |
| Right rail: Versions tab | 🟡 | Revisions stored but no "snapshot" endpoint that diffs versions |
| Right rail: Emails tab | ✅ | `portal_router` has `/email-thread/{event_id}` endpoint |
| Bottom bar: Approve All | ✅ | Bulk operations exist in submission service |
| Bottom bar: Submit to Delphi | 🟡 | Delphi router has push endpoints but no pre-push validation or queue |
| Section collapse/expand | N/A | Frontend-only concern |
| Keyboard navigation (←→↑↓) | N/A | Frontend-only concern |

### Alignment verdict: 70% supported
The core review workflow is largely backed. Missing: per-field confidence persistence, source tracking per field, change reason text, version diff API, pre-push validation.

---

## C. Client Portal — Landing + Step 1 (Artboard 04)

| Design element | Backend status | Details |
|---------------|----------------|---------|
| Token-based access (magic link) | ✅ | `portal_router` has `/resolve-link/{token}` — this works |
| Hotel branding (logo, colors) | ✅ | `/portal/hotel-branding/{hotel_code}` endpoint exists |
| Welcome message with event/hotel name | ✅ | Event data returned from portal token resolution |
| Upload vs Manual choice | 🟡 | Extraction endpoints exist (`/extraction/from-file`) but no explicit "choice" state in the event/submission model |
| Event overview (read-only step 1) | ✅ | Event data available via portal token resolution |
| CS contact card | 🟡 | Internal user data exists but no dedicated "my CS contact" endpoint for client portal |
| Access code entry | ✅ | Token resolution handles this |

### Alignment verdict: 80% supported
Landing flow is well-backed. Minor gaps: explicit upload-vs-manual state, CS contact for client view.

---

## D. Client Portal — Step 2 Event Details (Artboard 03)

| Design element | Backend status | Details |
|---------------|----------------|---------|
| Delphi-sourced dropdowns (room, catering, AV) | ✅ | `delphi_catalog_router` + `/portal/hotel-menus/{hotel_code}` — options are available |
| Chip multi-selects | N/A | Frontend-only concern |
| AI extraction banner ("7 of 9 fields") | 🟡 | Extraction returns structured data but no "X of Y fields" summary endpoint |
| Form field state (pre-filled from AI) | 🟡 | Extraction stores results but no API that returns "pre-filled form state" combining extraction + Delphi options |
| Guarantee/contact fields | ✅ | Submission schema includes these |
| Sticky BEO preview in right column | 🟡 | BEO renderer exists but no endpoint for "live preview as form is filled" |
| Upload tab (source doc viewer) | ✅ | Blob storage + document retrieval endpoints exist |
| Autosave | ❌ | No draft save mechanism — current model is submit-only |

### Alignment verdict: 65% supported
Data sources exist but the **experience layer** (pre-filled form from extraction, autosave, live preview) needs new endpoints.

---

## E. Client Portal — Step 3 Review + Submit (Artboard 04)

| Design element | Backend status | Details |
|---------------|----------------|---------|
| Summary view of all entered data | ✅ | Submission data is queryable |
| BEO preview card | 🟡 | Renderer exists but format TBD |
| "What happens next" copy | N/A | Frontend-only |
| Submit action | ✅ | Submission endpoint exists |
| Edit button (go back to section) | N/A | Frontend routing |
| Multi-event sidebar | ❌ | No program/multi-event structure in backend |

### Alignment verdict: 70% supported

---

## F. Features NOT in design artboards but in spec

| Spec feature | Backend status | Notes |
|-------------|----------------|-------|
| E-sign (customer signs final BEO) | ❌ | No signature model or endpoint |
| Activity log (chronological audit) | 🟡 | `ConfServAuditLog` model exists; need filterable API |
| Comparison view (3-column) | ❌ | No endpoint that structures data as asked/changed/final |
| Agenda sidebar (multi-day program) | ❌ | No program model, no agenda endpoint |
| Email compose from workspace | ❌ | Inbound works; outbound compose not implemented |
| Delphi staleness detection | ❌ | No sync-check mechanism |
| Version diff | ❌ | Revisions stored but no diff computation |
| Customer "changes requested" re-entry | 🟡 | Portal link works for re-access but no "these specific fields need your attention" state |

---

## G. API Gap Summary — What to build

### New endpoints needed:

```
GET  /api/dashboard/pending      → Delphi contracts not yet initiated
GET  /api/dashboard/initiated    → Links sent, waiting on customer  
GET  /api/dashboard/engaged      → Customer active, needs CS attention
GET  /api/dashboard/stats        → Counts per bucket + urgent items

POST /api/submissions/{id}/initiate  → State transition + email + link generation
POST /api/submissions/{id}/remind    → Send reminder + increment counter

GET  /api/beo/{id}/comparison    → 3-column: asked/changed/final per field
GET  /api/beo/{id}/versions      → List of snapshots with diffs
GET  /api/beo/{id}/version-diff/{v1}/{v2} → Specific diff between versions

POST /api/portal/{token}/autosave   → Save draft without submitting
GET  /api/portal/{token}/prefilled  → Form state combining extraction + Delphi options

GET  /api/programs/{id}/agenda   → All events in program with BEO status
POST /api/programs/{id}/group-events → Create BEO group from selected events

POST /api/beo/{id}/e-sign       → Capture signature, transition to Signed
GET  /api/beo/{id}/final-document → Rendered BEO for signing

POST /api/workspace/{id}/compose-email → Send email from workspace
GET  /api/workspace/{id}/activity-log  → Filterable audit trail

GET  /api/delphi/staleness-check/{beo_id} → Compare portal vs Delphi state
```

---

## H. Model changes needed

| Model | Change |
|-------|--------|
| `ConfServEvent` | Add: `lifecycle_state` (pending/initiated/engaged/approved/signed/pushed/finalized), `initiated_at`, `first_opened_at`, `first_submitted_at` |
| `ConfServSubmission` | Add: `source` per field, `confidence` per field, `change_reason` text |
| NEW: `ConfServProgram` | Parent entity for multi-event programs |
| NEW: `ConfServBEOGroup` | Maps N events → 1 BEO |
| NEW: `ConfServFieldChange` | Append-only event log per field (enables comparison view) |
| NEW: `ConfServSignature` | E-sign capture: image/data, signer, timestamp, BEO version |
| NEW: `ConfServReminder` | Tracks reminders sent: event, timestamp, channel, response |
| `ConfServBEOOrder` | Add: `delphi_last_checked_at`, `delphi_version_hash` (staleness) |

---

## Summary

The backend is **60-70% ready** for the design. The biggest gaps are:
1. **Lifecycle state machine** (the "3 buckets" aren't modeled)
2. **Multi-event program structure** (no grouping)
3. **E-sign** (terminal action missing entirely)
4. **Field-level provenance** (source + confidence not persisted per field)
5. **Experience APIs** (prefilled forms, autosave, live preview, comparison)

The good news: no fundamental architecture change is needed. These are **additive** — new models, new endpoints, new service methods layered onto the existing structure.
