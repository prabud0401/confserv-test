---
name: AI Extraction Pipeline Plan
overview: End-to-end plan for event-by-event, section-by-section AI extraction with a three-panel review UI inside the upload popup. ALL items require explicit client approval before writing to the main event items table. Main workspace components (EventDetailLineItemsPanel, EventDetailItemRow, EventDetailAddItemForm) are NOT modified.
todos:
  - id: backend-module
    content: Create extraction/ module in backend repo with document_parser, event_mapper, section_extractor, catalog_matcher, extraction_flow, prompts
    status: completed
  - id: backend-db
    content: "Database migration: add approval columns to extraction_result, event mapping columns to extraction_job"
    status: completed
  - id: backend-routes
    content: "Update extraction routes: per-result approve/reject, structured results grouped by event/section, apply only approved items"
    status: completed
  - id: popup-three-panel
    content: "Build three-panel review UI inside LandingWelcomeModal: source doc | extracted items by section | Delphi mapping"
    status: completed
  - id: popup-result-row
    content: Build ExtractionResultRow with accept/reject per item, confidence badge, drag-drop support
    status: completed
  - id: popup-event-mapper
    content: Build event mapping step inside popup with gap detection and drag-drop reassignment
    status: pending
  - id: popup-section-results
    content: Build section-grouped results panel with drag-drop between sections
    status: completed
  - id: frontend-api
    content: Add RTK Query endpoints for approve/reject/event-mapping and staff-side extraction
    status: completed
  - id: edge-cases
    content: "Handle all edge cases: single-event, event mismatch, empty catalog, duplicates, scanned PDF, timeouts"
    status: completed
  - id: module-migration
    content: Extract and migrate extraction module to confserv_rlm repo once stable
    status: completed
  - id: prod-deploy-smoke
    content: "P0: Deploy FE+BE from main (PRs 5486/5487); prod smoke — upload, approve/apply, source DnD, Source tab"
    status: pending
  - id: k8-bridge
    content: "P0: Wire K8/Logic App to backend extraction module; populate source_document_text on K8 jobs"
    status: pending
  - id: client-portal-e2e
    content: "P1: Client portal extraction E2E — /client/:token upload → review → approve → apply"
    status: pending
  - id: k8-e2e-gaps
    content: "P1: End-to-end K8 validation — agenda PDF ↔ Delphi events with gaps visible on prod path"
    status: pending
  - id: polish-drag-toast
    content: "P2: Toast on failed drag-create; refetch items panel after section reassignment"
    status: pending
  - id: phase3-cleanup
    content: "Phase 3 cleanup (Mon call): exact PDF preview, simplify source panel, English-only"
    status: pending
  - id: t6-catalog-labels
    content: "P3: T6 Delphi catalog label cleanup in extraction UI"
    status: pending
  - id: t8-beo-rules
    content: "P3: T8 multi-event BEO grouping rules from hotel"
    status: pending
isProject: false
---

# T5 Phase 2 -- AI Extraction Pipeline (Event-by-Event, Section-by-Section)

## Core Principle: Popup-Only Review, Main Workspace Untouched

**The upload popup (`LandingWelcomeModal`) is the ONLY place where extraction review happens.** After extraction completes, the popup expands into a three-panel review layout (source document | extracted items | Delphi mapping). The client/staff approves each item individually, with drag-and-drop support for reassigning items between sections/events. Only after explicit approval does each item write to `booking_mirror_event_item`.

**The main workspace components are NOT modified:**
- `EventDetailLineItemsPanel` -- unchanged; only sees items after they've been approved and applied
- `EventDetailItemRow` -- unchanged; displays applied items as normal
- `EventDetailAddItemForm` -- unchanged; manual add path stays separate

Items appear in the main workspace only after the client approves them in the popup and the apply step writes them to the database. To the main workspace, AI-applied items look identical to manually-created ones (just with `source: 'ai'` or `source: 'review'`).

---

## Context and Problem

**Today's manual flow:** CS staff (or client) opens an event, expands a BEO section (Food, Beverage, AV, etc.), clicks "Add line item", optionally selects from the property catalog, fills in qty/price/details, and saves. Repeat per item, per section, per event.

**What Barath wants:** Upload a document, AI extracts items event-by-event, section-by-section, matching against the property catalog. **ALL items** (including high-confidence matches) require **explicit approval** in the popup before writing to the main table. The three-panel review is shown right inside the popup after extraction -- not deferred to a later phase.

**Key Barath directive:** "For each event, for each section, extract line items. Check if the item is catalogued for that section. If yes, use it. If not, create it. But we need specific approval from the client for each field, then only we can log to the main table."

---

## Current State vs Target

| Aspect | Current (shipped) | Target (this plan) |
|--------|-------------------|-------------------|
| Extraction granularity | Whole-document, flat list of results | Per-event, per-section structured results |
| Catalog matching | Backend matches by item name + confidence | Section-aware matching (item must belong to the correct BEO section) |
| Apply behavior | Auto-applies all MATCHED to `events[0]` | **Nothing auto-applies** -- ALL items need explicit approval in popup |
| Frontend review | Flat table in popup with badges | **Three-panel layout** inside popup: source doc, extracted items by section, Delphi mapping |
| Interaction model | Click "Continue to Full Form" | Per-item accept/reject + drag-and-drop between sections/events |
| Main workspace impact | Items appear after bulk auto-apply | Items appear one-by-one only after explicit approval |
| Staff extraction | Reuses client modal | Same popup, triggered from workspace toolbar |

---

## Architecture

```mermaid
flowchart TD
 subgraph upload [Phase A: Upload in Popup]
   U1["Client/Staff uploads document in LandingWelcomeModal"]
   U2["Store in ADLS"]
   U3["Create extraction_job PENDING"]
 end

 subgraph parse [Phase B: Parse and Structure]
   P1["Parse document into text segments"]
   P2["Identify event blocks in document"]
   P3["Map document events to Delphi events"]
 end

 subgraph extract [Phase C: Per-Event, Per-Section Extraction]
   E1["For each matched event:"]
   E2["Load catalog items for each BEO section"]
   E3["GPT extracts items per section"]
   E4["Match against catalog: MATCHED / REVIEW / NOT_AVAILABLE"]
 end

 subgraph review [Phase D: Three-Panel Review in Popup]
   R1["Panel 1: Source document viewer"]
   R2["Panel 2: Extracted items grouped by section"]
   R3["Panel 3: Delphi event/section mapping"]
   R4["Per-item: accept / reject / drag to reassign"]
   R5["ALL items require approval -- nothing auto-applies"]
 end

 subgraph apply [Phase E: Apply Approved Items]
   A1["Only approved items INSERT to event_item"]
   A2["Catalog-matched: source=ai, enriched from catalog"]
   A3["Non-catalog approved: source=review"]
   A4["Changelog logged, popup closes"]
   A5["Items now visible in main workspace"]
 end

 upload --> parse --> extract --> review --> apply
```

---

## Three-Panel Popup Layout

After extraction completes, `LandingWelcomeModal` transitions from the progress view to a **three-panel review layout**:

```
+-------------------------------------------------------------------+
|  LandingWelcomeModal (expanded to ~90vw x 85vh)                   |
+-------------------------------------------------------------------+
|  Event tabs: [Day 1 - Breakfast] [Day 1 - Lunch] [Day 2 - ...]   |
+-------------------+---------------------+-------------------------+
|  PANEL 1          |  PANEL 2            |  PANEL 3                |
|  Source Document   |  Extracted Items     |  Delphi Mapping         |
|                   |                     |                         |
|  Original PDF/    |  Grouped by section: |  Target event + section |
|  DOCX/XLSX        |                     |  in Delphi:             |
|  rendered or      |  --- FOOD ---        |                         |
|  text preview     |  [x] Continental     |  Event: Day 1 Breakfast |
|                   |      Breakfast       |  Section: FOOD          |
|  Highlighted      |      Qty: 150        |  Catalog: matched       |
|  snippets that    |      Price: $32.50   |  Status: pending        |
|  map to each      |      Conf: 92%       |                         |
|  extracted item   |      [Accept][Reject]|  [Drag items here to    |
|                   |                     |   reassign section]     |
|                   |  [ ] Custom Floral   |                         |
|                   |      (NOT IN CATALOG)|  Drop zone for each     |
|                   |      [Accept][Reject]|  enabled BEO section    |
|                   |                     |                         |
|                   |  --- BEVERAGE ---    |                         |
|                   |  ...                 |                         |
+-------------------+---------------------+-------------------------+
|  [Apply X Approved Items]  [Reject All Remaining]  [Close]        |
+-------------------------------------------------------------------+
```

### Panel 1: Source Document Viewer
- Renders the uploaded document (text preview for PDF/DOCX, table preview for XLSX)
- Highlights/scrolls to the relevant snippet when user hovers over an extracted item in Panel 2
- Read-only -- no editing

### Panel 2: Extracted Items (by Section)
- Items grouped under their BEO section headers (Food, Beverage, AV, Additional, etc.)
- Each item shows: name, quantity, unit price, confidence %, source snippet
- Per-item controls:
  - **Accept** (checkbox or button) -- marks item for apply
  - **Reject** (button) -- removes from apply list, optional reason
  - **Edit** (inline) -- adjust qty, price, name before accepting
  - **Drag handle** -- drag item to a different section in Panel 3
- Badge colors: green (MATCHED, >= 0.7), orange (REVIEW, 0.2-0.69), red (NOT_AVAILABLE)
- ALL items start **unchecked/pending** -- nothing is pre-approved

### Panel 3: Delphi Event/Section Mapping
- Shows the target Delphi event and its enabled BEO sections
- Each section is a **drop zone** -- user can drag items from Panel 2 into a different section
- Shows existing items already on this event (from manual entry or Delphi sync) as greyed-out context
- Event selector dropdown at top -- for multi-event bookings, user can switch which event they're mapping to
- Gap indicator: "3 items extracted / 0 existing" per section

### Event Navigation
- Tab bar at the top for multi-event bookings (one tab per event)
- Single-event bookings: no tab bar, just the one event
- If event mapping found gaps (doc events != Delphi events), show a **mapping step first** before the three panels:
  - Left: document event blocks
  - Right: Delphi events
  - User connects them with drag-drop or dropdown
  - Unmatched on either side highlighted

### Bottom Action Bar
- **"Apply N Approved Items"** -- disabled until at least one item is accepted; applies all accepted items across all events
- **"Reject All Remaining"** -- bulk reject everything not yet accepted
- **"Close"** -- dismiss popup without applying (confirmation dialog if items are pending)

---

## Detailed Design

### 1. Backend: New `extraction` Module (in-repo first)

Create `conference_services/booking_mirror/extraction/` inside the backend repo. This replaces the current dependency on `confserv_rlm` for local dev and will later be moved to `highgate_conference_services/confserv_rlm/`.

**Module structure:**

```
conference_services/booking_mirror/extraction/
  __init__.py
  document_parser.py      # Parse PDF/DOCX/XLSX into text segments
  event_mapper.py         # Map document event blocks to Delphi events
  section_extractor.py    # Per-section GPT extraction against catalog
  catalog_matcher.py      # Match extracted items to property catalog
  extraction_flow.py      # Orchestrate the full pipeline
  prompts.py              # GPT prompt templates
```

**Key files to modify:**

- [extraction_routes.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/api/extraction_routes.py) -- update `trigger_extraction` (line 160) to use new module instead of `_can_run_in_process()` import chain
- [extraction_schemas.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/api/extraction_schemas.py) -- add new schemas (currently has 8 classes: `UploadOut`, `ExtractionJobOut`, `ExtractionResultOut`, `ExtractionStatusOut`, `TriggerExtractOut`, `ApplyExtractionIn`, `ApplyExtractionOut`, `ExtractionJobBookingSummaryOut`)
- [extraction_persistence.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/persistence/extraction_persistence.py) -- add approval/rejection persistence (currently has 8 functions: `insert_extraction_job`, `update_extraction_job_status`, `list_latest_extraction_job_status_by_booking`, `get_extraction_job`, `insert_extraction_result`, `list_extraction_results`, `get_results_by_ids`, plus private mappers)

**CRITICAL -- Dependencies to add to backend `requirements.txt`:**

The backend repo does NOT have document parsing packages. Must add:
```
PyPDF2>=3.0          # PDF text extraction (matches automation repo)
python-docx>=1.1     # DOCX text extraction (matches automation repo)
openpyxl>=3.1        # XLSX text extraction (matches automation repo)
```

Do NOT use `pdfplumber` -- the automation repo uses `PyPDF2`. Follow the same package.

**CRITICAL -- OpenAI pattern to follow:**

The backend does NOT import `openai` directly. It resolves the API key via `_resolve_openai_key()` (extraction_routes.py lines 1079-1091) which reads `OPENAI_API_KEY` env or resolves `scrt-` prefix via Azure Key Vault. The actual GPT calls use `pydantic_ai`:

```python
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.providers.openai import OpenAIProvider
model = OpenAIChatModel("gpt-4o-mini", provider=OpenAIProvider(api_key=api_key))
```

The new extraction module MUST use the same pattern. Add `pydantic-ai>=0.0.14` and `openai>=1.0` to backend `requirements.txt`.

**CRITICAL -- Catalog loading pattern to reuse:**

The existing extraction routes already have helper functions (lines 943-1037) that load catalog context:

- `_load_property_items(cursor, property_id)` -- `SELECT ... FROM T_PROPERTY_ITEM WHERE mirror_property_id = %s AND is_active = 1`
- `_load_document_sections(cursor, property_id)` -- `SELECT ... FROM T_DOCUMENT_SECTION WHERE mirror_property_id = %s`
- `_load_section_rev_classes(cursor, property_id)` -- `SELECT ... FROM T_SECTION_REV_CLASS WHERE mirror_property_id = %s`
- `_load_events(cursor, booking_id)` -- `SELECT ... FROM T_EVENT WHERE mirror_booking_id = %s`

The new extraction module MUST reuse these functions (import from extraction_routes or refactor them into extraction_persistence). Do NOT rewrite these queries.

**CRITICAL -- Route registration pattern:**

Extraction routes are registered as a sub-router at `conference_services/booking_mirror/api/routes.py` lines 1282-1292:

```python
from conference_services.booking_mirror.api.extraction_routes import router as _extraction_router
router.add_router("", _extraction_router)
```

All new endpoints go into `extraction_routes.py` using the same `router` object. Effective URL prefix is `/api/booking-events/` (Django mounts Ninja at `/api/` in `backend/urls.py` line 15; booking_mirror router at `/booking-events` in `backend/api.py` line 18).

**CRITICAL -- Auth patterns:**

- Portal endpoints: `auth=None` + session token in URL path, validated via `_validate_session_token()` (lines 65-77)
- Staff endpoints: `auth=Auth()` -- JWT Bearer via `backend.auth.Auth` (HttpBearer + SimpleJWT)
- ALL new portal endpoints MUST use `auth=None` with session token validation
- ALL new staff endpoints MUST use `auth=Auth()`

### 2. Extraction Flow (Event-by-Event, Section-by-Section)

**Step 1: Document Parse** (`document_parser.py`)
- Accept file bytes + file extension string
- PDF: extract text via `PyPDF2` (NOT pdfplumber -- matches automation repo)
- DOCX: extract via `python-docx` (`docx.Document`)
- XLSX/CSV: extract via `openpyxl` / `csv`
- Output: `list[TextSegment]` where `TextSegment = { text: str, page: int|None, position: int }`

**Step 2: Event Mapping** (`event_mapper.py`)
- Input: parsed text segments + list of Delphi events from `_load_events(cursor, booking_id)`
- GPT call via `pydantic_ai.Agent`: "Given this document and these known events, identify which segments of text belong to which event"
- Handle **event count mismatch** (Barath requirement): if document has 7 event blocks but Delphi has 5 events, surface the gap (don't silently drop)
- Output: `list[EventMapping]` where `EventMapping = { event_id: int|None, event_name_in_doc: str, text_segments: list[str], confidence: float }`
- Single-event bookings: auto-assign all segments to the one event (skip GPT call)

**Step 3: Per-Section Extraction** (`section_extractor.py`)
- For each mapped event:
  - Load the property's enabled BEO sections via `_load_document_sections(cursor, property_id)`
  - Load catalog items per section via `_load_property_items(cursor, property_id)` and group using the SAME section-grouping logic as the existing `confserv_rlm/catalog_extractor.py` (resolution order: `beo_section` field -> `revenue_classification` via `section_rev_class` map -> `item_category_name` fallback -> "Other")
  - GPT call per section via `pydantic_ai.Agent`: "Given this event text and this catalog of items for [Food/Beverage/AV/etc.], extract line items with quantities, prices, and match to catalog IDs"
  - Respect catalog merge: load merge groups via `SELECT ... FROM confserv_property_catalog_merge_member` and exclude hidden IDs
- Output per section:

```python
@dataclass
class SectionExtractionResult:
    event_id: int
    section_name: str
    section_sf_id: str | None
    items: list[ExtractedItem]       # all extracted items for this section
    unmatched_text: list[str]        # text we couldn't parse into items

@dataclass
class ExtractedItem:
    item_name: str
    quantity: float | None
    unit_price: float | None
    confidence: float                # 0.0 to 1.0
    snippet: str                     # source text excerpt
    match_status: str                # MATCHED | REVIEW | NOT_AVAILABLE
    catalog_item_id: int | None      # property_item.id if matched
    catalog_item_sf_id: str | None   # property_item.salesforce_id if matched
    beo_section_sf_id: str | None    # document_section.salesforce_id
```

**Step 4: Catalog Matching** (`catalog_matcher.py`)
- GPT already returns matches with confidence in Step 3 (same pattern as existing `catalog_extractor.py`)
- Post-processing applies match_status thresholds:
  - confidence >= 0.7 -> `MATCHED` (matches existing threshold in extraction_routes.py line ~467)
  - 0.2 <= confidence < 0.7 -> `REVIEW`
  - confidence < 0.2 or no match -> `NOT_AVAILABLE`
- Enrich matched items with catalog defaults from `_load_property_items` result: `unit_price`, `serving_unit`, `sold_by_unit`, `admin_charge`, `gratuity`, `revenue_classification`

**Step 5: Result Persistence**
- Call existing `update_extraction_job_status()` for status progression: PARSING -> EXTRACTING -> MATCHING -> COMPLETE
- Call existing `insert_extraction_result()` for each extracted item with `mirror_event_id` and `beo_section` filled correctly
- Update `confserv_extraction_job.result_json` with structured per-event/per-section JSON via `update_extraction_job_status()`
- All results start with `user_accepted = NULL` (the column already exists in the DDL but is never set by current code)

### 3. Database Changes

**DDL file to modify:** [apply_confserv_extraction_ddl.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/management/commands/apply_confserv_extraction_ddl.py)

Add `ALTER TABLE` statements (MSSQL syntax) at the end of the existing DDL command. Do NOT modify existing CREATE TABLE statements.

**`confserv_extraction_result` -- new columns (ALTER TABLE ADD):**

Existing columns that are relevant:
- `user_accepted` BIT NULL -- already exists, currently never written. Will be used for approval state.
- `beo_section_sf_id` NVARCHAR(18) NULL -- already exists

New columns to ADD:
- `approved_at` DATETIME2(7) NULL
- `approved_by` NVARCHAR(200) NULL
- `rejected_at` DATETIME2(7) NULL
- `rejected_reason` NVARCHAR(500) NULL
- `target_event_id` BIGINT NULL -- overridden event (if user drags to different event via drag-drop)
- `target_beo_section` NVARCHAR(255) NULL -- overridden section (if user drags to different section)

**`confserv_extraction_job` -- new columns (ALTER TABLE ADD):**

- `extraction_mode` NVARCHAR(20) NOT NULL DEFAULT 'document'
- `events_mapped` INT NULL
- `events_total` INT NULL
- `event_gap_details` NVARCHAR(MAX) NULL

**CRITICAL -- DDL pattern:**

The existing DDL uses raw SQL strings with `IF NOT EXISTS` guards in MSSQL format. Follow the exact same pattern:

```python
ALTER_EXTRACTION_RESULT_SQL = """
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]') AND name = 'approved_at')
    ALTER TABLE [confserv].[confserv_extraction_result] ADD [approved_at] DATETIME2(7) NULL;
"""
```

### 4. API Changes

**Existing endpoints to modify (all in extraction_routes.py):**

1. `trigger_extraction` (line 160) -- replace `_can_run_in_process()` / `confserv_rlm` import with new `extraction.extraction_flow` module call
2. `get_extraction_status` (line 307, `GET /portal/{session_token}/extract/{job_id}/status`, response=`ExtractionStatusOut`, auth=None) -- add grouping by event/section in response
3. `apply_extraction` (line 364, `POST /portal/{session_token}/extract/{job_id}/apply`, body=`ApplyExtractionIn`, auth=None) -- change to apply ONLY results where `user_accepted = 1` (or `approved_at IS NOT NULL`); use `target_event_id`/`target_beo_section` if set

**New portal endpoints (add to extraction_routes.py, auth=None):**

```python
@router.post("/portal/{session_token}/extract/{job_id}/results/{result_id}/approve", auth=None)
def approve_extraction_result(request, session_token: str, job_id: int, result_id: int, body: ApproveResultIn):
    # Validate token -> job ownership
    # Update: user_accepted=1, approved_at=SYSUTCDATETIME(), approved_by=session_token
    # Optionally update: extracted_quantity, extracted_unit_price, target_beo_section, target_event_id from body

@router.post("/portal/{session_token}/extract/{job_id}/results/{result_id}/reject", auth=None)
def reject_extraction_result(request, session_token: str, job_id: int, result_id: int, body: RejectResultIn):
    # Update: user_accepted=0, rejected_at=SYSUTCDATETIME(), rejected_reason=body.reason

@router.patch("/portal/{session_token}/extract/{job_id}/results/{result_id}", auth=None)
def update_extraction_result(request, session_token: str, job_id: int, result_id: int, body: UpdateResultIn):
    # Update: target_event_id, target_beo_section (for drag-drop reassignment)

@router.post("/portal/{session_token}/extract/{job_id}/results/bulk-approve", auth=None)
def bulk_approve_results(request, session_token: str, job_id: int, body: BulkApproveIn):
    # body.result_ids: list[int] -- approve all at once

@router.get("/portal/{session_token}/extract/{job_id}/event-mapping", auth=None)
def get_event_mapping(request, session_token: str, job_id: int):
    # Return: event mapping with gaps (from extraction_job.event_gap_details)
```

**New schemas to add (extraction_schemas.py):**

```python
class ApproveResultIn(Schema):
    extracted_quantity: float | None = None   # override qty
    extracted_unit_price: float | None = None # override price
    target_beo_section: str | None = None     # override section (drag-drop)
    target_event_id: int | None = None        # override event (drag-drop)

class RejectResultIn(Schema):
    reason: str | None = None

class UpdateResultIn(Schema):
    target_event_id: int | None = None
    target_beo_section: str | None = None

class BulkApproveIn(Schema):
    result_ids: list[int]

class EventMappingOut(Schema):
    event_id: int | None
    event_name_in_doc: str
    delphi_event_name: str | None
    confidence: float
    items_count: int

class EventMappingStatusOut(Schema):
    mappings: list[EventMappingOut]
    events_total: int
    events_mapped: int
    has_gaps: bool
```

**Staff-side endpoints -- SKIP for now.** Staff already uses `session_link` as portal token (the `AgendaUploadContext` in the frontend already handles this -- `BookingEventsWorkspaceView.tsx` builds context with `bookingJob?.session_link` as `sessionToken`). Staff reuses portal endpoints via that token. Add dedicated staff JWT endpoints only if needed later.

### 5. Frontend: Three-Panel Review Inside LandingWelcomeModal

**CRITICAL -- Components NOT modified (main workspace stays untouched):**
- `EventDetailLineItemsPanel` -- unchanged
- `EventDetailItemRow` -- unchanged
- `EventDetailAddItemForm` -- unchanged
- `BookingEventsWorkspaceView` -- no new tabs/panels added (staff upload button already opens `LandingWelcomeModal` with `agendaUploadContext`)

**CRITICAL -- Existing modal sizing to understand:**

Current `LandingWelcomeModal` sizing (to be expanded for three-panel):
- Overlay: `position: fixed; inset: 0; zIndex: 2000; background: rgba(15, 23, 42, 0.45)`
- Inner box when `extracted`: `width: min(1100px, 100%); maxHeight: 92vh; overflowY: auto; padding: 24px 40px; borderRadius: 16`
- Inner box otherwise: `width: min(860px, 100%); padding: 28px 32px 32px`
- Three-panel needs: expand to `width: min(1400px, 95vw); height: 85vh` (remove maxHeight, use fixed height for panel layout)

**CRITICAL -- Drag-and-drop library already installed:**

`@dnd-kit/core` ^6.3.1, `@dnd-kit/sortable` ^10.0.0, `@dnd-kit/utilities` ^3.2.2 are in `package.json`. Used in `AdminTable.tsx`, `CsBookingsTable.tsx`, etc. Use `@dnd-kit` (NOT `react-dnd`) for drag-drop. The modal currently uses native HTML5 drag for file upload only (lines 152-158) -- item drag-drop must use `@dnd-kit`.

**CRITICAL -- What to replace in LandingWelcomeModal:**

The `extracted` view (lines 913-1076) currently renders a flat results list. Replace this ENTIRE block with the `ExtractionThreePanelView` component. The `LandingView` type stays the same (`'home' | 'uploading' | 'extracting' | 'extracted'`). The `handleApplyAndContinue` function (lines 175-194) must be rewritten to only apply `approved_at IS NOT NULL` results instead of auto-filtering MATCHED.

**CRITICAL -- How `handleApplyAndContinue` currently works (MUST change):**

Current behavior (lines 175-194):
1. Filters results where `match_status === 'MATCHED'` -> gets IDs
2. Calls `applyExtraction({ sessionToken, jobId, eventId: events[0].id, acceptedResultIds: matchedIds })`
3. Always targets `events[0].id` only
4. Swallows errors
5. Calls `onStartForm()` immediately

New behavior:
1. Collect all result IDs where local state has `approved: true`
2. Call `applyExtraction` with those IDs (backend checks `approved_at IS NOT NULL`)
3. Do NOT hardcode `events[0].id` -- each result has its own `target_event_id` or `mirror_event_id`
4. Show success/error feedback before closing
5. Invalidate `MirrorEventItems` cache tag (already happens -- line 408 of bookingEventsApi.ts)

**CRITICAL -- RTK Query existing pattern to follow:**

All endpoints in `bookingEventsApi.ts` use `builder.mutation` or `builder.query` inside `injectEndpoints`. Base URL: `` `${BASE}/portal/${encodeURIComponent(sessionToken)}/...` `` where `BASE = '/booking-events'` (line 35). Follow the exact same pattern for new endpoints.

**New component files (all in `src/pages/client/extraction/` folder):**

- `ExtractionThreePanelView.tsx` -- three-panel layout container
  - Receives: `results: ExtractionResult[]`, `events: BookingEventRow[]`, `sessionToken: string`, `jobId: number`, `onApplyDone: () => void`, `onClose: () => void`
  - Manages: local approval state (Map<resultId, {approved: boolean, overrides}>), active event tab
  - Uses `@dnd-kit/core` DndContext for drag-drop
  - Renders event tabs at top, three panels in flex row, action bar at bottom

- `ExtractionSourcePanel.tsx` -- Panel 1 (left, ~25% width)
  - Receives: `sourceText: string`, `highlightSnippet: string | null`
  - Renders document text with highlighted snippet (CSS `mark` tag or `background: yellow` span)

- `ExtractionItemsPanel.tsx` -- Panel 2 (center, ~40% width)
  - Receives: `results: ExtractionResult[]` (filtered to active event), `sections: DocumentSectionRow[]`, `approvalState: Map`, `onApprove/onReject/onEdit callbacks`
  - Groups results by `beo_section` (same order as `EventDetailLineItemsPanel`)
  - Each section: collapsible header with count + status summary
  - Each item: `ExtractionResultRow`

- `ExtractionResultRow.tsx` -- individual extraction result
  - Receives: `result: ExtractionResult`, `approved: boolean | null`, `onApprove`, `onReject`, `onEdit`
  - Layout: `[drag-handle] [checkbox] [name (editable)] [qty (editable)] [price (editable)] [confidence badge] [reject btn]`
  - Badge: `ConfBadge` component with `level` = `BADGE_MAP[match_status]` (existing: `{ MATCHED: 'high', REVIEW: 'low', NOT_AVAILABLE: 'manual' }`)
  - Drag: wrap in `@dnd-kit` `useDraggable` with `id = result.id`

- `ExtractionMappingPanel.tsx` -- Panel 3 (right, ~35% width)
  - Receives: `event: BookingEventRow`, `sections: DocumentSectionRow[]`, `existingItems: BookingEventItemFullRow[]`, `approvedResults: ExtractionResult[]`
  - Each section: `useDroppable` drop zone
  - Shows existing items greyed out, approved items as normal
  - Gap indicator per section: "N extracted / M existing"

- `ExtractionEventMapper.tsx` -- event mapping step (shown BEFORE three-panel when `event_gap_details` indicates mismatches)
  - Two columns: doc events (left) + Delphi events (right)
  - Dropdown or drag-drop to connect
  - "Continue to Review" button at bottom

**New RTK Query endpoints to add in `bookingEventsApi.ts` (inside existing `injectEndpoints`):**

```typescript
approveExtractionResult: builder.mutation<void, {
  sessionToken: string; jobId: number; resultId: number;
  body?: { extracted_quantity?: number; extracted_unit_price?: number;
           target_beo_section?: string; target_event_id?: number }
}>({
  query: ({ sessionToken, jobId, resultId, body }) => ({
    url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results/${resultId}/approve`,
    method: 'POST', body: body ?? {},
  }),
}),

rejectExtractionResult: builder.mutation<void, {
  sessionToken: string; jobId: number; resultId: number; reason?: string
}>({
  query: ({ sessionToken, jobId, resultId, reason }) => ({
    url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results/${resultId}/reject`,
    method: 'POST', body: { reason },
  }),
}),

updateExtractionResult: builder.mutation<void, {
  sessionToken: string; jobId: number; resultId: number;
  body: { target_event_id?: number; target_beo_section?: string }
}>({
  query: ({ sessionToken, jobId, resultId, body }) => ({
    url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results/${resultId}`,
    method: 'PATCH', body,
  }),
}),

bulkApproveExtractionResults: builder.mutation<void, {
  sessionToken: string; jobId: number; resultIds: number[]
}>({
  query: ({ sessionToken, jobId, resultIds }) => ({
    url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results/bulk-approve`,
    method: 'POST', body: { result_ids: resultIds },
  }),
}),
```

### 6. Apply Logic Changes

**Current `apply_extraction` behavior (extraction_routes.py lines 364-509):**

1. Receives `body: ApplyExtractionIn` with `{ event_id: int, accepted_result_ids: list[int] }`
2. Loads results via `get_results_by_ids(c, body.accepted_result_ids)`
3. Skips if `match_status` not in `("MATCHED", "REVIEW")`
4. Target event = `row["mirror_event_id"] or body.event_id` (fallback to body)
5. Dedup on `(mirror_event_id, item_name, beo_section)`
6. INSERT into `T_EVENT_ITEM` with `source="ai"` (MATCHED) or `"review"` (REVIEW)
7. Logs via `log_initial_values`

**New behavior (modify `apply_extraction`):**

1. Remove `accepted_result_ids` from body -- instead, query DB for all results where `user_accepted = 1` (or `approved_at IS NOT NULL`)
2. Remove `event_id` from body -- each result carries its own target via `target_event_id` or `mirror_event_id`
3. Keep the same dedup and INSERT logic
4. Use `target_event_id` if set (drag-drop override), else `mirror_event_id`
5. Use `target_beo_section` if set (drag-drop override), else `beo_section`
6. Keep `source = "ai"` for MATCHED, `source = "review"` for REVIEW/NOT_AVAILABLE
7. Keep `log_initial_values()` call

**New `ApplyExtractionIn` schema** -- simplify to just `{}` (empty body) or remove the body requirement. All selection is done via approve/reject endpoints beforehand.

---

## UX Flow (Step by Step)

### Flow for Client (via portal)

1. Client opens portal link -> `LandingWelcomeModal` appears (rendered inside `ClientPortalPage`)
2. Client clicks "Upload File" -> drag-and-drop area (existing `uploading` view, lines 636-900)
3. Client selects/drops a PDF/DOCX/XLSX (native HTML5 drag, `handleDrop`/`handleFileSelect`)
4. `handleUploadAndExtract()` fires: `uploadPortalDocument` -> `triggerExtraction` -> sets view to `extracting`
5. Popup shows progress bar (PARSING -> EXTRACTING -> MATCHING -> COMPLETE) with 2s polling via `useGetExtractionStatusQuery`
6. On `statusData.job.status === 'COMPLETE'`: view transitions to `extracted`
7. **NEW:** `extracted` view now renders `ExtractionThreePanelView` instead of flat results list
8. If `event_gap_details` indicates mismatches: `ExtractionEventMapper` shown first
9. Three-panel review: client sees source doc, extracted items by section, Delphi section drop zones
10. Client reviews each item: accept checkbox, reject button, edit qty/price inline, drag to different section
11. Client clicks "Apply N Approved Items" -> backend queries `WHERE user_accepted = 1`, writes to `booking_mirror_event_item`
12. RTK Query invalidates `MirrorEventItems` tag, popup closes via `onStartForm()`
13. Main workspace refreshes and shows the new items in their correct sections

### Flow for Staff (via workspace)

1. Staff clicks upload icon in `BookingEventsWorkspaceView` header -> `LandingWelcomeModal` opens with `context={agendaUploadContext}` (already wired -- `agendaUploadContext` uses `bookingJob?.session_link` as `sessionToken`)
2. Same flow as client (steps 3-13 above) -- the modal uses `data.sessionToken` for all API calls
3. After popup closes, workspace event detail shows new items alongside existing ones

---

## Cases Matrix

### Happy Path
1. Client uploads a well-structured agenda PDF for a 3-day conference
2. Document parser identifies 3 event blocks matching the 3 Delphi events
3. Per-section extraction finds ~80% of items in the property catalog
4. Three-panel popup shows all items, client reviews each one
5. Client accepts 45 items, rejects 3, drags 2 to different sections
6. Clicks "Apply 45 Approved Items" -- items appear in main workspace with changelog

### Edge Cases

| Case | Handling |
|------|----------|
| **Single-event booking** | Skip event mapping step; all items go to the one event; no event tabs in popup |
| **Event count mismatch (doc > Delphi)** | Event mapping step: extra doc events shown as unmapped; user can skip them or ask staff to create new Delphi events |
| **Event count mismatch (Delphi > doc)** | Event mapping step: unmapped Delphi events shown; doc may not cover all events |
| **Empty catalog for a section** | All items in that section show as NOT_AVAILABLE (red); client can still accept them as new items |
| **Duplicate items in document** | Merge duplicates by name+section before matching; sum quantities if ambiguous |
| **Item in wrong section** | Client drags item from Panel 2 to correct section drop zone in Panel 3 |
| **No events in booking** | Block extraction with "No events found -- sync from Delphi first" |
| **Unsupported file type** | Reject at upload (existing validation: pdf, docx, xlsx, xls, doc, csv, msg) |
| **File too large** | Reject at upload (existing 10MB limit) |
| **Extraction timeout** | GPT calls timeout at 120s per section; mark section as FAILED, continue others; show partial results |
| **All items NOT_AVAILABLE** | Likely wrong property catalog; show warning "No catalog matches found -- check property catalog" |
| **Re-extraction** | Allow re-uploading new document; creates new job; old results remain until replaced |
| **Catalog merge hidden items** | Exclude from matching (respect `usePropertyCatalogMergeHiddenIds`) |
| **Bold/markdown artifacts in catalog names** | Strip before matching (basic cleanup) |
| **Portal not initiated** | Show "Portal link required" (existing behavior in modal) |
| **ADLS upload fails** | Continue with in-memory file for local dev; fail for K8 path (existing behavior) |
| **Concurrent extractions on same booking** | Allow; each gets separate job_id; apply dedup prevents duplicate items |
| **User closes popup without applying** | Extraction results persist in DB; next popup open can resume review |
| **User partially approves then closes** | Approved items persist; re-open popup shows which items are already approved |

### Worst Cases

| Case | Handling |
|------|----------|
| **Completely unstructured document** | Parser returns single blob; event mapper can't identify events; all goes to first event with low confidence; most items REVIEW/NOT_AVAILABLE |
| **Document in wrong language** | GPT may still extract; low confidence scores; mostly REVIEW |
| **Scanned PDF (image-based)** | Return FAILED with "Document appears to be scanned -- please upload a text-based document" |
| **GPT returns invalid JSON** | Retry once; if still invalid, mark section as FAILED with error detail |
| **All GPT calls fail** | Job status FAILED; "AI extraction unavailable -- please try again later" |
| **Client approves item that staff already added manually** | Dedup catches it; skip with "already exists" note in apply response |
| **Drag-drop to wrong event** | User can undo by dragging back; or re-open popup to see current state |

---

## Build Sequence (exact order for a cheap agent)

### Phase 2a: Backend (in `D:/BlueOcean main/ConfServ/backend.highgate_conference_services`)

**Step 1: Dependencies**
- Add to `requirements.txt`: `PyPDF2>=3.0`, `python-docx>=1.1`, `openpyxl>=3.1`, `pydantic-ai>=0.0.14`, `openai>=1.0`
- Run `pip install -r requirements.txt`

**Step 2: DDL migration**
- Edit `conference_services/booking_mirror/management/commands/apply_confserv_extraction_ddl.py`
- Add ALTER TABLE statements with `IF NOT EXISTS` guards (MSSQL syntax) for all new columns
- Run `python manage.py apply_confserv_extraction_ddl`

**Step 3: Extraction module**
- Create `conference_services/booking_mirror/extraction/__init__.py`
- Create `document_parser.py` -- use `PyPDF2`, `python-docx`, `openpyxl`
- Create `prompts.py` -- GPT prompt templates for event mapping + section extraction
- Create `event_mapper.py` -- uses `pydantic_ai.Agent` with `OpenAIChatModel("gpt-4o-mini")`
- Create `section_extractor.py` -- per-section extraction with catalog context
- Create `catalog_matcher.py` -- post-process GPT output with confidence thresholds (0.7/0.2)
- Create `extraction_flow.py` -- orchestrate parse -> map -> extract -> match -> persist

**Step 4: Persistence updates**
- Add to `extraction_persistence.py`: `approve_result()`, `reject_result()`, `update_result_target()`, `bulk_approve_results()`, `list_approved_results_for_job()`

**Step 5: Schema updates**
- Add to `extraction_schemas.py`: `ApproveResultIn`, `RejectResultIn`, `UpdateResultIn`, `BulkApproveIn`, `EventMappingOut`, `EventMappingStatusOut`

**Step 6: Route updates**
- In `extraction_routes.py`: modify `trigger_extraction` to call `extraction.extraction_flow` instead of `confserv_rlm`
- In `extraction_routes.py`: modify `apply_extraction` to use `WHERE user_accepted = 1` instead of `accepted_result_ids` param
- In `extraction_routes.py`: add 5 new portal endpoints (approve, reject, update, bulk-approve, event-mapping)

### Phase 2b: Frontend (in `D:/BlueOcean main/ConfServ/frontend.highgate_conference_services`)

**Step 1: RTK Query endpoints**
- Add 4 new endpoints to `src/services/bookingEventsApi.ts` inside existing `injectEndpoints` block
- Follow exact same pattern as existing extraction endpoints (lines 381-408)

**Step 2: New components (create `src/pages/client/extraction/` folder)**
- `ExtractionResultRow.tsx` -- smallest unit, no dependencies on other new components
- `ExtractionSourcePanel.tsx` -- just renders text with highlights
- `ExtractionItemsPanel.tsx` -- uses `ExtractionResultRow`, groups by section
- `ExtractionMappingPanel.tsx` -- uses `@dnd-kit` droppable zones
- `ExtractionEventMapper.tsx` -- event gap resolution step
- `ExtractionThreePanelView.tsx` -- composes all panels, manages state

**Step 3: Wire into LandingWelcomeModal**
- In `LandingWelcomeModal.tsx`: replace lines 913-1076 (the `extracted` view flat list) with `<ExtractionThreePanelView />`
- Update modal sizing: when `view === 'extracted'`, use `width: min(1400px, 95vw); height: 85vh` instead of current `min(1100px, 100%); maxHeight: 92vh`
- Rewrite `handleApplyAndContinue` (lines 175-194) to call apply without `accepted_result_ids` -- backend handles the selection
- Use `@dnd-kit` for drag-drop (already installed: `@dnd-kit/core` ^6.3.1)

### Phase 2c: Integration and Polish
1. End-to-end testing with real hotel catalog data
2. Handle all edge cases from matrix
3. Performance: parallel section extraction (up to 5 concurrent GPT calls, matching existing `catalog_extractor.py` pattern)
4. Error handling and retry logic (1 retry on GPT JSON parse error, matching existing pattern)
5. Module extraction to `confserv_rlm` repo (copy `extraction/` folder, update `_can_run_in_process()` import path)

---

## Gotchas for the Implementing Agent

1. **Database is MSSQL (Azure SQL), not PostgreSQL.** All SQL must use MSSQL syntax (`NVARCHAR` not `VARCHAR`, `DATETIME2(7)` not `TIMESTAMP`, `BIT` not `BOOLEAN`, `SYSUTCDATETIME()` not `NOW()`, `TOP N` not `LIMIT N`). String params use `%s` not `$1`.

2. **Django cursor uses `connection.cursor()` from `django.db`.** No ORM models exist for extraction tables -- all queries are raw SQL via cursor. Follow the existing pattern in `extraction_persistence.py`.

3. **The backend runs on `connection.vendor == "microsoft"`.** Extraction endpoints return 503 on SQLite/non-Azure DB. The guard is at the top of most route handlers.

4. **OpenAI key resolution:** Use `_resolve_openai_key()` from `extraction_routes.py` (lines 1079-1091). Do NOT hardcode or use `os.environ` directly -- the function handles Key Vault `scrt-` prefix secrets.

5. **`pydantic_ai` is the GPT SDK**, not raw `openai`. The existing extraction pipeline uses `pydantic_ai.Agent` with structured output schemas. Follow the same pattern in `confserv_rlm/catalog_extractor.py`.

6. **Table constants** are in `conference_services/booking_mirror/persistence/tables.py`. Use `T_EXTRACTION_JOB`, `T_EXTRACTION_RESULT`, `T_EVENT_ITEM`, `T_PROPERTY_ITEM`, `T_DOCUMENT_SECTION`, `T_SECTION_REV_CLASS`, `T_EVENT`. Import from there, do NOT hardcode table names.

7. **Frontend uses `var(--admin-*)` CSS variables.** All new components must use these, not hardcoded colors. See workspace rule `confserv-ui-ux.mdc`.

8. **Dates in UI must use `formatUSDate()` from `@/lib/dateFormat`.** See workspace rule `us-date-format.mdc`.

9. **`ConfBadge` component** exists and is used in the current flat results list. Reuse it with `level` = `BADGE_MAP[match_status]`. Import from the same location as `LandingWelcomeModal`.

10. **The `applyExtraction` RTK mutation already invalidates `['MirrorEventItems']` tag** (line 408 of `bookingEventsApi.ts`). This causes `EventDetailLineItemsPanel` to refetch. No extra cache invalidation needed.

11. **Staff upload already works** -- `BookingEventsWorkspaceView` builds `agendaUploadContext` with `bookingJob?.session_link` as `sessionToken` and passes it to `LandingWelcomeModal` via the `context` prop. Do NOT add separate staff endpoints or UI.

12. **Catalog merge hidden IDs** -- the frontend uses `usePropertyCatalogMergeHiddenIds()` hook. The backend extraction module should similarly query `confserv_property_catalog_merge_member` to exclude hidden items from catalog matching.

---

## Key Decisions Resolved

1. **Auto-apply?** NO -- ALL items require explicit approval in the popup (Barath: "specific approval from the client, then only we can log to the main table")

2. **Where does review happen?** Inside `LandingWelcomeModal` popup -- the popup expands to show the three-panel layout after extraction. Main workspace components are untouched.

3. **Interaction model:** Mix of per-item accept/reject AND drag-and-drop (via `@dnd-kit`) for reassigning items to different sections/events.

4. **Staff endpoints:** SKIP separate JWT endpoints -- staff already reuses portal endpoints via `session_link` token.

5. **Document parsing library:** Use `PyPDF2` (not `pdfplumber`) to match the automation repo.

6. **GPT SDK:** Use `pydantic_ai` with `OpenAIChatModel("gpt-4o-mini")` to match existing extraction pipeline.

## Open Decisions (need your input)

1. **Event mapping UI:** Show event gaps as a **blocking step** (must resolve before seeing section results) or as a **warning** (can proceed with best-guess mapping)?

2. **Catalog prerequisite:** Block extraction if property catalog is empty, or allow it and flag everything as NOT_AVAILABLE?

---

## Follow-up phases (post-ship — updated 2026-05-26)

**Shipped to main (2026-05-25):** Phase 2 extraction + source DnD + history source panel. PRs **5486** BE / **5487** FE. DB applied dev+prod. Session: `sessions/prabudeva/2026-05-25-t5-extraction-source-dnd-shipped/SESSION.md`.

**Mon 2026-05-25 call:** Barath — cleanup first, Larissa Tuesday; no scope creep. Hotel Bardo-only demos already in use. Meeting: `meetings/2026-05-25_conf-serv-internal-daily/MEETING.md`.

### P0 — Make extraction real in prod

1. **Deploy FE + BE from `main`** (PRs **5487** / **5486**) and run prod smoke:
   - Upload BEO → three-panel modal opens
   - Approve/reject items → Apply writes to `booking_mirror_event_item`
   - Drag source line → section → new **REVIEW** row
   - Applied item → workspace **Source** tab shows text + highlight

2. **Wire K8/Logic App to the new extraction module**  
   Prod K8 still runs `catalog_extract_flow.py`. Until the `confserv_rlm` bridge points at `backend.../booking_mirror/extraction/`, prod extractions won't use the new event-by-event pipeline. See `highgate_conference_services/confserv_rlm/extraction_backend_bridge.md`.

3. **Populate `source_document_text` on K8 jobs**  
   Without this, the Source panel and History **Source** tab are empty for K8 extractions (local Django dev path works; K8 path doesn't).

### P1 — Complete the extraction product loop

4. **Event mapping + gap UI in the popup** (`popup-event-mapper`)  
   Show which agenda events map to Delphi events, surface gaps, allow drag reassignment between events. Core backend exists; UI is the main gap.

5. **Client portal extraction path**  
   Same three-panel flow in `LandingWelcomeModal` for `/client/:token` — upload → review → approve → apply. Staff path works; client end-to-end needs validation after deploy.

6. **End-to-end K8 validation**  
   P3 "done when": agenda PDF ↔ Delphi events with **gaps visible** on the **production** extraction path (not just local dev).

### P2 — Quality / polish

7. **Toast on failed drag-create** — silent failure today when dropping a source line fails.
8. **Refetch items panel** after dragging a result to another section — middle panel can show stale grouping.
9. **Legacy applied items** — rows applied before deploy have no `extraction_result_id`; Source tab empty until re-applied.
10. **Close stale plan todos** — `popup-result-row` shipped; mark complete or finish any missing accept/reject/drag polish.

### Phase 3 — Cleanup (Mon call, before new features)

11. **Exact PDF preview** in source panel — show uploaded PDF, not re-rendered text (Kasun).
12. **Simplify source panel** — don't over-categorize (Sasindu design question deferred).
13. **English only** — translate if needed, never invent values.

~~Hotel Bardo only in demos~~ — already in use (removed from active cleanup).

### P3 — Extraction-adjacent (after core works)

15. **T6 — Delphi catalog label cleanup** — clean labels in extraction UI (unblocked after T5 ship; Barath says later).
16. **T8 — Multi-event BEO grouping rules** — hotel-defined rules; feeds gap/mapping UX.
17. **Module migration to `confserv_rlm`** — scaffolding done; **runtime K8 routing** (P0 #2) is the real follow-through.

### Suggested order

```
P0 deploy + smoke → P0 K8 bridge + source_document_text
  → Phase 3 cleanup (PDF preview, source panel)
  → Larissa validation → P1 client portal E2E
  → P1 event mapper/gaps UI → P1 K8 E2E gaps
  → P2 polish → P3 T6/T8
```
