# 03 — Improvements & Better Approaches

> What can be **improved** — better UX, smarter architecture, stronger patterns than what's currently designed or built.

---

## A. UX Improvements

### 1. Dashboard: Context-aware cards instead of flat table

**Current design:** A table with columns (client, event, status, dates). Works for small lists.

**Better:** Cards with **contextual density** per bucket:
- **Pending bucket** → Show contract summary + "days since signed" + one-click Initiate with email template preview
- **Initiated bucket** → Show "days waiting" prominently + customer engagement indicator (opened? started?) + Quick Remind action
- **Engaged bucket** → Show field completion %, last customer activity timestamp, next CS action needed

Each bucket is a **different UX** because the CS person's mental model is different in each state. A table flattens all states into one layout which loses context.

### 2. BEO Workspace: Progressive disclosure over information overload

**Current design:** Everything visible at once — all sections expanded, all fields shown.

**Better:** **Section-level status roll-up** with expand-on-demand:
- Each section header shows: "Catering — 8/12 fields approved, 2 need review, 2 AI-extracted"
- Collapsed by default; sections with action items auto-expand
- **Keyboard navigation** (j/k between sections, Enter to expand, Tab between fields)
- "Show only items needing attention" filter toggle

### 3. Client portal: Guided rather than overwhelming

**Current design:** Step 2 shows all fields at once in categories.

**Better:** **Smart sequencing** based on what AI already extracted:
- If upload succeeded: Show pre-filled form with highlights on "needs your confirmation" fields only
- If manual: Progressive — one category at a time, collapsible after completion
- **Confidence-based ordering:** Show low-confidence AI extractions first (they need human attention)
- **Smart defaults:** Pre-fill from Delphi history if returning customer

### 4. Email thread: Conversation-first, not list-first

**Current design:** Simple email list.

**Better:** **Threaded conversation view** (like Gmail/Slack):
- Show latest exchange at top
- Inline reply/compose without page change
- **Email → field change** linking: when an email says "change menu to vegetarian," show the affected field with a "Apply" button
- **Unresolved items** badge on emails that mention changes not yet applied

### 5. Status system: Reduce cognitive load

**Current design:** Multiple badge types (StatusBadge, LinkBadge, ConfBadge, SourcePill) — 4+ visual indicators per field.

**Better:** **Single composite indicator** per field that stacks context:
- One chip showing: `[AI ✓ 94%] Approved` or `[Manual] Needs Review` or `[Email] Changed`
- Hover/click for full provenance detail
- Color alone communicates urgency (green = done, amber = needs attention, red = blocked)

### 6. Comparison view: Interactive, not static table

**Current design (spec):** 3-column table.

**Better:** **Interactive diff with filters:**
- Default: Show only fields where values differ (hide matching fields)
- Toggle: Show all fields
- Filter by: section, change source, change date
- Click any row → jump to that field in the BEO workspace
- Export to PDF for customer communication

---

## B. Architecture Improvements

### 1. Event sourcing for audit trail

**Current approach:** `ConfServAuditLog` stores events — good. But:
- Changes are recorded **alongside** current state — if code has bugs, audit can be inconsistent
- No way to "replay" state from events

**Better:** **Event-sourced field changes:**
- Every field change is an immutable event: `{field, old_value, new_value, actor, timestamp, source, reason}`
- Current state is computed by replaying events (or cached as a materialized view)
- Comparison view becomes trivial: filter events by version/actor
- Audit trail is **the data**, not a side effect

**Pragmatic version:** Keep the current model structure but add a `ConfServFieldChange` event table that's append-only. The "current state" table is a projection. This gives audit correctness without full event sourcing complexity.

### 2. Lifecycle state machine with explicit transitions

**Current approach:** Status is a text field updated directly.

**Better:** **Explicit state machine** with defined transitions:
```
Contract signed (Delphi) 
  → Pending [CS can: Initiate, Assign, Defer]
    → Initiated [CS can: Remind, Revoke, View portal activity]
      → Customer Engaged [CS can: Review, Approve, Request Changes, Compose Email]
        → All Approved [CS can: Generate final BEO, Request e-sign]
          → Signed [CS can: Push to Delphi]
            → Pushed [System: Monitor staleness]
              → Finalized [Read-only in portal]
```
- Each transition has **preconditions** (e.g., can't push to Delphi if any field is "Pending Review")
- Each transition triggers **side effects** (e.g., Initiate → send email, create portal link, log audit)
- **Invalid transitions are impossible** at the API level (not just UI)

### 3. Optimistic UI with conflict resolution

**Current approach:** Standard request-response.

**Better for BEO workspace:**
- CS person edits a field → UI updates immediately
- Background save to server
- If conflict (customer submitted meanwhile): show merge dialog
- **Real-time presence:** If CS and customer are both looking at the same BEO, show indicators

### 4. Delphi sync as a background job, not user action

**Current approach:** CS manually triggers "Submit to Delphi."

**Better:** Add **pre-push validation** as a background check:
- When CS clicks "Submit to Delphi," validate all required Delphi fields are present
- Show preview of what will be pushed (like a git diff)
- Queue the actual push (with retry and rollback)
- Update status to "Pushing" → "Pushed" (or "Push Failed" with error details)
- Async notification when push completes

### 5. Smarter email matching

**Current approach:** Match inbound emails by sender email.

**Better:** Multi-signal matching:
- **Sender email** (primary)
- **Subject line patterns** (booking reference, event name)
- **Thread ID** (if replying to a system-sent email, we know the thread)
- **AI classification** for ambiguous cases (new topic vs existing project)
- **Manual override** for CS to reassign mismatched emails

---

## C. Data Model Improvements

### 1. Program entity (missing entirely)

Add `ConfServProgram` as the parent container:
- A program has many events
- A program belongs to one client
- Events within a program share context (same dates, same venue, same planner)
- The "agenda view" is just: all events in this program, ordered by datetime

### 2. BEO grouping rules

Add `ConfServBEOGroup`:
- Maps N events → 1 BEO (many-to-one)
- OR 1 event → 1 BEO (one-to-one)
- CS can create/modify groups before BEO generation
- Captures the "which events roll into which BEO" decision

### 3. Field-level provenance

Each field value should carry:
- `source`: 'delphi_import' | 'ai_extraction' | 'customer_form' | 'customer_email' | 'cs_edit' | 'cs_email_parse'
- `confidence`: 0.0–1.0 (for AI sources)
- `submitted_by`: actor reference
- `submitted_at`: timestamp
- `approved_by`: nullable (CS approval)
- `approved_at`: nullable

This is what makes badges, comparison view, and audit trail work without complex joins.

### 4. Notification/reminder model

Add `ConfServReminder`:
- Tracks: who was reminded, when, how many times, response (opened? submitted?)
- Drives the "reminder count" on Initiated tab
- Prevents over-reminding (max 3 before escalation)
- Integrates with the email compose flow

---

## D. Process Improvements

### 1. Template library for emails

Instead of CS writing every email from scratch:
- **Initiation template:** Pre-written, customizable per hotel, includes portal link
- **Reminder template:** Graduated urgency (1st gentle, 2nd firm, 3rd escalation)
- **Change request template:** Auto-populates with the specific fields changed and reasons
- **Confirmation template:** Sent after e-sign

### 2. Smart defaults from history

When a returning customer submits for a new event:
- Pre-fill from their last submission at the same hotel
- Show: "Based on your October 2025 event, we've pre-filled your preferences. Review and adjust."
- Reduces customer effort significantly for repeat clients

### 3. Batch operations for CS

When 5 contracts come in from the same client:
- Don't force CS to initiate one by one
- **Batch initiate** with one email covering all events
- **Batch approve** common fields across related events (same catering for all breakfasts)

### 4. AI-assisted CS review

When CS is reviewing a submission:
- Highlight **unusual requests** (things this hotel rarely does)
- Suggest **alternatives** based on what the hotel actually offers
- Flag **missing information** that will block Delphi push
- Auto-generate the "customer asked X, we changed to Y because Z" note

---

## Summary: Top improvements to implement

| Priority | Improvement | Impact |
|----------|-------------|--------|
| **High** | State machine with explicit transitions | Prevents invalid states, enables audit |
| **High** | Program entity + BEO grouping | Unlocks multi-event programs |
| **High** | Field-level provenance | Drives badges, comparison, audit without joins |
| **High** | Email templates | Reduces CS manual work by 60%+ |
| **Medium** | Progressive disclosure in workspace | Reduces cognitive load |
| **Medium** | Interactive comparison view | Accountability + customer communication |
| **Medium** | Background Delphi push with validation | Reliability + UX |
| **Medium** | Smart email matching (multi-signal) | Correct email routing |
| **Low** | Event sourcing for fields | Data integrity long-term |
| **Low** | Real-time presence | Polish for concurrent editing |
| **Low** | AI-assisted CS review | Efficiency feature |
