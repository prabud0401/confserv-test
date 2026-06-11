# 06 — Client Portal: Better Solution

> Complete solution design for the **customer-facing portal** — from magic link to e-sign.

---

## Core principle

The client portal is a **luxury guest experience**, not a form to fill. Every interaction should feel like the hotel is personally attending to the client's event.

---

## A. Access model

### Magic link (token-based, no login)
- Customer receives email with unique URL: `https://portal.highgate.com/c/{token}`
- Token resolves to: client identity, program, events, hotel branding
- No password, no account creation — **frictionless entry**
- Token expires after 90 days or on BEO finalization (whichever first)
- Re-access: same link works until expiry (bookmarkable)

### Security
- Token is a 64-char random string (not guessable)
- Rate-limited: 5 invalid token attempts per IP per hour
- All client actions are attributed to the token holder (no impersonation concern — it's their email)

---

## B. Landing page

### Layout
```
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                          │
│                    [Hotel Bardo Logo]                                    │
│                    HOTEL BARDO · SAVANNAH                                │
│                                                                          │
│  ═══════════════════════════════════════════════════════════════════════  │
│                                                                          │
│                Welcome, Sarah                                            │
│                                                                          │
│    You've been invited to submit your event requirements for:            │
│                                                                          │
│    ┌─────────────────────────────────────────────────────────┐          │
│    │  ANNUAL LEADERSHIP SUMMIT                                │          │
│    │  June 15–18, 2026  •  4 events  •  ~200 attendees      │          │
│    └─────────────────────────────────────────────────────────┘          │
│                                                                          │
│    Your conference services coordinator:                                 │
│    Prabudeva U.  •  prabudeva@highgate.com  •  (912) 555-0142           │
│                                                                          │
│  ═══════════════════════════════════════════════════════════════════════  │
│                                                                          │
│    How would you like to provide your requirements?                      │
│                                                                          │
│    ┌──────────────────────┐    ┌──────────────────────┐                │
│    │  📄 Upload a file    │    │  ✏️ Enter manually   │                │
│    │                      │    │                      │                │
│    │  PDF, Word, or Excel │    │  Step-by-step form   │                │
│    │  We'll extract your  │    │  guided by your      │                │
│    │  requirements using  │    │  hotel's options     │                │
│    │  AI                  │    │                      │                │
│    │                      │    │                      │                │
│    │  [Upload File ▸]     │    │  [Start Form ▸]     │                │
│    └──────────────────────┘    └──────────────────────┘                │
│                                                                          │
│    ── What to expect ──                                                  │
│    1. Share your event needs (upload or fill form)                       │
│    2. Our team reviews and confirms availability                         │
│    3. Review your finalized BEO and sign electronically                  │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Design notes
- Hotel branding: logo + primary color from `ConfServHotelBranding`
- Luxury tokens: warm gold, DM Sans light weight, generous spacing
- Mobile-friendly: cards stack vertically on smaller screens
- "What to expect" sets expectations — client knows it's a 3-step process

---

## C. Upload flow (Option A)

### Step 1: Upload
```
┌─────────────────────────────────────────────────────────┐
│  ┌───────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │      ┌─────────┐                                  │  │
│  │      │  📄     │   Drag & drop your file here    │  │
│  │      └─────────┘   or click to browse             │  │
│  │                                                    │  │
│  │      PDF, Word, Excel • Max 25 MB                 │  │
│  │                                                    │  │
│  └───────────────────────────────────────────────────┘  │
│                                                          │
│  Already uploaded:                                        │
│  ✓ LeftLane_Summit_Requirements.pdf  (2.3 MB)  [Remove] │
│                                                          │
│  [Continue ▸]                                            │
└─────────────────────────────────────────────────────────┘
```

### Step 2: Processing (AI extraction)
```
┌─────────────────────────────────────────────────────────┐
│                                                          │
│    Processing your document...                           │
│                                                          │
│    ████████████░░░░  67%                                │
│                                                          │
│    ✓ Document parsed                                    │
│    ✓ Identifying event requirements                     │
│    ◌ Matching to hotel options                          │
│    ◌ Preparing review form                              │
│                                                          │
│    This usually takes 15-30 seconds.                    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Step 3: Review extracted data
- Same form as manual entry BUT pre-filled with AI-extracted values
- Each pre-filled field shows a subtle "AI extracted" indicator
- Fields with low confidence (< 70%) are highlighted for review
- Client corrects, confirms, and submits

---

## D. Manual entry flow (Option B) — The stepper

### Stepper navigation (always visible at top)

```
  ① Event Overview  →  ② Event Details  →  ③ Review & Submit
       (read-only)        (the form)          (confirm)
```

### Why 3 steps, not 7?
The DESIGN_PROMPT.md spec lists 7 steps (Event Info, Room, Catering, Beverages, AV, Notes, Review). That's too many steps — it feels like a tax form. Better approach:

- **Step 1 (Event Overview):** Read-only context from Delphi — client confirms they're looking at the right event
- **Step 2 (Event Details):** ALL categories on one scrollable page with sections — client fills at their pace
- **Step 3 (Review & Submit):** Summary + BEO preview + submit

Why one form page instead of 7? Because:
- Clients often have all info ready (from their own planning docs)
- Forcing 7 "Next" clicks creates friction for organized clients
- Sections can be collapsed/expanded — client controls the pace
- **Autosave** means they can leave and come back without losing progress

---

## E. Step 1: Event Overview (read-only)

### For multi-event programs: Agenda sidebar + event selector

```
┌──────────────────┬──────────────────────────────────────────────────┐
│  YOUR EVENTS     │                                                   │
│                  │  ANNUAL LEADERSHIP SUMMIT                         │
│  Jun 15 (Day 1) │  Hotel Bardo, Savannah                           │
│  ─────────────── │                                                   │
│  ✓ Welcome       │  ┌──────────────────────────────────────────┐   │
│    Reception     │  │  Event: General Session — Day 1           │   │
│  ◌ General       │  │  Date: June 16, 2026                      │   │
│    Session ←     │  │  Time: 9:00 AM – 5:00 PM                  │   │
│  ◌ Networking    │  │  Expected: 200 attendees                   │   │
│    Dinner        │  │  Room: Grand Ballroom (from contract)      │   │
│                  │  │  Type: Conference / General Session         │   │
│  Jun 16 (Day 2) │  │                                            │   │
│  ─────────────── │  │  ℹ️ This information comes from your       │   │
│  ◌ Breakfast     │  │  contract. Contact your CS coordinator     │   │
│  ◌ Breakout A    │  │  if anything needs to change.              │   │
│  ◌ Breakout B    │  └──────────────────────────────────────────┘   │
│  ◌ Gala Dinner   │                                                   │
│                  │  Your coordinator: Prabudeva U.                    │
│  Jun 17 (Day 3) │  prabudeva@highgate.com                           │
│  ─────────────── │                                                   │
│  ◌ Closing       │  [Continue to Event Details ▸]                    │
│    Breakfast     │                                                   │
│                  │                                                   │
│  ── Progress ──  │                                                   │
│  2/8 submitted   │                                                   │
│  ████░░░░ 25%    │                                                   │
└──────────────────┴──────────────────────────────────────────────────┘
```

### Key behaviors
- **Agenda sidebar** shows all events in the program, grouped by day
- **Checkmarks** for submitted events, **circles** for pending
- **Arrow** indicates currently selected event
- **Progress bar** shows overall completion across all events
- **Events that don't need a BEO** (breaks, transitions) are grayed out with "No requirements needed" label
- Click any event in sidebar to switch to it

---

## F. Step 2: Event Details (the form)

### Layout: Sectioned form with Delphi-constrained options

```
┌──────────────────────────────────────────────────────────────────────────┐
│  EVENT DETAILS — General Session (Day 1)                                  │
│                                                                           │
│  ┌─── Autosaved 2 min ago ───┐           [Save Draft]  [Back to Events]  │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │ ROOM SETUP                                              [Collapse ▴] │ │
│  │                                                                      │ │
│  │ Room Layout    [Theater      ▾]  ← Delphi options for this hotel    │ │
│  │ Table Count    [___8___]                                             │ │
│  │ Chair Count    [__200__]                                             │ │
│  │ Podium         [Yes ▾]                                               │ │
│  │ Stage          [6x8 Riser ▾]                                         │ │
│  │ Special notes  [________________________________]                    │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │ CATERING & MENU                                         [Collapse ▴] │ │
│  │                                                                      │ │
│  │ Meals needed:  [AM Break ✓] [Lunch ✓] [PM Break ✓] [Dinner ○]      │ │
│  │                                                                      │ │
│  │ AM Break:                                                            │ │
│  │   Menu         [Continental Plus ▾]  ← hotel's actual menu options  │ │
│  │   Service      [Buffet ▾]                                            │ │
│  │   Dietary      [Gluten-free options needed ✓] [Vegan ✓]             │ │
│  │                                                                      │ │
│  │ Lunch:                                                               │ │
│  │   Menu         [Executive Lunch B ▾]                                 │ │
│  │   Service      [Plated ▾]                                            │ │
│  │   Dietary      [_________________]                                   │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │ BEVERAGES                                               [Collapse ▴] │ │
│  │  ...                                                                 │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │ AV & EQUIPMENT                                          [Collapse ▴] │ │
│  │  ...                                                                 │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │ NOTES & SPECIAL REQUESTS                                [Collapse ▴] │ │
│  │  [Free text area]                                                    │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│                                        [Save Draft]  [Continue to Review ▸]│
└──────────────────────────────────────────────────────────────────────────┘
```

### Key behaviors
- **All dropdowns populated from Delphi catalog** for this specific hotel
- **Autosave** every 30 seconds (debounced) — no lost work
- **Section completion indicators** in section headers (3/6 fields filled)
- **Chip multi-selects** for dietary needs, equipment, etc.
- **Conditional fields:** Selecting "Lunch" reveals lunch-specific options
- **Inline help:** "?" icons explain options (e.g., "Continental Plus includes pastries, fruit, yogurt, coffee, juice")
- **Previous event recall:** If returning client, show "Last time you chose: Continental Plus" as hint

### AI-extracted fields (when coming from upload flow)
- Pre-filled with subtle gold highlight: "Extracted from your document"
- Low-confidence fields (< 70%) have amber border: "Please verify this"
- Click "Source" icon → highlights the relevant section in uploaded document (right panel)

---

## G. Step 3: Review & Submit

```
┌──────────────────────────────────────────────────────────────────────────┐
│  REVIEW YOUR SUBMISSION                                                   │
│                                                                           │
│  General Session — Day 1 (Jun 16, 2026)                                  │
│                                                                           │
│  ┌─── Summary Chips ───┐                                                │
│  │ Room: Theater, 200   │  Catering: 3 meals  │  AV: Full setup  │      │
│  └─────────────────────┘                                                 │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │  BEO PREVIEW                                                        │ │
│  │  ┌──────────────────────────────────────────────────────────────┐  │ │
│  │  │  [Formatted BEO document preview — what CS will see]         │  │ │
│  │  │   Room Setup: Theater, 8 tables, 200 chairs, podium, stage  │  │ │
│  │  │   AM Break: Continental Plus, Buffet, GF + Vegan            │  │ │
│  │  │   Lunch: Executive Lunch B, Plated                           │  │ │
│  │  │   PM Break: Refresh Station, Self-serve                      │  │ │
│  │  │   AV: Projector, 2 wireless mics, recording                 │  │ │
│  │  │   Notes: "Podium must face east windows for keynote..."      │  │ │
│  │  └──────────────────────────────────────────────────────────────┘  │ │
│  │                                                       [Edit ✎]      │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│  ── What happens next ──                                                  │
│  • Your conference services team will review within 1-2 business days    │
│  • You'll receive an email if any clarifications are needed              │
│  • Once confirmed, you'll review and sign the final BEO here             │
│                                                                           │
│  ☐ I confirm this information is accurate for this event                 │
│                                                                           │
│  [← Back to Details]                               [Submit Requirements ▸]│
└──────────────────────────────────────────────────────────────────────────┘
```

---

## H. Post-submission states

### Confirmation
- "Thank you! Your requirements for General Session have been submitted."
- Show remaining events in sidebar that still need requirements
- "Continue to next event" or "Return to overview"

### Changes requested (CS sends back)
- Client receives email: "Your CS coordinator has questions about your Catering selections"
- Portal shows specific fields highlighted with CS notes
- Client edits and re-submits only the flagged fields

### Final BEO + E-sign
```
┌──────────────────────────────────────────────────────────────────────────┐
│  YOUR FINAL BEO — Ready for Signature                                     │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │  [Full BEO Document — hotel-formatted]                              │ │
│  │  ...                                                                │ │
│  │  (scrollable, print-ready layout)                                   │ │
│  │  ...                                                                │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│  ┌─── Changes from your original submission ───┐                        │
│  │  • Room layout: Theater → Theater with round tables (noted: better  │ │
│  │    for breakout discussions per your agenda)                          │ │
│  │  • AM Break: Added fresh juice station (complimentary upgrade)      │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│  By signing below, you confirm acceptance of this Banquet Event Order.   │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │  Sign here: [____________________]                                  │ │
│  │                                                                      │ │
│  │  Printed name: [Sarah Johnson     ]                                 │ │
│  │  Date: May 5, 2026 (auto-filled)                                   │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│  [Download PDF]                                       [Sign & Confirm ▸] │
└──────────────────────────────────────────────────────────────────────────┘
```

### After signing
- Portal becomes **read-only** for this event's BEO
- Shows: "This BEO was signed on May 5, 2026 and has been sent to our operations team."
- Client can still view the signed document and download PDF
- If Delphi changes happen later, client sees: "Your conference services team has made updates. Contact your coordinator for details."

---

## I. Responsive behavior

### Desktop (> 1024px)
- Full layout as shown above — sidebar + main content

### Tablet (768–1024px)
- Sidebar becomes a collapsible drawer (hamburger menu)
- Form fills full width
- Cards stack vertically

### Mobile (< 768px)
- Single-column layout
- Stepper becomes a progress bar at top
- Sections are accordion-style (one open at a time)
- Upload area becomes full-width tap target

---

## J. Technical implementation notes

### State management for multi-event
```
clientPortalState = {
  token: string,
  program: Program,
  events: Event[],
  currentEventId: string,
  submissions: Map<eventId, { status, fields, lastSaved }>,
  uploadedFiles: File[],
  extractionResults: Map<eventId, ExtractionResult>
}
```

### Autosave mechanism
- Debounced save on every field change (2-second delay)
- `POST /api/portal/{token}/autosave` with partial submission data
- Visual indicator: "Saved" / "Saving..." / "Offline — will save when connected"
- Conflict resolution: if server has newer data (e.g., CS made changes), show merge dialog

### API flow
1. `GET /api/portal/resolve-link/{token}` → program, events, branding, CS contact
2. `GET /api/portal/{token}/delphi-options/{hotel_code}` → dropdown options
3. `POST /api/portal/{token}/upload` → file upload + extraction trigger
4. `GET /api/portal/{token}/extraction-status/{job_id}` → poll extraction progress
5. `POST /api/portal/{token}/autosave` → save draft
6. `POST /api/portal/{token}/submit/{event_id}` → final submission
7. `GET /api/portal/{token}/final-beo/{event_id}` → signed BEO document
8. `POST /api/portal/{token}/e-sign/{event_id}` → capture signature

---

## Summary: What makes this better

| Aspect | Current design | Better solution |
|--------|---------------|----------------|
| Steps | 7-step wizard (too many clicks) | 3 steps: Overview → Details (one page) → Review |
| Multi-event | Not shown | Full agenda sidebar with progress tracking |
| Upload flow | Drop zone only | Upload → processing state → pre-filled form |
| Autosave | Not designed | Automatic, visual indicator, conflict resolution |
| E-sign | Missing | Full signing flow with change summary |
| Post-sign | Missing | Read-only view with Delphi update awareness |
| Responsive | Not designed | Desktop → tablet → mobile progressive layouts |
| AI transparency | Badge only | Highlighted fields, confidence-based ordering, source linking |
