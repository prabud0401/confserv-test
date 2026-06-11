# 07 — BEO Workspace: Better Solution

> Complete solution design for the **BEO review workspace** — where CS does their core work: review, approve, edit, communicate, and push to Delphi.

---

## Core principle

The BEO workspace is a **decision-making environment**. CS should be able to review a submission, make decisions on every field, communicate with the client, and push to Delphi — all without leaving this screen.

---

## A. Layout architecture

### Three-zone split panel

```
┌────────────┬────────────────────────────────────┬─────────────────────────┐
│            │                                     │                          │
│  AGENDA    │    STRUCTURED FIELDS (LEFT)         │   CONTEXT (RIGHT)        │
│  SIDEBAR   │                                     │                          │
│            │    The BEO data — organized          │   Source docs, emails,   │
│  (events   │    by section, field-level           │   activity, versions,    │
│  in this   │    review and approval               │   comparison             │
│  program)  │                                     │                          │
│            │                                     │                          │
│  240px     │    ~55% of remaining width          │   ~45% of remaining      │
│  collapsible│                                    │                          │
│            │                                     │                          │
└────────────┴────────────────────────────────────┴─────────────────────────┘
                                                    
┌────────────────────────────────────────────────────────────────────────────┐
│  ACTION BAR (bottom, sticky)                                               │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## B. Agenda sidebar (left edge)

```
┌──────────────────────┐
│  LeftLane Capital     │
│  Jun 15-18, 2026      │
│  Hotel Bardo          │
│                       │
│  ── Day 1 (Jun 15) ── │
│  6p Welcome Reception │
│     ✓ All approved    │
│                       │
│  ── Day 2 (Jun 16) ── │
│  8a Breakfast         │
│     ◌ No BEO needed   │
│  9a General Session ← │
│     ⚠ 6 fields review │
│  12p Lunch            │
│     ◌ Not started     │
│  2p Breakout A        │
│     ◌ Not started     │
│  2p Breakout B        │
│     ◌ Not started     │
│  7p Gala Dinner       │
│     🟡 In progress    │
│                       │
│  ── Day 3 (Jun 17) ── │
│  8a Closing Breakfast │
│     ◌ Not started     │
│                       │
│  ─────────────────── │
│  Overall: 1/8 done    │
│  ████░░░░░░ 12%       │
│                       │
│  [◀ Collapse]         │
└──────────────────────┘
```

### Key behaviors
- Shows all events in the program grouped by day
- **Status indicators:** ✓ approved, ⚠ needs review, 🟡 in progress, ◌ not started, — no BEO
- Click event → loads its BEO data in the main panel
- **Currently selected** event highlighted with arrow
- Collapsible to give more room to the main panels
- **Future (flagged):** Drag events to group them into a single BEO

---

## C. Structured fields panel (center-left)

### Header

```
┌─────────────────────────────────────────────────────────────────────────┐
│  General Session — Day 2                                                 │
│  Jun 16, 2026 • 9:00 AM – 5:00 PM • 200 pax                           │
│                                                                          │
│  Status: [🔵 In Review]  →  Pending → Review → Approved → Signed → Delphi │
│                                                                          │
│  Progress: 18/24 fields reviewed  •  6 need attention                    │
│  [Show only items needing attention]  [Expand all]  [Collapse all]      │
└─────────────────────────────────────────────────────────────────────────┘
```

### Section with fields

```
┌─────────────────────────────────────────────────────────────────────────┐
│  ▼ CATERING & MENU                                    8/12 ✓  4 pending │
│  ─────────────────────────────────────────────────────────────────────── │
│                                                                          │
│  ┌─ AM Break ─────────────────────────────────────────────────────────┐ │
│  │                                                                     │ │
│  │  Menu Selection                                                     │ │
│  │  Customer asked:  Continental Plus                                  │ │
│  │  Current value:   [Continental Plus ▾]        [AI ✓ 94%] [Portal]  │ │
│  │  Status: [✓ Accepted]                                              │ │
│  │                                                                     │ │
│  │  Service Style                                                      │ │
│  │  Customer asked:  Buffet                                            │ │
│  │  Current value:   [Buffet ▾]                  [AI ✓ 87%] [Upload]  │ │
│  │  Status: [✓ Accepted]                                              │ │
│  │                                                                     │ │
│  │  Dietary Requirements                                               │ │
│  │  Customer asked:  "Gluten-free and vegan options needed"            │ │
│  │  Current value:   [GF Options ✓] [Vegan ✓]   [Manual]  [Portal]   │ │
│  │  Status: [⚠ Needs Review]                                          │ │
│  │  Note: Hotel offers GF on all buffets. Vegan = separate station.   │ │
│  │         Confirm with kitchen if special labeling needed.            │ │
│  │                                                                     │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                          │
│  ┌─ Lunch ────────────────────────────────────────────────────────────┐ │
│  │                                                                     │ │
│  │  Menu Selection                                                     │ │
│  │  Customer asked:  "Something light, we have afternoon sessions"     │ │
│  │  Current value:   [Executive Lunch B ▾]       [CS Edit] [—]        │ │
│  │  Status: [✏️ Modified]                                              │ │
│  │  CS Note: "Customer requested 'something light' — Exec Lunch B     │ │
│  │  is our lighter option with salad-first course. Confirmed via       │ │
│  │  email May 3."                                                      │ │
│  │                                                                     │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### Field row anatomy

Each field shows:
1. **Label** — field name
2. **Customer asked** — original value (text or selection), immutable
3. **Current value** — editable dropdown/text (Delphi-sourced options)
4. **Confidence badge** — `[AI ✓ 94%]` or `[Manual]` or `[—]`
5. **Source pill** — `[Portal]` / `[Upload]` / `[Email]` / `[CS Edit]`
6. **Status** — `[✓ Accepted]` / `[⚠ Needs Review]` / `[✏️ Modified]` / `[❌ Rejected]`
7. **CS Note** (optional) — explanation when CS changes a value

### Field actions (on hover/focus)
- **Accept** — approve customer's value as final (keyboard: `A`)
- **Edit** — change value (opens dropdown or text input) (keyboard: `E`)
- **Reject** — mark as not available, prompts for alternative + note (keyboard: `R`)
- **Flag** — mark for discussion with customer (keyboard: `F`)

### "Show only items needing attention" toggle
- Hides all `[✓ Accepted]` fields
- Shows only `[⚠ Needs Review]` and `[✏️ Modified]` and `[❌ Rejected]`
- Dramatically reduces visual noise for large BEOs

---

## D. Context panel (right)

### Tab bar

```
[Source Doc]  [Email Thread]  [Activity Log]  [Versions]  [Comparison]
```

### Tab 1: Source Document

```
┌─────────────────────────────────────────────────────────────────┐
│  SOURCE DOCUMENT                                                 │
│                                                                  │
│  LeftLane_Summit_Requirements.pdf                                │
│  Uploaded: May 2, 2026 by customer                              │
│  Extraction confidence: 87% overall                             │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                                                            │  │
│  │  [PDF viewer with highlighted sections]                    │  │
│  │                                                            │  │
│  │  When a field is selected on the left panel,               │  │
│  │  the corresponding section in the PDF is                   │  │
│  │  highlighted with a gold overlay.                          │  │
│  │                                                            │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Also attached:                                                  │
│  • Menu_preferences_v2.xlsx (May 3, via email)                  │
│  • Floor_plan_sketch.pdf (May 1, via email)                     │
└─────────────────────────────────────────────────────────────────┘
```

### Tab 2: Email Thread

```
┌─────────────────────────────────────────────────────────────────┐
│  EMAIL THREAD                                        [Compose ▸] │
│                                                                  │
│  ┌─── May 4, 2:15 PM ─── FROM: Sarah J. (customer) ──────────┐ │
│  │                                                              │ │
│  │  Hi Prabudeva,                                               │ │
│  │                                                              │ │
│  │  Quick update — for the lunch on Day 2, can we do           │ │
│  │  Executive Lunch B instead? Our CEO prefers lighter meals   │ │
│  │  before afternoon sessions.                                  │ │
│  │                                                              │ │
│  │  Also attached updated menu preferences.                     │ │
│  │  📎 Menu_preferences_v2.xlsx                                 │ │
│  │                                                              │ │
│  │  [Apply changes ▸]  ← parses email, suggests field updates  │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌─── May 2, 10:30 AM ─── FROM: Prabudeva U. (CS) ───────────┐ │
│  │                                                              │ │
│  │  Dear Sarah,                                                 │ │
│  │                                                              │ │
│  │  Thank you for submitting your requirements! I've reviewed  │ │
│  │  everything and it looks great. A couple of questions...     │ │
│  │  ...                                                         │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌─── May 1, 4:00 PM ─── FROM: System (auto) ────────────────┐ │
│  │  Portal link sent to sarah.johnson@leftlane.com             │ │
│  │  Template: Standard Initiation                               │ │
│  └──────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

**"Apply changes" feature:** When a customer email mentions changes:
1. AI parses the email for field-change intent
2. Shows a suggestion panel: "Change Lunch Menu from [empty] to [Executive Lunch B]?"
3. CS clicks "Apply" → field is updated with source = "Email" and note auto-generated

**Compose:** Opens inline compose with:
- To: customer email (pre-filled)
- Template selector (Request Changes, Confirmation, Custom)
- Rich text editor
- Attach files
- "Send & Log" — sends via Graph and records in thread

### Tab 3: Activity Log

```
┌─────────────────────────────────────────────────────────────────┐
│  ACTIVITY LOG                    [Filter: All ▾] [Export CSV]    │
│                                                                  │
│  May 4, 2:20 PM — Prabudeva U.                                  │
│  Changed "Lunch > Menu" from [empty] → Executive Lunch B        │
│  Source: Customer email (May 4)                                  │
│  Note: "Customer CEO prefers lighter meals"                      │
│                                                                  │
│  May 4, 2:18 PM — System                                        │
│  Inbound email received from sarah.johnson@leftlane.com         │
│  Matched to: General Session (Day 2) — auto                     │
│                                                                  │
│  May 3, 11:00 AM — Prabudeva U.                                 │
│  Approved field "AM Break > Menu" = Continental Plus             │
│  Approved field "AM Break > Service" = Buffet                    │
│                                                                  │
│  May 2, 3:45 PM — System                                        │
│  AI extraction completed: 18/24 fields extracted (87%)          │
│  Source: LeftLane_Summit_Requirements.pdf                        │
│                                                                  │
│  May 2, 3:44 PM — Sarah Johnson (customer)                      │
│  Submitted requirements via portal (upload path)                 │
│                                                                  │
│  May 1, 4:00 PM — Prabudeva U.                                  │
│  Initiated portal link — sent to sarah.johnson@leftlane.com     │
│                                                                  │
│  May 1, 2:30 PM — System                                        │
│  Contract signed in Delphi — added to Pending queue             │
└─────────────────────────────────────────────────────────────────┘
```

**Filters:** By actor (customer, CS, system), by field, by date range, by action type

### Tab 4: Versions

```
┌─────────────────────────────────────────────────────────────────┐
│  VERSIONS                                                        │
│                                                                  │
│  v3 (current) — May 4, 2:20 PM                                 │
│  Changes: Lunch menu added, 2 fields approved                   │
│  By: Prabudeva U.                                                │
│  [View] [Compare with v2]                                        │
│                                                                  │
│  v2 — May 3, 11:00 AM                                           │
│  Changes: 8 fields approved, dietary flagged for review          │
│  By: Prabudeva U.                                                │
│  [View] [Compare with v1]                                        │
│                                                                  │
│  v1 — May 2, 3:45 PM                                            │
│  Initial submission (AI extraction from upload)                  │
│  By: System + Sarah Johnson                                      │
│  [View]                                                          │
│                                                                  │
│  ── Diff: v2 → v3 ──                                            │
│  + Lunch > Menu: [empty] → Executive Lunch B                    │
│  ~ Dietary > Status: Needs Review → Needs Review (note added)   │
└─────────────────────────────────────────────────────────────────┘
```

### Tab 5: Comparison (3-column)

```
┌─────────────────────────────────────────────────────────────────┐
│  COMPARISON VIEW                [Show: Changed only ▾] [Export] │
│                                                                  │
│  Field              │ Customer Asked  │ CS Final   │ Match?      │
│  ───────────────────┼────────────────┼────────────┼─────────── │
│  Room Layout        │ Theater         │ Theater    │ ✓           │
│  Table Count        │ 8               │ 8          │ ✓           │
│  AM Break Menu      │ Continental+    │ Cont. Plus │ ✓           │
│  AM Break Service   │ Buffet          │ Buffet     │ ✓           │
│  Lunch Menu         │ "Something      │ Exec       │ ✏️ Changed  │
│                     │  light"         │ Lunch B    │             │
│  Lunch Service      │ [not specified] │ Plated     │ ➕ Added    │
│  AV: Projector      │ Yes             │ Yes        │ ✓           │
│  AV: Mics           │ 2 wireless      │ 2 wireless │ ✓           │
│  ───────────────────┼────────────────┼────────────┼─────────── │
│                     │                 │            │             │
│  Summary: 18 match, 4 changed, 2 added by CS                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## E. Action bar (bottom, sticky)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  Fields: 18/24 reviewed  │  [Approve Remaining (6)]  │  [Request Changes from Customer]  │  [Generate Final BEO ▸]  │
│                           │                            │                                    │                          │
│  Keyboard: A=Approve  E=Edit  R=Reject  F=Flag  J/K=Navigate  │  [Submit to Delphi] (disabled until all approved + signed)  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Action behaviors

**Approve Remaining (bulk):**
- One click approves all fields still in "Needs Review" with no changes
- Confirmation dialog: "Approve 6 remaining fields with customer values?"
- Useful when submission is clean

**Request Changes from Customer:**
- Opens compose with flagged fields auto-listed
- Template: "Hi [Name], we have questions about the following items: [list of flagged fields with notes]"
- On send: marks those fields as "Changes Requested" and transitions event to that state

**Generate Final BEO:**
- Only enabled when ALL fields are in Accepted or Modified state (none pending)
- Renders a formatted BEO document using hotel template
- Opens a preview: "This is what the customer will sign. Confirm?"
- On confirm: sends e-sign request email to customer

**Submit to Delphi:**
- Only enabled when: all fields approved + customer has signed
- Pre-push validation: checks all required Delphi fields present
- Shows diff: "These values will be pushed to Delphi: [summary]"
- On confirm: queues async push, shows "Pushing..." state
- Success: transitions to "Pushed" → "Finalized"

---

## F. Keyboard-driven workflow

For power users (CS processes many BEOs daily):

| Key | Action |
|-----|--------|
| `J` / `K` | Navigate between fields (down/up) |
| `H` / `L` | Navigate between sections (prev/next) |
| `A` | Accept current field |
| `E` | Edit current field (opens dropdown) |
| `R` | Reject current field (opens reason modal) |
| `F` | Flag for customer discussion |
| `N` | Add note to current field |
| `Shift+A` | Approve all remaining fields |
| `Ctrl+D` | Submit to Delphi |
| `Ctrl+E` | Open email compose |
| `/` | Search fields |
| `?` | Show keyboard shortcuts overlay |

---

## G. Real-time collaboration signals

### Customer activity awareness
- If customer is currently viewing/editing: "Sarah Johnson is viewing this BEO" indicator
- If customer submits a change while CS is reviewing: toast notification + affected fields highlight

### Field-level locking (future)
- When CS is editing a field, it's soft-locked (customer sees "Your coordinator is reviewing this")
- Prevents conflicting simultaneous edits

---

## H. Technical implementation notes

### Component hierarchy
```
BEOWorkspace
├── AgendaSidebar (collapsible)
│   └── EventList → EventItem (with status)
├── FieldsPanel
│   ├── WorkspaceHeader (event info, status stepper, progress)
│   ├── SectionList
│   │   └── Section (collapsible)
│   │       └── FieldRow (the core unit)
│   │           ├── FieldLabel
│   │           ├── CustomerValue (immutable display)
│   │           ├── CurrentValue (editable dropdown/input)
│   │           ├── Badges (confidence, source)
│   │           ├── StatusChip
│   │           └── CSNote (expandable)
│   └── ActionBar (sticky bottom)
├── ContextPanel (right)
│   ├── TabBar
│   ├── SourceDocViewer
│   ├── EmailThread
│   ├── ActivityLog
│   ├── VersionHistory
│   └── ComparisonView
└── KeyboardHandler (global shortcuts)
```

### State management
```
workspaceState = {
  programId: string,
  currentEventId: string,
  sections: Section[],
  fields: Map<fieldId, {
    label: string,
    customerValue: any,
    currentValue: any,
    status: 'needs_review' | 'accepted' | 'modified' | 'rejected' | 'flagged',
    confidence: number | null,
    source: 'portal' | 'upload' | 'email' | 'cs_edit' | 'delphi',
    csNote: string | null,
    history: FieldChange[]
  }>,
  activeFieldId: string | null,
  contextTab: 'source' | 'email' | 'activity' | 'versions' | 'comparison',
  filter: 'all' | 'needs_attention'
}
```

### API calls
- `GET /api/workspace/{event_id}/fields` → all fields with current state
- `PATCH /api/workspace/{event_id}/field/{field_id}` → update value/status/note
- `POST /api/workspace/{event_id}/approve-bulk` → approve multiple fields
- `GET /api/workspace/{event_id}/email-thread` → conversation
- `POST /api/workspace/{event_id}/compose-email` → send email
- `GET /api/workspace/{event_id}/activity-log?filter=...` → audit trail
- `GET /api/workspace/{event_id}/versions` → version list with diffs
- `GET /api/workspace/{event_id}/comparison` → 3-column data
- `POST /api/workspace/{event_id}/generate-final-beo` → render document
- `POST /api/workspace/{event_id}/push-to-delphi` → queue Delphi push

---

## Summary: What makes this better

| Aspect | Current design (artboard 01) | Better solution |
|--------|------------------------------|----------------|
| Layout | 2-panel (fields + right rail) | 3-zone (agenda + fields + context) |
| Agenda | Not present | Full program sidebar with status per event |
| Fields | All expanded, flat list | Sections with roll-up, progressive disclosure |
| Actions | Bottom bar only | Per-field hover actions + keyboard + bottom bar |
| Email | Simple list | Full threaded conversation + compose + AI-apply |
| Activity | Not present | Full audit log with filters |
| Comparison | Not present | Interactive 3-column diff |
| Versions | Simple list | Diff between versions |
| Keyboard | Not designed | Full keyboard-driven workflow for power users |
| Delphi push | Single button | Validated, previewed, queued async push |
