# NotebookLM Master Prompt — Event Portal Client Discovery Workshop (FINAL)

> **How to Use:** Upload this single file as a NotebookLM source. Optionally also upload `SRS_Hotel_Bardo_Event_Portal.md` and `MIRO_FLOW_Hotel_Bardo_Event_Portal.md` for richer context.
>
> **Chat prompt — Paste this:**
> *"Generate the complete slide deck from this source — all slides with full speaker notes, dual-layer visual styling, per-step questions for Adi, interaction engine table, edge case policies, review worksheet, and closing script."*

---

## MASTER PROMPT

You are preparing a **client discovery workshop presentation** for **Adi** (Highgate leadership). The topic is the **Hotel Bardo Event Portal** — how Conference Services (CS) staff and the event customer work together from booking confirmation to finalized event details.

This is **not a technical demo**. This is an **operational alignment session** where we walk Adi through the journey and pause at every step to ask: *"How do you want this to work?"*

### Audience & Tone

| DO use | DO NOT use |
|--------|------------|
| Conference Services team, CS staff | ConfServ, backend, frontend |
| Event contact, customer, group planner | User, session token, OTP gate |
| Event Portal, portal link | `/client/:token`, API, endpoint |
| Delphi (your booking system) | Salesforce NIHRM, SOQL, mirror tables |
| Email from the hotel | Logic App, template key, merge fields |
| Live today / Coming next / Needs decision | BUILT, EXISTS, PLACEHOLDER, SRS, FR-xxx |
| Document assistant, AI suggestions | GPT-4o-mini, extraction pipeline, catalog_extractor |
| F&B change deadline | event_cutoff_date |
| Final guarantee deadline | final_guarantee_date |
| Event planning workspace | BookingEventsWorkspaceView |
| Review suggestions before applying | ExtractionThreePanelView |
| Customer clicks Submit | POST submit-final |
| Approved details update in Delphi | Writeback to SF / PATCH approve-submission |
| Waiting for CS / Finalized | SUBMITTED / CONFIRMED status |
| Customer-facing menu only | show_external catalog filter |
| See what changed since invite | changelog diff |

### Visual Design Rules (apply to every slide)

- **Top lane — Staff Journey:** soft pink background `#fce4e4`, accent `#D0021B`
- **Bottom lane — Customer Journey:** soft blue background `#e8f4fc`, accent `#4A90D9`
- **Green solid border** on cards = working today in the pilot
- **Red dashed border** on cards = not built yet; label **"Coming in next phase"**
- **👁 icon** on cards = "we can show you this screen live"
- **Time flows left → right** on one wide slide (no scrolling, no panning)
- **Four connection arrows** between lanes at hook points (green, purple, red dashed, blue)

---

## SLIDE-BY-SLIDE CONTENT

---

### SLIDE 1 — Title

**Title:** Event Portal — How Staff & Customer Work Together
**Subtitle:** Hotel Bardo Pilot · Service Blueprint for Review
**Footer:** Highgate Conference Services · June 2026

**Speaker Notes:**
*"Hi Adi. Today we're walking you through the new Event Portal — not the technology, but the operations. Our goal is to align how your CS staff and the event customer interact at every step. We'll pause frequently to get your decisions. This deck is designed so you can follow the entire journey on a single page without us scrolling or moving around."*

---

### SLIDE 2 — What We're Asking You to Do Today

**Title:** Three Things We Need From You

Three boxes:
1. **Validate the flow** — Does this match how CS and customers should interact at Hotel Bardo?
2. **Answer the questions** — Every step has 2–3 specific questions we need your guidance on today.
3. **Flag gaps** — Red dashed steps are planned but not live yet. Help us confirm priority.

**Questions for Adi (meeting-level):**
- Is this the right level of detail for a Highgate-wide rollout conversation after Bardo?
- Who else from Highgate should review this before we build the remaining steps?
- Should we walk the **happy path only** today, or also cover "customer submits late" and "staff asks for changes"?

**Speaker Notes:**
*"We don't just want to show you software. We want to build the operational rulebook with you today. Every slide has questions — we'll pause for your answers before moving on."*

---

### SLIDE 3 — One View: Staff on Top, Customer Below

**Title:** The Dual-Layer Journey — One Slide, Two Tracks

**Visual:** Full journey map — single wide canvas, no scrolling.

- **Pink row (top) = what your CS team does:**
  CS-1 Booking Appears → CS-2 Review Inbox → CS-3 Send Invitation → CS-4 Submission Alert → CS-5 Review Changes → CS-6 Approve & Update Delphi

- **Blue row (bottom) = what the event contact does:**
  CU-1 Receive Email → CU-2 Verify Identity → CU-3 See Dates & Deadlines → CU-4 Review Schedule → CU-5 Open Workspace → CU-6 Enter Details / Upload → CU-7 AI Reads Document → CU-8 Review AI Suggestions → CU-9 Apply Items → CU-10 Submit → CU-11 Confirmation

- **Four colored arrows between rows** at the hook points (detailed on Slide 10)

**Questions for Adi:**
- Can you follow this in one view without us zooming in? Is one slide enough or do you want a printed handout?
- Are six staff steps and eleven customer steps the right level of detail?

**Speaker Notes:**
*"Think of it as two parallel train tracks. Staff and customer ride alongside each other until they intersect — at the email, the submission, the change request, and the final approval. Let's now walk through each track step by step."*

---

### SLIDE 4 — CS-1: Booking Appears in the System

🟢 Live today

**What happens:**
When a booking is confirmed in Delphi and the event is at least **7 days before arrival**, it automatically appears in the CS team's queue — ready for someone to send the Event Portal invitation.

**Questions for Adi:**
- Is **7 days before arrival** the right cutoff for sending the portal, or should some properties use a different window?
- Should **any booking statuses** be excluded even if they're 7+ days out (e.g., tentative holds)?
- Who on the CS team **owns** the decision to send vs. handle a booking internally?

**Speaker Notes:**
*"This is where the journey starts — your CS team sees a booking is ready. Pause here: does 7 days work for Bardo?"*

---

### SLIDE 5 — CS-2: CS Reviews the Inbox and Chooses a Booking

🟢 Live today · 👁

**What happens:**
A CS coordinator opens their dashboard, sees pending bookings sorted by date, and selects one to invite the event contact to the Event Portal.

**Questions for Adi:**
- Is "one coordinator picks from a list" how it works at Bardo today, or is it assigned by property / service manager?
- Should the dashboard show **cutoff dates and guarantee dates** before staff sends the invite?
- What does CS need to see at a glance to know a booking is **ready to invite**?

**Speaker Notes:**
*"This is the CS inbox view. We can show you this screen live. Question: what information does your team need here to make a confident decision?"*

---

### SLIDE 6 — CS-3: CS Sends the Event Portal Invitation Email

🟢 Live today · 👁

**What happens:**
Staff clicks Send. The system generates a personalized email from a template. The **portal link appears at the top** of the email so the customer finds it immediately on mobile. The customer receives one email — not a chain of follow-ups.

**Questions for Adi:**
- Confirm: **one invitation email only** — no automatic follow-ups until we agree on reminder rules?
- Is **portal link at the top of the email** the right placement for all Highgate properties?
- Who should appear as the **sender** — the property name, a CS shared mailbox, or the assigned service manager?

**↓ Hook 1 (green arrow down to CU-1):** *Email delivered → customer can now open the portal*

**Speaker Notes:**
*"This is the handoff moment — staff triggers the customer's journey. The green arrow represents the email going out. Before we move to the customer side: is one email the right approach, or do you want automated reminders?"*

---

### SLIDE 7 — CU-1: Customer Receives the Invitation Email

🟢 Live today · 👁

**What happens:**
The event contact opens the email on their phone or desktop and taps the Event Portal link to enter.

**Questions for Adi:**
- Is the event contact always the **same person** who will fill out the portal, or sometimes an assistant or planner?
- Any properties where the link should go to a **third-party planner** vs. the on-site contact?

**Speaker Notes:**
*"Now we're on the customer's track. They received the email and clicked through. Quick question: who actually fills this out at Bardo?"*

---

### SLIDE 8 — CU-2: Customer Verifies Identity and Sees Welcome

🟢 Live today · 👁

**What happens:**
Optional security step — a one-time code sent to their email. On first visit, a welcome message explains what they'll do in the portal and what to expect.

**Questions for Adi:**
- Should **every property** require the email verification code, or only high-value groups?
- What should the welcome message **emphasize** — upcoming deadlines, the schedule review, or the menu selection process?

**Speaker Notes:**
*"Security gate — optional. We can turn it on per property. What's your comfort level?"*

---

### SLIDE 9 — CU-3: Customer Sees Booking Summary and Key Dates

🔴 Coming next · 👁

**What happens:**
The portal header shows the booking name, dates, and property. Prominent banners display the **F&B change deadline** and the **final guarantee deadline**. Banners turn red as dates approach.

**Questions for Adi:**
- Cutoff and guarantee dates are **set manually in Delphi per booking** — confirm that's how Bardo negotiates with groups?
- How **aggressive** should warnings be as dates approach — informational banner only, or actively blocking certain actions?
- Should customers see **who their CS contact is** on this screen (name, email, phone)?

**↑ Hook 3 landing point:** This is where the customer returns if staff requests changes.

**Speaker Notes:**
*"This screen is not built yet — it's the red dashed card on the map. But it's critical for setting customer expectations. How aggressive should these deadline warnings be?"*

---

### SLIDE 10 — CU-4: Customer Reviews the Contracted Event Schedule

🔴 Coming next · 👁

**What happens:**
A read-only view of all events on the booking — date, time, room, setup style, expected attendance. This is the "contract" they are planning against. Shown as a **dedicated panel**, not a small popup (schedules can span multiple pages).

**Questions for Adi:**
- Is the Delphi schedule **always accurate enough** to show directly to the customer, or does CS sometimes edit before sending the invite?
- Should customers be able to **download or print** the schedule from the portal?
- Is there anything on the schedule that should be **hidden** from the customer (internal notes, pricing, room codes)?

**Speaker Notes:**
*"The customer needs to see what they're planning against. This is a read-only contract view. Key question: is Delphi always accurate enough to show raw?"*

---

### SLIDE 11 — CU-5: Customer Opens the Event Workspace

🟢 Live today · 👁

**What happens:**
For each event day/function, the customer sees item categories in order: **Food → Beverage → Setup → AV → Notes**. They browse and select from the hotel's **approved customer-facing catalog** (items you've marked as visible to clients).

**Questions for Adi:**
- Confirm **section order** (Food → Bev → Setup → AV → Notes) works for all Highgate properties, or is it Bardo-specific?
- Items not on the catalog go in **Notes** for CS to handle — is that acceptable, or do customers need a "custom request" form?
- Should customers see **prices** in the portal?

**Speaker Notes:**
*"This is the core workspace — we can demo this live. Three big questions here: section order, pricing visibility, and how custom requests work."*

---

### SLIDE 12 — CU-6: Customer Enters Details or Uploads an Agenda

🟢 Live today · 👁

**What happens:**
The customer can adjust quantities, add manual line items, or upload a PDF/Word agenda document (up to 10MB) instead of typing everything. The system supports PDF, DOCX, XLSX, and CSV files.

**Questions for Adi:**
- What file types do customers **actually send** today — agendas, BEOs, banquet checklists, spreadsheets?
- Should uploading be **encouraged** ("Upload your agenda and we'll do the rest") or just optional?
- Is **10MB** enough for the files your groups typically send?

**Speaker Notes:**
*"This is where the AI magic starts. If the customer uploads a document, we read it automatically. But first: what kinds of files are groups actually sending you today?"*

---

### SLIDE 13 — CU-7: AI Reads the Document and Suggests Matches

🟢 Live today · 👁

**What happens:**
If the customer uploaded a file, the system reads it and automatically maps items from their document to the hotel's menu catalog. A progress indicator shows while it's working.

**Questions for Adi:**
- Are you comfortable with **AI-assisted matching** for customer-facing work, knowing CS still reviews before anything is finalized?
- Should customers **know** AI was used (e.g., "Suggested by document assistant"), or should it be invisible?
- What happens when AI **can't match** an item — force the customer to enter it manually, or flag it for a CS follow-up call?

**Speaker Notes:**
*"The AI reads the uploaded agenda and suggests matches to your catalog. The customer reviews every suggestion — nothing is auto-applied. Are you comfortable with this approach?"*

---

### SLIDE 14 — CU-8: Customer Reviews AI Suggestions (Three-Panel View)

🟢 Live today · 👁

**What happens:**
The customer sees three panels side by side: (1) what was in their original document, (2) what the system understood, and (3) the suggested catalog items. They accept or reject each suggestion before it appears on their event.

**Questions for Adi:**
- Is it OK to ask customers to do this **self-service review**, or should AI results go to CS only?
- Who is accountable if a **wrong item** gets applied — the customer (they approved it) or CS (they should have caught it)?

**Speaker Notes:**
*"This is the review gate — nothing gets applied without the customer confirming. We can show you this screen live."*

---

### SLIDE 15 — CU-9: Customer Applies Accepted Items

🟢 Live today

**What happens:**
Accepted items are added to the event workspace. CS can later see which items came from the AI vs. what the customer typed manually. Duplicate items are automatically skipped.

**Questions for Adi:**
- Should applied AI items be **treated as tentative** until CS approves the full submission?
- Can customers **edit or remove** AI-suggested items after applying them?

**Speaker Notes:**
*"Items are now in the workspace. CS will see a clear badge showing AI vs. manual source. Quick check: should these be tentative until CS approves?"*

---

### SLIDE 16 — CU-10: Customer Submits Their Event Details

🔴 Coming next · 👁

**What happens:**
Customer clicks Submit when they're done. The system enforces two date rules:
- **Past F&B change deadline:** Warn the customer but allow submission with a "I acknowledge I'm submitting late" checkbox.
- **Past final guarantee deadline:** Block submission entirely. Portal becomes read-only.

**Questions for Adi:**
- After the F&B deadline, can customers still submit with a **late acknowledgment**, or is it a hard block?
- After the final guarantee date, should the portal be **fully locked** or can they still view their details?
- One submit for the **whole booking** (all events at once), or per individual event?

**↑ Hook 2 (purple arrow up to CS-4):** *Submission triggers staff notification*

**Speaker Notes:**
*"This is the second major handoff — customer is done, staff takes over. The purple arrow fires the alert. Critical question: what's your late submission policy?"*

---

### SLIDE 17 — CU-11: Customer Sees Confirmation

🔴 Coming next · 👁

**What happens:**
Thank-you screen. A confirmation email is sent. The portal becomes read-only unless staff requests changes.

**Questions for Adi:**
- What message reassures the customer that **CS received** their submission?
- Should the confirmation include a **summary PDF attachment** or a link back to the read-only portal?
- How long should read-only access last — until arrival day? Indefinitely?

**↓ Hook 4 landing point from CS-6**

**Speaker Notes:**
*"Journey complete for the customer. They're locked out unless your team sends it back. What should this thank-you message say?"*

---

### SLIDE 18 — CS-4: CS Is Notified That the Customer Submitted

🔴 Coming next

**What happens:**
When the customer clicks Submit, the assigned CS staff member gets an alert (in the dashboard and by email) so they know it's time to review.

**Questions for Adi:**
- Who gets the alert — **service manager**, assigned coordinator, or both?
- Is an **email alert enough**, or do you need this in a daily CS workflow queue?
- After submit, should the customer be **locked out of editing** until staff responds?

**Speaker Notes:**
*"Staff gets the ball back. Who should receive this alert at Bardo?"*

---

### SLIDE 19 — CS-5: CS Reviews What the Customer Entered

🟢 Live today (review screen) · 👁
🔴 Submit comparison not wired yet

**What happens:**
CS opens a workspace that shows what changed — line items, quantities, AI-suggested items vs. manual entries — compared to when the invitation was first sent.

**Questions for Adi:**
- What does CS need to see to **approve quickly** vs. send back for changes?
- Should CS review **every line item**, or only items the customer changed?
- When CS requests changes, should the customer get **one email with a specific message from staff**, or just the same portal link with no context?

**↙ Hook 3 (dashed red arrow down to CU-3):** *Request changes → customer returns to portal*

**Speaker Notes:**
*"This is the review workspace — we can show you this live. The red dashed arrow is the revision loop. How many rounds of back-and-forth is normal for your groups?"*

---

### SLIDE 20 — CS-6: CS Approves and Updates Delphi

🔴 Coming next

**What happens:**
When CS approves, accepted event details are automatically written back into Delphi. The customer receives a final confirmation email. The portal becomes permanently read-only.

**Questions for Adi:**
- Must **every approval** push to Delphi automatically, or should some properties review in Delphi first before the push?
- If Delphi rejects an item update (e.g., discontinued catalog item), who fixes it — CS or engineering support?
- What should the **customer confirmation email** say — a simple "thank you," or a summary of what was approved?

**↓ Hook 4 (blue arrow down to CU-11):** *Approved in Delphi → customer sees final confirmation*

**Speaker Notes:**
*"This is the final handoff — Delphi is updated, customer is confirmed. The blue arrow closes the loop. Must this be automatic?"*

---

### SLIDE 21 — Where Staff & Customer Connect (The Four Hooks)

**Title:** The Interaction Engine — Where the Two Journeys Meet

| # | What connects | Staff side | Customer side | Decision for Adi |
|---|---------------|------------|---------------|------------------|
| 1 🟢 | Invitation sent | CS sends email | Customer receives link | Timing, sender, one email only? |
| 2 🟣 | Customer finished | CS gets alert | Customer submits & locks | Who gets alert? Lock portal after submit? |
| 3 🔴 | Changes needed | CS requests edits | Customer re-enters portal | Unlimited rounds OK? What message in the email? |
| 4 🔵 | Final approval | CS approves → Delphi updates | Customer gets confirmation | Auto push to Delphi or manual step first? |

**Speaker Notes:**
*"These four hooks are the only cross-lane dependencies. Everything else stays in its own lane. We need your policy on each one."*

---

### SLIDE 22 — What's Live vs. What's Next

**Title:** Pilot Status

**Working today at Hotel Bardo:**
- Bookings sync from Delphi automatically
- CS sends Event Portal invitation via email
- Customer opens portal, sees welcome screen
- Customer browses catalog, edits events, uploads documents
- AI suggests catalog matches from uploaded files
- Customer reviews and applies AI suggestions
- CS can review changes in their workspace

**Planned next (red dashed on the map):**
- Cutoff & guarantee date warning banners
- Full contracted event schedule panel
- Customer Submit button with deadline enforcement
- Staff alert when customer submits
- Staff approve & automatic Delphi write-back
- Customer confirmation screen & read-only lock
- Reminder emails before deadlines (future phase)

**Questions for Adi:**
- Which **red dashed** item is the highest priority for the Bardo go-live?
- Is anything in "working today" **not acceptable** as-is for a real customer?
- Timeline expectation — are we talking weeks or months for the planned items?

**Speaker Notes:**
*"Green = live today. Red dashed = we know exactly what to build, we just need your priority order."*

---

### SLIDE 23 — Edge Cases: Your Rules, Not Ours

**Title:** Scenarios We Need Your Policy On

| Scenario | Our proposed plan | Question for Adi |
|----------|-------------------|------------------|
| Booking less than 7 days out | No portal — CS handles internally | Confirm for all properties? |
| Customer misses F&B deadline | Warn but allow late submit with acknowledgment | Block instead? |
| Customer misses guarantee date | Block submit; portal goes read-only | Allow a CS override for exceptions? |
| Staff wants changes after submit | Customer gets same link back with a staff note | How many rounds is normal? |
| AI suggests wrong item | Customer reviews and rejects before applying | Escalate to CS review only? |
| Multiple events on one booking | One portal with tabs per event, one submit for all | Is per-event submit better? |
| Delphi rejects an update during write-back | CS retries from their workspace | Who owns fixing Delphi issues — CS or support? |

**Speaker Notes:**
*"Software is only as good as the rules it follows. We have a proposed plan for each scenario — we need your ruling."*

---

### SLIDE 24 — Adi Review: Capture Your Answers

**Title:** Review Worksheet

**Flow Validation:**
- [ ] Staff journey matches how CS works today: Yes / No / Notes: ___
- [ ] Customer journey matches what we promise groups: Yes / No / Notes: ___

**Priority Ranking (rank 1–6 for the planned items):**
- [ ] Cutoff & guarantee warning banners
- [ ] Contracted event schedule panel
- [ ] Submit button + staff alert
- [ ] Approve + automatic Delphi update
- [ ] Customer confirmation screen
- [ ] Reminder emails before deadlines

**Decisions captured today:**
1. 7-day rule: ___
2. Who receives submission alerts: ___
3. Late submit policy (warn vs. block): ___
4. Auto Delphi write-back (yes / no / conditional): ___
5. Portal name "Event Portal" for Highgate-wide use: Approved / Discuss with Ileana: ___

**Open questions to take offline:**
- ___
- ___
- ___

**Speaker Notes:**
*"This is a printable handout. If we can fill this in today, we have everything we need to finish the Bardo pilot."*

---

### SLIDE 25 — Next Steps & The Final Question

**Title:** What Happens After This Review

**We will:**
1. Update the blueprint based on your answers today
2. Share the revised flow with Larissa (email templates) and Ileana (Delphi configuration)
3. Build the red-dashed items in the priority order you ranked

**We need from Highgate:**
- Sign-off on the journey flow (or a list of changes)
- Answers to the priority ranking
- Names of anyone else who should review before go-live

**The Final Question:**
> *"What is the one thing in this flow that would make you uncomfortable putting a real Hotel Bardo customer through it today?"*

**Speaker Notes:**
*"Thank you for your time, Adi. Your answers today give us the exact operational rulebook we need to finish the Bardo pilot. We'll have the updated blueprint back to you within the week."*

---

## NOTEBOOKLM OUTPUT INSTRUCTIONS

When generating the deck from this prompt:

1. **Remove all technical content** — no file names, no APIs, no database references, no SRS numbers
2. **Keep the dual-layer visual layout** — pink staff lane on top, blue customer lane on bottom, green/red card borders, 👁 icons, four colored arrows
3. **Every step must include "Questions for Adi"** — this is the primary deliverable of the presentation
4. Use **business language** a hotel operations leader understands (refer to the translation table above)
5. Include **detailed speaker notes** on every slide that coach the presenter to pause and collect answers
6. Slide 3 (hero map) should be the **single wide-canvas overview** — no scrolling, no panning
7. Generate the Review Worksheet (Slide 24) as a **printable one-page handout**
8. Do NOT invent features outside this spec (no e-signatures, no auto-initiate, no multi-property portfolio view)
9. Title the deck: **"Event Portal Service Blueprint — Client Review"**

---

## ONE-LINE CHAT COMMANDS

After uploading this file as a source, use any of these:

1. `Generate the complete slide deck — all slides with speaker notes, questions for Adi, and review worksheet.`
2. `Create only the hero journey map slide (Slide 3) with dual-layer layout.`
3. `Create the Interaction Engine table (Slide 21) with the four hooks.`
4. `Create the Edge Cases policy table (Slide 23).`
5. `Create the Adi Review Worksheet (Slide 24) as a printable one-page handout.`
6. `Generate a 60-second presenter walkthrough script for the hero map.`

---

*Source: SRS_Hotel_Bardo_Event_Portal.md · MIRO_FLOW_Hotel_Bardo_Event_Portal.md · Internal daily call 2026-06-05 · June 2026*
