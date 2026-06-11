**Prompt for NotebookLM:**

You are an expert executive presentation designer. Using the attached sources regarding the "ConfServ Journey Map", generate a complete, slide-by-slide presentation deck. 

**Audience:** High-level stakeholders (Adi, Barath) and the internal team. 
**Tone:** Executive, plain language, business-focused. Avoid deep engineering jargon.
**Goal:** Deliver the entire ConfServ journey message in under 1 minute.

Please generate the slide deck with the following structure. For each slide, provide the **Slide Title**, **Visual Content / Bullet Points**, and **Talking Points (Speaker Notes)**. Do not mention UI screenshots or development placeholders. Focus purely on the business journey and the presentation narrative.

### Slide Deck Instructions:

**Slide 1: Title Slide**
- Title: ConfServ Portal – Dual-Layer Service Blueprint
- Subtitle: Streamlining the Event Booking Journey for Hotel Bardo

**Slide 2: The Objective**
- Focus on the problem: Moving away from manual, disjointed emails and data entry.
- Focus on the solution: A unified journey where CS Staff and Customers work in a connected, seamless flow.

**Slide 3: The Dual-Layer Architecture (The Core Concept)**
- Explain the two parallel journeys:
  1. **Top Layer:** CS Staff Journey (Sync -> Initiate -> Review)
  2. **Bottom Layer:** Customer Journey (Receive Email -> Authenticate -> Fill/Upload -> Submit)
- Emphasize that these two layers interact automatically.

**Slide 4: CS Staff Journey (Top Layer)**
- **Sync:** Delphi bookings automatically sync daily.
- **Initiate:** Staff review pending bookings and send a templated portal invite in one click.
- **Review:** Once the customer submits, staff review a clean summary of changes and click "Approve" to automatically write the data back to Delphi.

**Slide 5: Customer Journey (Bottom Layer)**
- **Receive & Authenticate:** Customer clicks the email link and enters securely via OTP.
- **Review Schedule:** They see their contracted events and critical cutoff dates (warnings and hard stops).
- **Fill & Upload:** They edit catalog items or simply upload their agenda document (which our AI automatically extracts and maps).
- **Submit:** They submit their final details, locking the portal and notifying staff.

**Slide 6: The Interaction Engine (Handoffs)**
- Detail how the two layers connect seamlessly:
  - *Trigger 1:* Staff Initiates -> Triggers Customer Email.
  - *Trigger 2:* Customer Submits -> Triggers Staff Review Notification.
  - *Trigger 3:* Staff Approves -> Triggers Delphi Writeback & Final Customer Confirmation.

**Slide 7: Current Status & Next Steps**
- Summarize our progress: The core data integrations, AI extraction engine, and portal foundation are built.
- The Ask: We are seeking sign-off on this dual-layer customer journey so we can polish the final UI flows.

**Output Format:**
Please write out the exact presentation content now. Use clear headings for each slide, concise bullet points for the slide body, and a separate section for "Speaker Notes" on each slide.
