# 02 — Gaps & What's Missing

> Comparing Kasun's Claude design, Barath's spec (May 1), and the current codebase — what's **not there yet**.

---

## A. Design Gaps (Claude Prototype vs DESIGN_PROMPT.md spec)

### 1. Three-bucket dashboard is NOT implemented in the artboards
- **Spec says:** Three tabs — Pending (Delphi feed), Initiated (waiting on customer), In Progress (customer engaged)
- **Design shows:** A single unified submissions table with status filter tabs (All, Pending, In Progress, etc.)
- **Gap:** The three-bucket IA is the core internal workflow — the design treats it as a flat filter, not as three distinct operational modes with different actions and data

### 2. "Initiate" flow is completely missing
- **Spec says:** CS selects a contract from Pending tab → clicks "Initiate" → composes intro email → generates portal link
- **Design shows:** Nothing — no initiate action, no email compose within this flow, no portal link generation UI
- **Gap:** This is the critical CS action that kicks off the entire customer engagement

### 3. Agenda sidebar is absent
- **Spec says:** Left edge or collapsible sidebar showing all events/sessions across days with BEO indicators
- **Design shows:** No agenda concept — artboards jump straight to individual event review
- **Gap:** Multi-day programs are the norm; CS needs to see which events have BEOs and which are informational

### 4. Email Thread tab is minimal
- **Spec says:** Full conversation thread (like Outlook), compose new emails, includes inbound customer-initiated emails
- **Design shows:** A simple email list in the right rail of artboard 01 — no compose, no thread view, no inbound indicator
- **Gap:** Email is the primary communication channel; CS needs to compose, read threads, and see customer-originated emails

### 5. Activity Log tab is missing
- **Spec says:** Chronological audit trail — who, when, which field, old → new, filterable
- **Design shows:** Not present in any artboard
- **Gap:** Audit is a hard requirement (Barath explicit)

### 6. Comparison View (3-column) is missing
- **Spec says:** Customer Asked | CS Changed To | Final — full BEO at a glance, every field as a row
- **Design shows:** Not mocked
- **Gap:** This is the "killer feature" for accountability and customer transparency

### 7. Versions tab is surface-level
- **Spec says:** Revision history with snapshot diffs between versions
- **Design shows:** A simple version list in artboard 01 — no diff, no comparison
- **Gap:** CS needs to see what changed between revisions to catch regressions

### 8. Customer final BEO + E-sign screen is missing
- **Spec says:** Formatted BEO document (hotel format) + electronic signature area + read-only after sign
- **Design shows:** Not mocked — step 3 shows review/submit but not the post-approval signing step
- **Gap:** E-sign is the portal's terminal action before Delphi push

### 9. Delphi staleness indicator is missing
- **Spec says:** Amber badge when Delphi data is newer than portal copy
- **Design shows:** A "Delphi sync pill" in the admin header (artboard) but no per-field or per-BEO staleness
- **Gap:** Property teams need to know when the portal version is outdated

### 10. Multi-event navigation for customers is incomplete
- **Spec says:** Agenda left panel for multi-event programs, progress per event, per-event or per-group fill
- **Design shows:** Single-event form fill only (artboard 03)
- **Gap:** Real conferences have 10-30 events across multiple days

### 11. Upload flow (Option A) is minimal
- **Spec says:** Drag-drop → processing state → AI extraction → review form
- **Design shows:** An upload drop zone exists in artboard 03 but no processing/loading state, no extraction-to-form transition
- **Gap:** The upload flow needs clear state progression

---

## B. Codebase Gaps (What the backend doesn't have yet)

### 1. Three-bucket query/state machine
- Backend has `ConfServEvent` and `ConfServSubmission` but no explicit **lifecycle state** that maps to Pending/Initiated/Engaged
- No "initiation" event recorded that moves a contract from bucket 1 → bucket 2
- No timestamp for "portal link sent" vs "customer first opened" vs "customer first submitted"

### 2. E-sign capability
- No signature model, no signature capture endpoint
- No "signed" status in the BEO order lifecycle
- No integration with e-sign services (DocuSign, Adobe Sign, or custom)

### 3. Delphi staleness detection
- No mechanism to compare portal BEO version against Delphi's current state
- No polling/webhook from Delphi to detect external changes
- No "last synced" timestamp per field or per BEO

### 4. Customer portal "read-only after sign" enforcement
- Portal link resolves to event data, but no flag to lock it post-signature
- No state that says "this portal is now read-only because BEO was finalized"

### 5. Comparison view data structure
- No way to query "customer original submission" vs "CS final" vs "Delphi final" per field
- Revision model exists but isn't structured for 3-column comparison

### 6. Real-time Delphi contract feed
- Contracts come from Delphi but there's no **automatic sync** to populate the Pending bucket
- `delphi_router` has contract endpoints but they're on-demand, not a live feed

### 7. Multi-event program structure
- Events exist individually but no **program/group** entity that binds related events
- No "agenda" model that shows all events in a program with their BEO status
- No event-to-BEO cardinality rules (1:1 vs many:1)

### 8. Email compose from portal
- Inbound email ingestion works (Graph polling)
- Outbound email compose from the BEO workspace is not implemented
- CS can't send emails to customers from within the portal UI

### 9. Version diff computation
- Revisions are stored but no service computes the diff between two versions
- No "what changed" API endpoint for the Versions tab

### 10. Hotel-specific BEO template/format
- No model for "this hotel's BEO document layout"
- BEO renderer exists (`beo_renderer`) but it's generic, not hotel-branded

---

## C. Process/Knowledge Gaps (Questions still unanswered)

### 1. From Barath (May 1 — still open)
- Should there be a **4th bucket** (Completed/Pushed to Delphi)?
- What's the exact **cutoff rule** for "portal read-only, Delphi only"?
- How are **inbound customer emails** matched to projects? (sender? subject? booking ref?)
- **Concurrent edit policy** — what if CS and customer are both active?
- **Manager approval** — is there a level above CS before Delphi push?

### 2. From hotel properties (never asked yet)
- BEO cardinality: which events need BEOs, one-to-one vs many-to-one?
- What does the hotel's **printed BEO** actually look like? (format to match)
- Per-hotel **option lists** — are they in Delphi already or need manual setup?
- **Multi-property** — do CS people work across hotels or only their assigned one?

### 3. From engineering (blocking implementation)
- Azure Repos **force-push permission** for `dev` branch (TF401027 error from April session)
- **Sandbox Delphi credentials** for testing contract feed
- **Graph production credentials** for email polling
- **E2E test environment** setup

---

## D. Design System Gaps

### 1. Dark mode artboards don't exist
- Tokens define dark theme CSS variables but no artboard shows dark mode
- Need at least one admin + one client dark mode mockup

### 2. Responsive/tablet views not mocked
- Spec says "desktop-first but tablet for client portal"
- No responsive breakpoint mockups exist

### 3. Empty states not designed
- What does Pending look like with 0 contracts?
- What does the customer see if all events are already submitted?
- Error states (Delphi offline, extraction failed) not shown

### 4. Loading/transition states not designed
- AI extraction processing state
- Delphi sync in progress
- Email sending confirmation
- Portal link generation

---

## Summary: Priority gaps to fill

| Priority | Gap | Why it matters |
|----------|-----|---------------|
| **P0** | Three-bucket dashboard | Core IA mismatch — blocks internal portal build |
| **P0** | Initiate flow | The starting action for every customer engagement |
| **P0** | E-sign | Terminal action — without it the flow is incomplete |
| **P1** | Email thread + compose | Primary communication channel |
| **P1** | Activity log | Hard requirement from Barath |
| **P1** | Comparison view | Accountability feature |
| **P1** | Multi-event navigation | Real programs have many events |
| **P2** | Agenda sidebar | Context for multi-day programs |
| **P2** | Delphi staleness | Trust signal for CS team |
| **P2** | Version diffs | Review efficiency |
| **P3** | Dark mode mockups | Quality polish |
| **P3** | Empty/error states | Production readiness |
