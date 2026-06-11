# Customer Journey Mapping Task Brief
## Hotel Bardo Conference Services Portal — Pilot Phase #3

**Task Owner:** Barath R. Bangalore (Blue Ocean Strategic Partners)  
**Objective:** Map the customer journey step-by-step on Miro — required gating task before next development phase  
**Status:** Critical Path — blocks all feature development until complete  
**Due:** Before next session (TBD, scheduled for next week)

---

## Executive Context

The Hotel Bardo Conference Services Portal is entering its critical design phase after successful Pilot Session #3 (2026-06-01). The team has confirmed the event portal initiate workflow strategy, but **all feature development is paused** until the customer journey is visualized and validated step-by-step.

This journey map will serve as the blueprint for:
- Email workflow design (initiate email with portal link)
- Portal experience flow (booking review, field completion, event schedule access)
- Integration points with Delphi (field extraction, API sync, schedule sourcing)
- Handoff between email trigger → portal navigation → form submission

---

## Current State: What We Know

### Portal Strategy (Confirmed 2026-06-01)

**Portal Name:** "Event Portal"

**Single Email Initiate Strategy:**
- One email only (no separate deposits/guest room emails)
- Portal link placed at TOP (customers see link before email body)
- Consolidated event information for customers
- Target bookings: 7+ days out (bookings <7 days managed internally)

**New Delphi Fields Required (to be created by Ileana this week):**
1. **Event cutoff date** — F&B/details deadline (default 30 days prior, manual per booking)
2. **Final guarantee date** — final headcount guarantee (typically 72h before event, manual per booking)
   - ⚠️ **Critical:** Dates are manual per-booking, NOT auto-calculated; each client negotiates different timelines (7, 14, 21, or 30 days)

**Data Source:** Delphi API (we have access; no merge tool add-in needed)

**Key Constraint:** Contracted event schedule (2-page document) cannot fit in pop-up; needs dedicated portal display method

---

## Current Portal List View (Delivered 2026-06-02)

**View Name:** Bookings (PRIMARY view)  
**Data Level:** Booking-level fields only (NOT event-level)  
**Column Limit:** 15 columns maximum

**Fields Available at Booking Level:**
- Booking ID
- Prospect/Definite status
- Property name
- Contact name
- Arrival date (booking sort key)
- Departure date
- Room nights
- Number of events
- Primary contact email
- Phone number
- (+ 5 more columns TBD)

**Fields NOT available at booking level** (but available at booking event level):
- Revenue type
- NISC account
- Billing method
- Tax exempt
- Revenue amount
- Service manager
- Detailed event info (covers, room setup, catering details)

---

## Key Questions the Journey Map Must Answer

### 1. **Email Trigger & Initiation**
- When is the initiate email sent? (booking confirmation? X days before arrival? Manual send?)
- Who triggers it? (automation rule in Delphi, manual from Highgate staff, Barath's system?)
- What is the exact email content structure?
  - CTA (portal link) placement: TOP or middle?
  - Merge fields from Delphi: booking ID, contact name, property, cutoff dates?
  - Tone/template alignment with Larissa's existing intro email?
  - Mobile vs. desktop rendering?

### 2. **Portal Landing Experience**
- What does the customer see first when clicking the email link?
  - Login required? (SSO, email verification, or guest access?)
  - Direct link to their booking event details?
  - List of all their bookings? (if multi-property customer)
- List view sort/filter defaults?
  - Sorted by arrival date? (confirmed in pilot)
  - Filter to their property only or all bookings?
- Column visibility in list view — which 15 columns are most valuable to customer?
  - Status, dates, contact, room count, event count, cutoff dates?

### 3. **Booking Detail Expansion**
- When customer clicks a booking row, what opens?
  - Modal popup or new page?
  - What fields are editable vs. read-only?
- Which Delphi fields are displayed to customer?
  - Event cutoff date (F&B deadline) — prominently flagged?
  - Final guarantee date — prominently flagged?
  - Room nights, event count, covers per event?
  - Contract details?

### 4. **Event Schedule Access**
- How does customer access the contracted event schedule (2-page document)?
  - PDF embed in portal?
  - Download link?
  - Dedicated tab in detail view?
  - Side-by-side comparison with form fields?
- Is the schedule view separate from the form, or integrated?

### 5. **Form Completion & Field Mapping**
- Which Delphi fields does the customer fill in the portal?
  - Room setup details (classroom, theater, banquet)?
  - F&B selections (menu, beverages, timing)?
  - Guarantee headcount?
  - Contact updates (attendee names, dietary restrictions)?
- **Field categorization:** How are fields grouped?
  - By event, by date, by service type (rooms, F&B, AV)?
- **Delphi field mapping:** Which portal form fields map to which Delphi custom fields?
  - Larissa to annotate template with merge field codes (action item)
  - AI extraction + optional manual mapper for gaps (current flow)

### 6. **Review & Submission**
- 3-panel review (existing extraction flow):
  - Source panel: PDF/Excel upload display
  - Mapping panel: field-by-field Delphi mappings
  - Items panel: extracted/entered data rows
- Validation rules before submit?
  - Required fields? (e.g., guarantee date, room count?)
  - Cutoff date enforcement? (block submission after F&B deadline?)
- Post-submission confirmation?
  - Email confirmation to customer?
  - Notification to Highgate staff / service manager?

### 7. **Data Sync & Handoff**
- After customer submits portal form → where does data land?
  - Delphi booking event record (API write)?
  - Intermediate staging table for Highgate staff review?
  - Both?
- Validation/approval workflow?
  - Auto-sync to Delphi or manual approval by service manager?
  - Conflict resolution if customer changes conflict with contract?

### 8. **Multi-Event Bookings**
- Some customers have one booking with multiple events (e.g., 3-day conference, gala dinner)
- Portal must show all events under one booking
  - Separate form per event?
  - Consolidated form with event tabs/sections?
  - Deadline enforcement per event (cutoff dates vary)?

### 9. **Multi-Property Customers**
- Highgate is a portfolio of many properties; some customers book multiple properties
- Portal list view shows all their bookings
  - Same email + link takes them to all bookings, or property-specific?
  - One portal session or separate portals per property?

### 10. **Timeline & Responsiveness**
- When should customer complete portal?
  - By event cutoff date (F&B deadline)?
  - By final guarantee date (72h before event)?
  - By arrival date?
- Reminders?
  - Email 1: initial portal invite (this task's initiate email)
  - Email 2: reminder X days before cutoff?
  - Email 3: final reminder before guarantee date?

---

## Team Roles & Responsibilities in Journey

**Email Template Owner (Larissa Szynski, Stay Bardo):**
- Owns merge field mapping, template design, CTA placement
- Action item: Annotate email template with Delphi merge field codes

**Delphi Authority (Ileana Gaskill, Highgate):**
- Owns field creation, Delphi API data availability, field validation rules
- Action item: Create cutoff/guarantee date fields; verify API sync with Prabudeva

**Portal Development Lead (Prabudeva Udayasooriyan, Blue Ocean):**
- Owns portal UX, form logic, extraction flow, data sync
- Action item: Check API sync; design event schedule display method
- Responsibility: Translate journey map → technical requirements, wireframes, API contracts

**Architecture & Direction (Barath R. Bangalore, Blue Ocean):**
- **Owner of this journey map task**
- Responsibility: Facilitate discussion, synthesize inputs, create end-to-end narrative on Miro
- Must ensure all stakeholder perspectives (email, Delphi, portal, customer) are represented

---

## Miro Deliverables

The journey map on Miro should include:

### 1. **Swimlane Diagram** (recommended format)
Rows: Customer, Email System, Portal UI, Delphi Backend, Highgate Staff  
Columns: Timeline steps from email send → portal access → form completion → data sync

### 2. **Key Touchpoints** (mapped to swimlanes)
- Email send trigger + conditions
- Link click → portal landing
- Authentication (if required)
- Booking list view display
- Booking detail expansion
- Event schedule access
- Form fill interaction
- 3-panel review process
- Submission + confirmation
- Delphi data sync
- Staff notification

### 3. **Decision Points** (branches in flow)
- Multi-event booking? → separate vs. consolidated form
- Multi-property customer? → list view display
- Fields out of sync with Delphi? → manual mapping vs. auto-validation
- Customer misses cutoff? → escalation path?

### 4. **Data Flow Annotations**
- Which Delphi fields enter at each step
- Which portal form fields map to which Delphi fields
- Extraction AI inputs/outputs
- API calls (read vs. write)

### 5. **Pain Points & Dependencies**
- Event schedule display method (2-page PDF constraint)
- Event cutoff date enforcement (manual per booking, not auto-calculated)
- Field availability mismatch (booking-level vs. event-level fields)
- Delphi API field sync validation (Prabudeva to check)

### 6. **Success Criteria**
- Customer receives email with clear CTA
- Portal displays their booking(s) with cutoff dates visible
- Customer can complete event details and submit
- Data syncs back to Delphi within X minutes
- Highgate staff receives notification + can review submission

---

## Input Documents & References

**From Pilot Session #3 (2026-06-01):**
- Larissa's existing intro email template (to be annotated with merge field codes)
- Ileana's Delphi field structure & API docs
- Portal list view delivered (Bookings, 15-column limit, booking-level fields)
- Extraction flow components (ExtractionThreePanelView, etc., under src/pages/client/extraction/)

**Portal Code References:**
- Source panel: `ExtractionSourcePanel.tsx` — PDF works via blob + iframe; Excel/Word show plain text (Hassan to fix)
- Three-panel view: `ExtractionThreePanelView`, `ExtractionSourcePanel`, `ExtractionMappingPanel`, `ExtractionItemsPanel`, `ExtractionResultRow`
- All under `src/pages/client/extraction/`

**Pending Inputs (due this week):**
- Ileana's creation of "event cutoff date" and "final guarantee date" Delphi fields
- Larissa's completion of Setup Excel (1,800 rows, field classification)
- Larissa's email template annotation with merge field codes (send to Prabudeva + Barath)

---

## Success Criteria for This Task

✅ **Journey map on Miro shows:**
1. End-to-end customer flow from email receipt → portal completion
2. All data handoff points between email, portal, Delphi, staff systems
3. Decision points for multi-event and multi-property bookings
4. Cutoff date enforcement & reminder strategy
5. 3-panel extraction review step integrated into flow
6. All Delphi field inputs/outputs clearly labeled
7. Dependencies & blockers called out (e.g., event schedule display method)
8. Stakeholder approval: Larissa (email), Ileana (Delphi), Prabudeva (portal), Barath (architecture)

✅ **Clarity on:**
- When initiate email is triggered
- Portal landing state (login vs. guest access)
- Form organization (multi-event handling)
- Data sync direction & timing (customer submit → Delphi API)
- Approval workflow (auto vs. manual)

---

## Why This Task Blocks Development

All feature work is paused because:

1. **Portal UX depends on workflow clarity** — before coding detail panels, event schedule display, or form layout, the team needs to know the exact sequence and branching logic.

2. **API integration scope depends on journey** — which Delphi fields are read vs. written, which are on critical path vs. optional, which have cutoff-date validation.

3. **Email-portal handoff must be seamless** — merge field mapping, landing state (which booking shows first?), and CTA placement require coordinated design.

4. **Stakeholder alignment** — Larissa, Ileana, and Prabudeva have different perspectives on the flow; journey map is the forcing function to surface and resolve conflicts before coding.

---

## How to Approach This Task

### For Barath (Journey Map Owner):

1. **Gather inputs** (already in progress):
   - Larissa's email template + merge field codes (due this week from Ileana)
   - Ileana's confirmation on Delphi field sync + API capabilities
   - Prabudeva's technical constraints (event schedule display method, extraction flow integration)

2. **Facilitate cross-team discussion**:
   - Schedule a working session with Larissa, Ileana, Prabudeva, and Kasun/Hassan (dev)
   - Walk through questions 1–10 above
   - Document decisions on Miro in real-time

3. **Create narrative swimlane**:
   - Start with happy path (1 event, 1 property, customer completes portal on first try)
   - Then layer in branches (multi-event, multi-property, cutoff miss, data conflict)
   - Color-code by system (email, portal, Delphi, staff)

4. **Validate & refine**:
   - Share draft with Larissa (email perspective)
   - Share draft with Ileana (Delphi data perspective)
   - Share draft with Prabudeva (portal + API perspective)
   - Iterate until all 3 agree on the flow

5. **Document decision log**:
   - Why multi-event bookings use consolidated form (or separate?)
   - Why cutoff dates are manual per booking (business reason)
   - Why event schedule needs dedicated display (not pop-up)
   - What triggers staff notification

---

## Key Assumptions to Validate

1. **Email trigger:** Is initiate email sent automatically on booking confirmation, or manually by Highgate staff? (Ileana to clarify)

2. **Delphi API field sync:** Do the new cutoff/guarantee date fields sync to Delphi API immediately after creation, or is there a lag? (Prabudeva to check)

3. **Event schedule sourcing:** Is the 2-page contract pulled from Delphi, uploaded separately by customer, or sourced from external system? (Larissa + Ileana to clarify)

4. **Approval workflow:** After customer submits portal form, is data auto-synced to Delphi or held for manual Highgate staff review? (Ileana + Larissa to decide)

5. **Multi-property UI:** If customer has bookings at 3 Highgate properties, does one email + link show all 3, or does each property get separate email + link? (Ileana + Larissa to decide)

---

## Output for Next Phase

Once journey map is approved by all stakeholders, Prabudeva will translate it into:
- **Wireframes** (portal list, detail, form, review panels)
- **User stories** (each swimlane step = 1–2 user stories)
- **API contracts** (Delphi read/write endpoints, field mapping)
- **Data flow diagram** (technical architecture)
- **Extraction rule templates** (AI field mapping for Delphi fields)

---

## Contacts & Escalations

- **Larissa Szynski** (Hotel Bardo email/template owner): larissa.szynski@staybardo.com
- **Ileana Gaskill** (Highgate Delphi authority): igaskill@highgate.com, (347) 603-6114
- **Prabudeva Udayasooriyan** (Portal dev lead): prabudevau@blueoceansp.ai
- **Barath R. Bangalore** (Project director, journey map owner): Blue Ocean

---

## Timeline

- **Due:** Before next session (TBD, scheduled for next week)
- **Blocking:** All feature development, wireframing, and API integration design
- **Success metric:** All stakeholders sign off on Miro journey map; no open questions on email-to-portal flow, data sync, or cutoff date enforcement

