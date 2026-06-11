# NotebookLM Prompt — Event Portal Service Blueprint (Client Review for Adi)

> **Purpose:** Regenerate the slide deck / PDF as a **client review session**, not a technical spec.  
> **Audience:** Adi (Highgate leadership) — operations and product decisions, not engineering.  
> **Visual:** Keep the dual-layer journey map from the current blueprint (Staff top / Customer bottom, green = live, red dashed = not yet built, 👁 = show screen).  
> **Do NOT include:** file names, API endpoints, database tables, component names, or developer jargon.

---

## MASTER PROMPT (paste into NotebookLM Chat)

You are preparing a **client review presentation** for **Adi** at Highgate. The topic is the **Hotel Bardo Event Portal** — how Conference Services staff and the event customer work together from booking to confirmed event details.

The current blueprint deck is **too technical**. Rewrite it completely for a **business audience**.

### Your job
Create a slide deck (10–14 slides) that Adi can walk through in a **review meeting** where the goal is to **validate the flow and surface open questions** — not to explain how the software is built.

### Tone & language rules

| DO use | DO NOT use |
|--------|------------|
| Conference Services team, CS staff | ConfServ, backend, frontend |
| Event contact, customer, group planner | User, session token, OTP gate |
| Event Portal, portal link | `/client/:token`, API, endpoint |
| Delphi (your booking system) | Salesforce NIHRM, SOQL, mirror tables |
| Email from the hotel | Logic App, template key, merge fields |
| Live today / Coming next / Needs decision | BUILT, EXISTS, PLACEHOLDER, SRS |
| "We need your input on…" | FR-xxx, EC-xx, implementation order |

### Visual design (keep from current blueprint)
- **Top lane — Staff Journey:** soft pink background `#fce4e4`
- **Bottom lane — Customer Journey:** soft blue background `#e8f4fc`
- **Green solid border** on cards = working today in the pilot
- **Red dashed border** on cards = not built yet; label **"Coming in next phase"**
- **👁 icon** on cards = "we can show you this screen live"
- **Time flows left → right** on one wide slide (no scrolling)
- **Four connection arrows** between lanes (see Hook slide below)

---

## SLIDE-BY-SLIDE CONTENT

---

### SLIDE 1 — Title
**Title:** Event Portal — How Staff & Customer Work Together  
**Subtitle:** Hotel Bardo Pilot · Service Blueprint for Review  
**Footer:** Highgate Conference Services · June 2026  

**Opening line for presenter:**  
*"This is not a technical document. We want you to follow the journey and tell us where it matches how Highgate works — and where it doesn't."*

---

### SLIDE 2 — Why this meeting
**Title:** What We're Asking You to Do Today  

Three boxes:
1. **Validate the flow** — Does this match how CS and customers should interact at Hotel Bardo?
2. **Answer the questions** — Each step has 2–3 questions we need Highgate input on
3. **Flag gaps** — Red dashed steps are planned but not live; confirm priority

**Questions for Adi (meeting-level):**
- Is this the right level of detail for a Highgate-wide rollout conversation after Bardo?
- Who else from Highgate should review this before we build the red-dashed steps?
- Should we walk the **happy path only**, or also cover "customer submits late" and "staff asks for changes"?

---

### SLIDE 3 — The big picture (dual-layer map)
**Title:** One View: Staff on Top, Customer Below  

**Explain in plain language:**
- **Pink row = what your CS team does**
- **Blue row = what the event contact does**
- **Arrows between rows = where one person's action triggers the other**
- Left to right = time

**Hero visual:** Full journey map (same layout as the service blueprint image):
- Staff: CS-1 → CS-2 → CS-3 → CS-4 → CS-5 → CS-6
- Customer: CU-1 → CU-2 → CU-3 → CU-4 → CU-5 → CU-6 → CU-7 → CU-8 → CU-9 → CU-10 → CU-11
- Four colored arrows at hook points

**Questions for Adi:**
- Can you follow this without us zooming in? Is one slide enough or do you want a printed handout?
- Are the six staff steps and eleven customer steps the right granularity?

---

### SLIDE 4 — Staff Journey (CS-1 to CS-6)

Present as **six cards** in the pink lane. Each card format:

---

**CS-1 · Booking appears in the system**  
🟢 Live today  

**What happens:**  
When a booking is confirmed in Delphi and the event is far enough out (at least 7 days before arrival), it appears in the CS team's queue — ready for someone to send the Event Portal invitation.

**Questions for Adi:**
- Is **7 days before arrival** the right cutoff for sending the portal, or should some properties differ?
- Should **any booking statuses** be excluded even if they're 7+ days out?
- Who on the CS team **owns** the decision to send vs. handle internally?

---

**CS-2 · CS reviews the inbox and chooses a booking**  
🟢 Live today · 👁  

**What happens:**  
A CS coordinator opens their dashboard, sees pending bookings, and selects one to invite the event contact to the Event Portal.

**Questions for Adi:**
- Is "one coordinator picks from a list" how it works at Bardo today, or is it assigned by property / service manager?
- Should the dashboard show **cutoff dates and guarantee dates** before staff sends the invite?
- What does CS need to see at a glance to know a booking is **ready to invite**?

---

**CS-3 · CS sends the Event Portal invitation email**  
🟢 Live today · 👁  

**What happens:**  
Staff clicks Send. The system generates a personalized email. The **portal link appears at the top** of the email so the customer finds it immediately on mobile. The customer gets one email — not a chain.

**Questions for Adi:**
- Confirm: **one invitation email only** — no automatic follow-ups until we agree on reminder rules?
- Is **portal link at the top** the right placement for all Highgate properties?
- Who should appear as the **sender** — property, CS shared mailbox, or service manager?

**↓ Hook 1 (green arrow to CU-1):** *Email delivered → customer can open the portal*

---

**CS-4 · CS is notified that the customer submitted**  
🔴 Coming next  

**What happens:**  
When the customer clicks Submit on the portal, the assigned CS staff member gets an alert (in the app and by email) so they know it's time to review.

**Questions for Adi:**
- Who gets the alert — **service manager**, assigned coordinator, or both?
- Is an **email enough**, or do you need this in a daily CS workflow queue?
- After submit, should the customer be **locked out of editing** until staff responds?

---

**CS-5 · CS reviews what the customer entered**  
🟢 Live today (review screen) · 👁  
🔴 Submit comparison not wired yet  

**What happens:**  
CS opens a workspace that shows what changed — line items, quantities, AI-suggested items vs. manual entries — compared to when the invitation was sent.

**Questions for Adi:**
- What does CS need to see to **approve quickly** vs. send back for changes?
- Should CS review **every line item**, or only items the customer changed?
- When CS requests changes, should the customer get **one email with a message**, or only the same portal link?

**↙ Hook 3 (dashed red arrow to CU-3):** *Request changes → customer returns to portal*

---

**CS-6 · CS approves and updates Delphi**  
🔴 Coming next  

**What happens:**  
When CS approves, accepted details are written back into Delphi. The customer receives a confirmation that their event details are finalized. The portal becomes read-only.

**Questions for Adi:**
- Must **every approval** push to Delphi automatically, or should some properties review in Delphi first?
- If Delphi rejects an update, who fixes it — CS or engineering?
- What should the **customer confirmation email** say — simple thank you, or summary of what was approved?

**↓ Hook 4 (blue arrow to CU-11):** *Approved in Delphi → customer sees confirmation*

---

### SLIDE 5 — Customer Journey (CU-1 to CU-11)

Present as **eleven cards** in the blue lane. Same card format.

---

**CU-1 · Customer receives the invitation email**  
🟢 Live today · 👁  

**What happens:**  
The event contact opens the email on phone or desktop and taps the Event Portal link.

**Questions for Adi:**
- Is the event contact always the **same person** who will fill out the portal, or sometimes an assistant?
- Any properties where the link should go to a **planner vs. on-site contact**?

---

**CU-2 · Customer verifies identity and sees welcome**  
🟢 Live today · 👁  

**What happens:**  
Optional security step (code by email). First visit shows a welcome message explaining what they'll do in the portal.

**Questions for Adi:**
- Should **every property** require the security code, or only high-value groups?
- What should the welcome message **emphasize** — deadlines, schedule review, or menu selection?

---

**CU-3 · Customer sees booking summary and key dates**  
🔴 Coming next · 👁  

**What happens:**  
Header shows booking name, dates, property. Prominent banners show **event cutoff date** (last day to change F&B) and **final guarantee date** (last day to submit counts).

**Questions for Adi:**
- Cutoff and guarantee dates are **set manually in Delphi per booking** — confirm that's how Bardo negotiates with groups?
- How **aggressive** should warnings be as dates approach — banner only, or blocking actions?
- Should customers see **who their CS contact is** on this screen?

**↑ Hook 3 landing point** when staff requests changes

---

**CU-4 · Customer reviews the contracted event schedule**  
🔴 Coming next · 👁  

**What happens:**  
Read-only view of all events on the booking — date, time, room, setup, expected attendance. This is the "contract" they are planning against. Shown as a **full panel**, not a popup (schedules can be long).

**Questions for Adi:**
- Is the Delphi schedule **always accurate enough** to show directly, or does CS edit before invite?
- Should customers be able to **download or print** the schedule from the portal?
- Anything on the schedule that should be **hidden** from the customer?

---

**CU-5 · Customer opens the event workspace**  
🟢 Live today · 👁  

**What happens:**  
For each event day/function, customer sees sections in order: Food → Beverage → Setup → AV → Notes. They pick from the hotel's **approved menu catalog** (items you've marked as customer-facing).

**Questions for Adi:**
- Confirm section order works for **all Highgate properties**, or Bardo-specific?
- Items not on the catalog go in **notes** for CS to negotiate — is that acceptable?
- Should customers see **prices** in the portal?

---

**CU-6 · Customer enters details or uploads an agenda**  
🟢 Live today · 👁  

**What happens:**  
Customer adjusts quantities, adds items, or uploads a PDF/Word agenda (up to 10MB) instead of typing everything.

**Questions for Adi:**
- What file types do customers **actually send** today — agenda, BEO, banquet checklist?
- Should upload be **encouraged** or optional for every group?
- Max file size — is 10MB enough?

---

**CU-7 · AI reads the document and suggests menu matches**  
🟢 Live today · 👁  

**What happens:**  
If they uploaded a file, the system reads it and maps suggested items to the hotel catalog. Progress shown while processing.

**Questions for Adi:**
- Are you comfortable with **AI-assisted** matching for customer-facing work, with CS review before it counts?
- Should customers know AI was used, or is it invisible to them?
- What happens when AI **can't match** — force manual entry or CS follow-up call?

---

**CU-8 · Customer reviews AI suggestions (three-panel view)**  
🟢 Live today · 👁  

**What happens:**  
Customer sees: original document | what was understood | suggested catalog items. They accept or reject each suggestion before it appears on their event.

**Questions for Adi:**
- Is it OK to ask customers to do this **self-service review**, or should AI results go to CS only?
- Who is accountable if a **wrong item** gets applied — customer or CS?

---

**CU-9 · Customer applies accepted items to their event**  
🟢 Live today  

**What happens:**  
Accepted items are added to the event. CS can later see what came from AI vs. what the customer typed manually.

**Questions for Adi:**
- Should applied AI items be **treated as tentative** until CS approves the full submission?
- Can customers **edit or remove** AI items after applying?

---

**CU-10 · Customer submits their event details**  
🔴 Coming next · 👁  

**What happens:**  
Customer clicks Submit when done. Rules: **warn** if past event cutoff (late changes); **block** if past final guarantee date.

**Questions for Adi:**
- After event cutoff, can customers still submit with an **"I know I'm late"** acknowledgment?
- After final guarantee, should the portal be **fully read-only** or can they still view?
- One submit for the **whole booking**, or per event?

**↑ Hook 2 (purple arrow to CS-4):** *Submission → staff notified*

---

**CU-11 · Customer sees confirmation**  
🔴 Coming next · 👁  

**What happens:**  
Thank-you screen. Email confirmation sent. Portal becomes read-only unless staff requests changes.

**Questions for Adi:**
- What message reassures the customer that **CS received** their submission?
- Should confirmation include a **summary PDF** or link back to read-only portal?
- How long should read-only access last — until arrival?

**↓ Hook 4 from CS-6**

---

### SLIDE 6 — The four handoffs (Interaction Engine)

**Title:** Where Staff & Customer Connect  

Plain-language table — **no technical columns**:

| # | What connects | Staff side | Customer side | Questions for Adi |
|---|---------------|------------|---------------|-------------------|
| 1 🟢 | Invitation sent | CS sends email | Customer receives link | Timing, sender, one email only? |
| 2 🟣 | Customer finished | CS gets alert | Customer submits | Who gets alert? Lock portal after submit? |
| 3 🔴 | Changes needed | CS requests edits | Customer re-enters portal | Unlimited rounds OK? What message? |
| 4 🔵 | Final approval | CS approves → Delphi | Customer gets confirmation | Auto push to Delphi or manual step? |

**Visual:** Same four arrows on the journey map.

---

### SLIDE 7 — What's live vs. what's next

**Title:** Pilot Status — No Engineering Detail  

Two columns only:

**Working today at Hotel Bardo**
- Bookings sync from Delphi
- CS sends Event Portal invitation
- Customer opens portal, sees welcome
- Customer edits events, uploads documents
- AI suggests catalog matches
- CS can review changes in workspace

**Planned next (red dashed on map)**
- Cutoff & guarantee date banners
- Full event schedule panel
- Customer Submit button with date rules
- Staff alert when customer submits
- Approve & push back to Delphi
- Customer confirmation & read-only portal
- Reminder emails before deadlines

**Questions for Adi:**
- Which **red dashed** item is highest priority for the Bardo go-live?
- Is anything in "working today" **not acceptable** as-is for client-facing use?
- Timeline expectation for "planned next" — weeks or months?

---

### SLIDE 8 — Scenarios we need your policy on

**Title:** Edge Cases — Your Rules, Not Ours  

| Scenario | Our current plan | Question for Adi |
|----------|------------------|------------------|
| Booking less than 7 days out | No portal — CS handles internally | Confirm for all properties? |
| Customer misses event cutoff | Warn but allow late submit | Block instead? |
| Customer misses guarantee date | Block submit; read-only | Allow CS override? |
| Staff wants changes after submit | Customer gets same link back | How many rounds is normal? |
| AI suggests wrong item | Customer reviews before apply | Escalate to CS only? |
| Multiple events on one booking | One portal, tabs per event | One submit for all? |
| Write-back to Delphi fails | CS retries from workspace | Who owns fixing Delphi? |

---

### SLIDE 9 — Review worksheet (printable / handout)

**Title:** Adi Review — Capture Your Answers  

Create a **one-page checklist** with empty lines:

**Flow validation**
- [ ] Staff journey matches how CS works today: Yes / No / Notes: ___
- [ ] Customer journey matches what we promise groups: Yes / No / Notes: ___

**Priority (rank 1–6 the red-dashed items)**
- [ ] Cutoff banners  
- [ ] Schedule panel  
- [ ] Submit + staff alert  
- [ ] Approve + Delphi update  
- [ ] Customer confirmation  
- [ ] Reminder emails  

**Decisions needed this meeting**
1. 7-day rule: ___
2. Who receives submission alerts: ___
3. Late submit policy: ___
4. Auto Delphi write-back: Yes / No / Conditional: ___
5. Highgate-wide name "Event Portal": Approved / Discuss with Ileana: ___

**Open questions to take offline**
- ___
- ___
- ___

---

### SLIDE 10 — Close & next steps

**Title:** What Happens After This Review  

**We will:**
1. Update the blueprint based on your answers
2. Share revised flow with Larissa (email/templates) and Ileana (Delphi fields)
3. Build red-dashed items in agreed priority order

**We need from Highgate:**
- Sign-off on flow (or list of changes)
- Answers to priority ranking
- Names of anyone else who should review before go-live

**Closing question for Adi:**  
*"What is the one thing in this flow that would make you uncomfortable putting a real Bardo customer through it today?"*

---

## NOTEBOOKLM OUTPUT INSTRUCTIONS

When generating the deck from this prompt:

1. **Remove all technical content** from the previous blueprint (no `.tsx`, no APIs, no SRS references)
2. **Keep the visual layout** from the service blueprint image — dual lanes, card grid, green/red borders, eye icons, four arrows
3. **Every step slide or card must include "Questions for Adi"** — this is the primary deliverable
4. Use **business language** a hotel operations leader understands
5. Slide 3 (hero map) should match the image structure the client already approved
6. Include **speaker notes** that say: *"Pause here — ask Adi the questions on this card before moving on"*
7. Optional: generate Slide 9 as a **separate one-page PDF handout** for the meeting
8. Title the deck: **"Event Portal Service Blueprint — Client Review"** (not "Architecture" or "UI Readiness Assessment")

---

## ONE-LINE CHAT COMMANDS

After uploading this file:

1. `Regenerate the full deck for Adi client review — business language only, questions on every step.`
2. `Create only Slide 3 hero map + Slide 6 handoffs with review questions.`
3. `Create Slide 9 as a printable Adi review worksheet.`
4. `Convert the technical ConfServ_Service_Blueprint.pdf into this client-friendly version.`

---

## MAPPING: Technical names → Client language (for NotebookLM)

Use this when rewriting any technical source:

| Technical (hide) | Client language (show) |
|------------------|------------------------|
| Delphi Booking Sync | Booking appears in CS queue |
| ConfServInbox | CS dashboard / inbox |
| InitiateModal | Send Event Portal invitation |
| session_token / portal_url | Secure portal link |
| OTP Security Gate | Email verification (optional) |
| LandingWelcomeModal | Welcome screen |
| event_cutoff_date | F&B change deadline |
| final_guarantee_date | Final guarantee deadline |
| BookingEventsWorkspaceView | Event planning workspace |
| AI extraction / GPT | Document assistant suggests menu items |
| ExtractionThreePanelView | Review suggestions before applying |
| POST submit | Customer clicks Submit |
| Writeback to SF / Delphi | Approved details update in Delphi |
| SUBMITTED / CONFIRMED status | Waiting for CS / Finalized |
| show_external catalog | Customer-facing menu only |
| changelog diff | See what changed since invite |

---

*Companion to: SRS_Hotel_Bardo_Event_Portal.md (internal — do not paste into client deck)*  
*Replaces technical framing in: ConfServ_Service_Blueprint.pdf*
