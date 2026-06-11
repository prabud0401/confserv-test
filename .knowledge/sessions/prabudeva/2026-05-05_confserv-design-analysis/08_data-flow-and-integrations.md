# 08 — Data Flow & Integrations

> How data moves through the system — Delphi, Graph, OpenAI extraction, Blob storage, and the portal database. Pipeline design for correctness and reliability.

---

## A. System landscape

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   DELPHI     │     │  MS GRAPH    │     │   OPENAI     │
│ (Salesforce) │     │  (Email)     │     │ (Extraction) │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                     │                     │
       │ REST API            │ Graph API           │ Chat Completions
       │                     │                     │
┌──────┴─────────────────────┴─────────────────────┴──────────────────┐
│                                                                       │
│                    CONFSERV BACKEND (Django)                          │
│                                                                       │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────────┐   │
│  │ Delphi     │ │ Graph      │ │ Extraction │ │ Portal/BEO     │   │
│  │ Service    │ │ Client     │ │ Service    │ │ Services       │   │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └────────┬───────┘   │
│        │               │               │                 │           │
│  ┌─────┴───────────────┴───────────────┴─────────────────┴───────┐  │
│  │                    AZURE SQL DATABASE                           │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                    AZURE BLOB STORAGE                           │  │
│  │  (source docs, extraction JSON, BEO renders, email attachments)│  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                       │
└───────────────────────────────────────────────────────────────────────┘
       │                     │
       │ REST API            │ WebSocket/SSE
       │                     │
┌──────┴───────┐     ┌──────┴───────┐
│   ADMIN      │     │   CLIENT     │
│   FRONTEND   │     │   PORTAL     │
│  (React SPA) │     │  (React SPA) │
└──────────────┘     └──────────────┘
```

---

## B. Data pipeline 1: Delphi → Portal (Contract sync)

### Purpose
Bring signed contracts into the portal's "Pending" bucket automatically.

### Current state
- `delphi_router` exposes `/contracts/` — on-demand fetch
- No scheduled sync, no local storage of contract list

### Better solution: Scheduled sync job

```
┌─────────────────────────────────────────────────────────────────┐
│  DELPHI CONTRACT SYNC (runs every 15 minutes)                    │
│                                                                  │
│  1. Query Delphi: GET contracts WHERE status = 'Signed'          │
│     AND signed_date >= last_sync_timestamp                       │
│                                                                  │
│  2. For each new contract:                                       │
│     a. Check if already exists in portal DB (by Delphi ID)      │
│     b. If new: Create ConfServEvent with lifecycle = 'pending'  │
│     c. Pull related data: events, rooms, client contact info    │
│     d. Store in portal DB with delphi_contract_id reference     │
│     e. Log: "New contract from Delphi: {name}"                  │
│                                                                  │
│  3. Update last_sync_timestamp                                   │
│                                                                  │
│  4. If sync fails: retry 3x with exponential backoff            │
│     On persistent failure: alert CS team via notification        │
└─────────────────────────────────────────────────────────────────┘
```

### Data model for sync tracking

```python
class ConfServDelphiSync:
    id: UUID
    sync_type: str  # 'contract_feed' | 'catalog_refresh' | 'staleness_check'
    last_run_at: datetime
    last_success_at: datetime
    records_synced: int
    status: str  # 'success' | 'partial_failure' | 'failed'
    error_message: str | None
    next_scheduled: datetime
```

### Delphi catalog sync (already partially built)
- `extract_delphi_fields` command exists — good
- Run weekly (or on-demand when property team updates options)
- Stores: picklists, menu items, room types, AV equipment per hotel
- These populate the dropdowns in both admin and client portals

---

## C. Data pipeline 2: Customer → Portal (Submission intake)

### Path A: File upload + AI extraction

```
Customer uploads file
       │
       ▼
┌──────────────────┐
│  Blob Storage    │  ← Store original file (source of truth)
│  container:      │
│  hgconfserv/     │
│  uploads/{event_id}/{filename}
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Extraction      │  ← OpenAI GPT-4 with structured output
│  Service         │
│                  │  Input: file content (text or OCR)
│                  │  System prompt: hotel-specific field schema
│                  │  Output: structured JSON per field
│                  │          + confidence scores
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Validation &    │  ← Validate against Delphi catalog
│  Mapping         │
│                  │  • Map extracted values to Delphi picklist IDs
│                  │  • Flag values not in picklist (low confidence)
│                  │  • Compute per-field confidence
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Store results   │  ← Create/update ConfServSubmission
│                  │     with per-field: value, confidence, source='upload'
│                  │  ← Store extraction JSON in Blob
│                  │  ← Create ConfServFieldChange events (initial)
└──────────────────┘
```

### Extraction prompt structure (per hotel)

```json
{
  "system": "You are extracting banquet event order (BEO) requirements from a document for {hotel_name}. Extract values for the following fields. For each field, provide the extracted value and a confidence score (0.0-1.0). If a field is not mentioned in the document, return null with confidence 0.",
  "fields": [
    {"id": "room_layout", "label": "Room Layout", "type": "picklist", "options": ["Theater", "Classroom", "U-Shape", "Banquet", "Reception"]},
    {"id": "am_break_menu", "label": "AM Break Menu", "type": "picklist", "options": ["Continental", "Continental Plus", "Executive", "Custom"]},
    ...
  ],
  "response_format": {
    "type": "json_schema",
    "schema": { ... structured output schema ... }
  }
}
```

### Path B: Manual form entry

```
Customer fills form fields
       │
       ▼ (autosave every 30s)
┌──────────────────┐
│  Draft storage   │  ← PATCH /api/portal/{token}/autosave
│                  │     Stores partial submission as JSON
│                  │     source = 'portal' per field
│                  │     confidence = 1.0 (human-entered)
└────────┬─────────┘
         │
         ▼ (on Submit)
┌──────────────────┐
│  Finalize        │  ← Validate all required fields present
│  submission      │  ← Transition lifecycle: initiated → engaged
│                  │  ← Create ConfServFieldChange events
│                  │  ← Notify CS (in-app + optional email)
└──────────────────┘
```

### Path C: Email-driven changes

```
Customer sends email
       │
       ▼
┌──────────────────┐
│  Graph polling   │  ← poll_emails command (runs every 5 min)
│  (or webhook)    │     Fetches new messages from service mailbox
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Email matching  │  ← Match to project by:
│                  │     1. Thread ID (replying to system email)
│                  │     2. Sender email → client → events
│                  │     3. Subject line patterns (booking ref)
│                  │     4. AI classification (fallback)
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Store email     │  ← ConfServInboundEmail record
│                  │  ← Blob: attachments
│                  │  ← ConfServEmailLog entry
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Change parsing  │  ← AI analyzes email body for change intent
│  (optional)      │     "Can we change lunch to Exec Lunch B?"
│                  │     → Suggested field change (not auto-applied)
│                  │     → CS sees suggestion in Email Thread tab
└──────────────────┘
```

---

## D. Data pipeline 3: Portal → Delphi (BEO push)

### Pre-push validation

```
CS clicks "Submit to Delphi"
       │
       ▼
┌──────────────────┐
│  Validate        │  ← Check all required Delphi fields have values
│                  │  ← Check all fields are in 'accepted' or 'modified' status
│                  │  ← Check e-sign captured
│                  │  ← Check no pending customer changes
│                  │  
│  If invalid:     │  → Show error with specific missing items
│  If valid:       │  → Show push preview
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Push preview    │  ← Display: "These values will update Delphi:"
│                  │     Field-by-field list of what will be written
│                  │     CS confirms: "Push to Delphi"
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Queue push      │  ← Create async job (Celery or Django-Q)
│                  │     Status: 'queued' → 'pushing' → 'success'/'failed'
│                  │  ← Transition lifecycle: signed → pushing
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Execute push    │  ← Map portal field values to Delphi API format
│                  │  ← POST/PATCH to Delphi objects:
│                  │     • nihrm__BookingEvent__c (room, setup)
│                  │     • nihrm__EventItem__c (catering, AV items)
│                  │     • Related objects per field type
│                  │
│  On success:     │  ← Transition: pushing → pushed → finalized
│                  │  ← Record delphi_push_timestamp, delphi_record_ids
│                  │  ← Portal becomes read-only for this BEO
│                  │  ← Notify CS: "Push complete"
│                  │
│  On failure:     │  ← Log error details
│                  │  ← Transition: pushing → push_failed
│                  │  ← Notify CS with error + retry option
│                  │  ← Store failed payload for debugging
└──────────────────┘
```

---

## E. Data pipeline 4: Delphi → Portal (Staleness detection)

### Purpose
After push, detect if Delphi data has been modified externally (by hotel ops, F&B, etc.)

### Mechanism

```
Staleness check (runs daily or on-demand)
       │
       ▼
┌──────────────────┐
│  For each pushed │  ← Query Delphi for current field values
│  BEO:            │     of the records we pushed to
│                  │
│  Compare:        │  ← Portal's "pushed values" vs Delphi's current
│                  │
│  If different:   │  ← Set staleness_flag = True on portal BEO
│                  │  ← Store delphi_current_values snapshot
│                  │  ← Show amber badge: "Delphi updated since push"
│                  │
│  If same:        │  ← staleness_flag = False (all good)
└──────────────────┘
```

### UI implication
- Portal BEO shows: "⚠️ Delphi has been updated since this portal version (last checked: May 5, 3:00 PM)"
- Future: side-by-side view of portal version vs current Delphi version

---

## F. Data pipeline 5: E-sign flow

```
CS generates final BEO document
       │
       ▼
┌──────────────────┐
│  BEO Renderer    │  ← Generate formatted BEO using hotel template
│                  │     Output: HTML (for portal view) + PDF (for download)
│                  │  ← Store rendered PDF in Blob
│                  │  ← Create version snapshot (this is the "sign version")
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Send e-sign     │  ← Email customer: "Your BEO is ready for review & signature"
│  request         │     Link to portal → final BEO view + signature area
└────────┬─────────┘
         │
         ▼ (customer signs)
┌──────────────────┐
│  Capture         │  ← Store signature data:
│  signature       │     • Signature image (canvas/typed)
│                  │     • Signer name, email, IP, timestamp
│                  │     • BEO version hash (what they signed)
│                  │  ← Transition: approved → signed
│                  │  ← Notify CS: "Customer signed BEO"
│                  │  ← Portal becomes read-only for customer
└──────────────────┘
```

### Signature integrity
- Hash the BEO document content at signing time
- Store hash alongside signature
- If BEO is ever questioned: verify hash matches stored document
- This proves the customer signed THIS exact version

---

## G. Real-time updates (WebSocket/SSE)

### Events to broadcast

| Event | Who sees it | Channel |
|-------|-------------|---------|
| New contract from Delphi | CS team | `ws://admin/{property_id}` |
| Customer opened portal link | Assigned CS | `ws://admin/{event_id}` |
| Customer submitted requirements | Assigned CS | `ws://admin/{event_id}` |
| CS approved field | Customer (if viewing) | `ws://portal/{token}` |
| CS requested changes | Customer | `ws://portal/{token}` (+ email) |
| Email received | CS in workspace | `ws://admin/{event_id}` |
| Delphi push completed | CS | `ws://admin/{event_id}` |

### Implementation
- Django Channels with Redis backend
- Or simpler: Server-Sent Events (SSE) with polling fallback
- Frontend: RTK Query with cache invalidation on events

---

## H. Error handling & resilience

### Delphi API failures
- **Timeout:** 30s per request, retry 3x with exponential backoff
- **Auth failure:** Refresh token automatically, retry once
- **Rate limit:** Queue and space requests (max 10/min to Delphi)
- **Data error:** Log, alert CS, provide manual override path

### Graph API failures
- **Polling failure:** Log, retry next cycle (5 min)
- **Send failure:** Queue email, retry 3x, then alert CS "email not sent"
- **Auth failure:** Re-acquire token via MSAL

### OpenAI extraction failures
- **Timeout:** 60s for extraction, retry once
- **Bad output:** Validate JSON schema, reject malformed, retry with stricter prompt
- **Low quality:** If overall confidence < 50%, flag for manual review
- **Cost control:** Max 3 extraction attempts per file, then manual

### Blob storage failures
- **Upload failure:** Retry 3x, then show error to user
- **Download failure:** Serve from cache if available, retry

---

## I. Data consistency rules

### Source of truth hierarchy
1. **During portal work:** Portal DB is source of truth
2. **After Delphi push:** Delphi is source of truth
3. **Conflicts:** Portal shows warning, CS decides

### Immutability rules
- Customer's original submission values are NEVER modified (stored as `customer_asked`)
- Field changes are append-only events (new event per change, never update in place)
- Deleted data is soft-deleted (flagged, never physically removed)
- E-signed documents are immutable (hash-verified)

### Versioning strategy
- Every meaningful state change creates a version snapshot
- Snapshot = full field state at that point in time
- Diffs computed on demand between any two versions
- Minimum snapshot triggers: submission, bulk approval, Delphi push, e-sign

---

## J. Performance considerations

### Caching strategy
- **Delphi catalog** (picklists, menus): Cache in Redis, TTL 1 hour, refresh on demand
- **Portal token resolution:** Cache resolved program/events, TTL 5 min
- **BEO renders:** Cache rendered HTML/PDF in Blob, invalidate on field change
- **Dashboard counts:** Real-time via SQL aggregates (indexed queries) OR materialized every 30s

### Database indexing priorities
- `ConfServEvent.lifecycle_state` + `property_id` + `assigned_to` (dashboard queries)
- `ConfServFieldChange.event_id` + `created_at` (activity log)
- `ConfServPortalLink.token` (portal resolution — unique index)
- `ConfServInboundEmail.sender_email` + `received_at` (email matching)
- `ConfServDelphiSync.sync_type` + `next_scheduled` (job scheduling)

---

## Summary: Integration health checklist

| Integration | Current state | What's needed |
|-------------|---------------|---------------|
| Delphi contracts | On-demand API | Scheduled 15-min sync job |
| Delphi catalog | Management command | Weekly auto-refresh + cache |
| Delphi push | Not implemented | Async job with validation + retry |
| Delphi staleness | Not implemented | Daily check job + UI flag |
| Graph inbound | Polling works | Improve matching (multi-signal) |
| Graph outbound | Not in portal | Compose-from-workspace endpoint |
| OpenAI extraction | Works (text + file) | Add hotel-specific schemas, validation |
| Blob storage | Works | Add BEO render storage, version snapshots |
| Real-time | Not implemented | WebSocket/SSE for key events |
| E-sign | Not implemented | New pipeline end-to-end |
