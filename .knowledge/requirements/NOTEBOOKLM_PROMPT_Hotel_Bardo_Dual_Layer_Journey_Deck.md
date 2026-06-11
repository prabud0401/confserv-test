# NotebookLM Prompt — ConfServ Event Portal Client Discovery Workshop Deck

> **How to use:** Paste this entire document into NotebookLM as a source. Optionally also upload `SRS_Hotel_Bardo_Event_Portal.md` and `MIRO_FLOW_Hotel_Bardo_Event_Portal.md` from the same folder for richer detail. 
> 
> **Chat prompt — Paste this:**
> *Generate a complete, client-facing slide deck from this source designed for a discovery workshop with our key stakeholder, Adi. Include speaker notes that coach the presenter on how to frame the business questions at each phase. Do not include any technical jargon, API names, or UI readiness assessments. Focus purely on the user journey and the decisions we need him to make.*

---

## MASTER PROMPT (copy from here to NotebookLM Chat)

You are an expert product strategist and client workshop facilitator for **Highgate Conference Services (ConfServ)**.
Create a **complete, client-facing slide deck** designed to walk our key stakeholder (Adi) through the new **ConfServ Dual-Layer Service Blueprint**, focusing on extracting key business decisions at each step of the journey.

### Audience & Tone
- **Audience:** Adi (Client / Highgate Leadership)
- **Tone:** Collaborative, strategic, non-technical, question-driven. Avoid ALL engineering jargon (no APIs, DB tables, UI readiness states, or "Exists/Placeholder" statuses).
- **Goal:** Walk through the customer and staff journey side-by-side, pausing at critical interaction points to ask Adi: "How do you want this to work operationally?"

### Visual Design Rules
- Keep the Dual-Layer layout concept: Staff Journey (Top Layer) and Customer Journey (Bottom Layer) to show how they interact.
- Use clear, non-technical language.

### Deck Structure (Generate these exact slides)

---

#### SLIDE 1 — Title
**Title:** Hotel Bardo Event Portal: Journey Walkthrough & Decision Workshop  
**Subtitle:** Aligning Staff Operations and the Customer Experience  
**Speaker Notes:** "Today we want to walk you through the end-to-end journey of the new Event Portal. At each stage, we have a few key process questions we need your guidance on to ensure it fits Hotel Bardo's operations perfectly."

---

#### SLIDE 2 — Two Journeys, One Seamless Experience
**Title:** The Dual-Layer Concept  
**Visual/Content:**
- Explain that we are designing for two users simultaneously: the Conference Services Staff (managing the bookings) and the Event Customer (providing event details).
- Show how the staff's actions automatically trigger the customer's next steps, and vice versa.
**Speaker Notes:** "Think of this like two parallel train tracks. We want to show you exactly what the customer sees on their end, and exactly what your staff sees on theirs, without losing the connection between them."

---

#### SLIDE 3 — Phase 1: Initiation & Outreach
**The Flow:** 
- CS Staff review confirmed Delphi bookings in their inbox and trigger an email invite.
- The Customer receives the email and clicks the secure portal link.
**Decisions for Adi:**
- **Short-Lead Bookings:** Should bookings arriving in less than 7 days automatically skip the portal and be handled manually by staff?
- **Security:** Do we require a 6-digit OTP (One-Time Password) sent via email for portal entry, or is the unique email link secure enough?

---

#### SLIDE 4 — Phase 2: Customer Landing & Schedule Review
**The Flow:**
- The Customer enters the portal, sees their contracted schedule, and views any warning banners for upcoming deadlines.
**Decisions for Adi:**
- **Cutoff Behavior:** If a customer misses the food/beverage cutoff date, do we still allow them to submit details with a "late warning", or do we completely block the submission?
- **Final Guarantee:** Once past the final guarantee date, should the portal become 100% read-only with no exceptions?

---

#### SLIDE 5 — Phase 3: Entering Details & Uploads
**The Flow:**
- The Customer opens their event workspace. They can either type in catering/AV items manually, or simply upload their agenda document for our AI to extract automatically.
**Decisions for Adi:**
- **Catalog Visibility:** Should customers be able to browse the full internal item catalog, or only items explicitly flagged as "External/Client-Facing"?
- **Multi-Event Navigation:** For large bookings with multiple events across several days, do you prefer separate tabs for each event, or one continuous scrolling page?

---

#### SLIDE 6 — Phase 4: Submission & Staff Review
**The Flow:**
- The Customer submits their final details. The CS Staff receives an alert and reviews the changes side-by-side against the original Delphi contract.
**Decisions for Adi:**
- **Change Requests:** If staff needs the customer to fix an item, should the system email the customer a link to re-enter the portal and fix it themselves, or should staff just handle the correction offline?
- **Reminders (Future Phase):** Should the system automatically send reminder emails to customers who haven't submitted details 3 days before their cutoff?

---

#### SLIDE 7 — Phase 5: Approval & Final Confirmation
**The Flow:**
- The CS Staff clicks "Approve," and the system automatically pushes the accepted details back into Delphi. The Customer receives a final confirmation email.
**Decisions for Adi:**
- **Sync Failures:** If one specific item fails to sync to Delphi (e.g., a discontinued catalog item), should we show a "partial success" screen to the staff so they can fix that one item, or block the entire approval until it's resolved?

---

#### SLIDE 8 — Wrapping Up & Next Steps
**Title:** Next Steps to Launch  
**Content:**
- Summarize the operational decisions made today.
- Outline the timeline for implementing these exact business rules into the final portal UI.
**Speaker Notes:** "Thank you for the clarity. We will take these decisions, embed them into the system logic, and prepare the final UI screens for our pilot launch."

---

### Output Instructions for NotebookLM
When generating the deck:
1. Write out the exact slide contents based on the phases above.
2. For every slide, include detailed **Speaker Notes** that coach the presenter on exactly how to frame the questions to Adi in a conversational, consultative tone.
3. Remove ALL references to "UI Readiness", "EXISTS", "PLACEHOLDER", API endpoints, or database tables. The focus must be entirely on the user experience and business operations.
