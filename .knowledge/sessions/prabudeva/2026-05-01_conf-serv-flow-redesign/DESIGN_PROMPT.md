# Conference Services Portal — Design Prompt

> **Purpose:** Feed this into the cloud design tool (Kasun's design environment) to generate UI mockups for the redesigned Conf Serv portal. Based on Barath's May 1, 2026 walkthrough.
>
> **How to use:** Copy everything below the line into the design tool as a single prompt. Adjust the "Design constraints" section if the tool needs a different format.

---

## Prompt starts here

Design a **Conference Services (BEO) Portal** for Highgate Hotels. The portal has two sides: a **customer-facing portal** and an **internal (CS team) portal**. Both share the same data but show different views and permissions. The design should feel **modern, clean, and professional** — similar in quality to the BlueOcean Sales Portal and Accounts Payable portal already in production.

**Tech context:** React 19, MUI 7 components, Tailwind CSS, dark/light theme toggle. The design will be implemented as a single-page app with React Router.

---

### PART 1 — Internal Portal (Conference Service team)

The CS (Conference Service) person logs in via SSO. They land on a **dashboard** that organizes their work into **three main views/tabs**:

#### Tab 1: "Pending" (Signed Contracts — live feed from Delphi)

- This is a **live queue pulled from Delphi** — the CS person does NOT create entries manually. When a contract is signed in Delphi, it automatically appears here.
- Each card/row shows: **customer name, event name, event dates, property/hotel, contract date, number of events**.
- The CS person can **select a contract** and click **"Initiate"** to begin the BEO process — this sends a portal link email to the customer.
- Contracts sit here until the CS person is ready (they control timing — not automatic). Example: 5 contracts signed today for future dates — the CS person may not send anything out for weeks. They have their own internal timing.
- **Filter/sort** by: date signed, event date (soonest first), hotel, customer name.

#### Tab 2: "Initiated" (Waiting for Customer)

- Shows contracts where the **portal link has been sent** but the customer hasn't started or completed their input.
- Each card/row shows: **customer name, event name, dates, portal link sent date, days waiting, reminder count**.
- Actions: **Send Reminder**, **View Portal Link**, **Resend Link**.
- Visual indicator if the customer hasn't opened the link at all vs. started but not submitted.

#### Tab 3: "In Progress" (Customer Engaged)

- Shows projects where the **customer has started entering/uploading requirements** and back-and-forth is happening.
- Each card/row shows: **customer name, event dates, submission status (draft / submitted / changes requested / approved), last activity date, assigned CS person**.
- Clicking a row opens the **BEO Workspace** (see below).
- **Important:** This view mirrors much of what the customer sees — same content structure (event details, submission fields, documents), but with CS-specific tools layered on top (approve, change, log, push).

#### Cross-coverage view

- Default view shows **"My Projects"** (assigned to the logged-in CS person).
- A toggle or secondary tab shows **"All Projects"** so CS persons can help each other.
- Each project clearly shows **who is assigned**.

#### Top-level stats bar

- Total pending / initiated / in-progress counts.
- Urgent items (event date < 14 days, no submission yet).
- Recently completed (pushed to Delphi in last 7 days).

---

### PART 2 — BEO Workspace (where CS reviews + finalizes)

When the CS person clicks into a project from Tab 3, they see a **split-panel workspace**:

#### Left panel — Structured BEO fields

- Organized by **category sections**: Event Info, Room Setup, Catering/Menu, Beverages, AV/Equipment, Notes/Special Requests.
- Each field shows:
  - **Label** (e.g., "Table Setup")
  - **Customer's submitted value** (what they asked for)
  - **Current value** (what the CS person has set — may differ from customer's request)
  - **Delphi-sourced dropdown** or text input for the CS person to edit
  - **Status indicator**: Accepted / Modified / Pending Review
- If the CS person **changes** a customer's value, a small inline note appears: "Customer requested: [X]. Changed to: [Y]."
- **Approve All** and **per-field approve/reject** buttons.

#### Right panel — Source documents & communications

A tabbed panel on the right showing:

- **Source Document tab**: The customer's uploaded file (PDF/Word/image) rendered inline, or the original email body. If AI-extracted, show confidence badges on extracted values.
- **Email Thread tab**: Full email history between customer and CS person — every email, reply, attachment, shown as a conversation thread (like Outlook). New emails can be composed from here. **Includes inbound customer-initiated emails** — the customer may email the CS person directly (not through the portal), and those emails must also be captured and attached to the correct project automatically (via CC to system mailbox or Graph ingestion).
- **Activity Log tab**: Chronological log of every action — who changed what field, when, old value → new value. Filterable by field, by person, by date.
- **Versions tab**: Revision history — each version snapshot showing what changed between versions (diff view).
- **Comparison View tab**: A full-BEO summary table with three columns — **"Customer Asked"** (original submission), **"CS Changed To"** (what the CS person modified), **"Final"** (what was pushed to Delphi / signed). This gives a single-screen answer to: what was requested, what was changed, and what was finalized. Every field in the BEO is a row.

#### Agenda sidebar (left edge or collapsible)

- Shows all **events/sessions across all days** of the program (the "agenda").
- Each event shows: **time, name, room, type** (e.g., "Breakfast", "General Session", "Break", "Dinner").
- Events that **need a BEO** are highlighted differently from **informational-only** events (breaks, transitions).
- The CS person can see which events are grouped into which BEO.
- **Future feature (flag in design):** Drag-and-drop to group/merge multiple events into one BEO, or split them into separate BEOs.

---

### PART 3 — Customer-Facing Portal

The customer receives a **portal link via email** (no login required — token-based access).

#### Landing / welcome screen

- Hotel branding (logo, colors, hotel name).
- Welcome message: "You've been invited to submit your event requirements for [Event Name] at [Hotel Name]."
- Two clear options: **"Upload your requirements"** (file upload — PDF, Word, Excel) or **"Enter requirements manually"** (step-by-step form).

#### Option A: File upload flow

1. Drag-and-drop or browse to upload file.
2. System processes the file (loading state with progress indicator).
3. AI extracts structured data and presents it in the **review form** (same field layout as the CS workspace left panel, but customer-facing).
4. Customer reviews, corrects, and submits.

#### Option B: Manual entry (stepper form)

Multi-step wizard, one section per step:

1. **Event Information** — event name, dates, times, expected attendance, event type.
2. **Room Setup** — room layout (dropdown: classroom, theater, U-shape, etc.), table count, chair count, podium, stage.
3. **Catering & Menu** — meal type (breakfast, lunch, dinner, breaks), menu selections (dropdowns from Delphi options for this hotel), dietary notes, service style.
4. **Beverages** — bar type, drink selections, service times.
5. **AV & Equipment** — projector, screens, microphones, speakers, Wi-Fi, recording (all from Delphi options).
6. **Notes & Special Requests** — free-text for anything not covered.
7. **Review & Submit** — summary of all entries, BEO preview (formatted document view), edit buttons to go back to any section, **Submit** button.

**All dropdowns are populated from Delphi options for the specific hotel** — the customer can only choose what the hotel actually offers.

#### Multi-event handling

- If the program has **multiple events across multiple days**, the agenda is shown on the left.
- Customer fills out requirements **per event** (or per event group if the hotel uses grouped BEOs).
- A progress indicator shows which events are complete vs. pending.

#### Post-submission

- Confirmation screen: "Your requirements have been submitted. The conference services team will review and follow up."
- If CS requests changes, the customer gets an email and can return to the portal to see **what was changed and why**, and re-submit.

#### Final BEO signing

- Once CS finalizes, the customer sees the **final BEO document** (formatted, print-ready).
- The BEO preview should eventually match or approximate **the hotel's own existing BEO format** (the physical/printed document that goes to departments). This is a question for the property — flag as a design input. For now, use a clean professional layout.
- **Electronic signature** area — customer signs to confirm.
- After signing, portal becomes **read-only** for this BEO.

---

### PART 4 — Data rules & behavior

These rules should be reflected in the UI states and interactions:

1. **Delphi is the source of truth.** After the BEO is pushed to Delphi and a cutoff date passes, the portal shows a banner: "This BEO has been finalized in Delphi. Changes can only be made in Delphi directly."
2. **BEO lifecycle continues in Delphi.** After push, the hotel uses Delphi to issue the BEO to internal departments (F&B, housekeeping, AV, etc.). The portal's active role ends at push — but it remains the record of the intake/approval process.
3. **Staleness indicator.** If data in Delphi is newer than what the portal shows, display a yellow/amber badge: "Delphi has been updated since this portal version." The portal does NOT auto-sync every Delphi change — it just flags that the portal copy is no longer the final.
4. **Future: Portal vs. Delphi diff view.** At a later stage, pull the final BEO from Delphi back into the portal and show it **side by side** with the portal version — with **change highlights** so users can see exactly what the hotel modified after the push. (Design a placeholder for this.)
5. **Every email is captured.** Whether sent from the portal, from the CS person's own Outlook (CC'ing the system), or initiated by the customer directly — all emails appear in the Email Thread tab. Inbound emails are matched to projects automatically.
6. **Audit trail is always visible.** The Activity Log tab shows every field change with actor, timestamp, old/new values.
7. **Assignment is explicit.** Every project has an assigned CS person. Others can view but the assignee is the primary.

---

### PART 5 — Visual & UX guidelines

- **Split-panel layout** is the core pattern — source/context on the right, structured data on the left. This is the same pattern used in Sales and AP portals.
- **Color coding for status:** Pending = gray/neutral, Initiated = blue, In Progress = amber, Approved = green, Changes Requested = orange, Pushed to Delphi = teal.
- **Hotel branding:** Customer-facing portal uses the hotel's logo, primary color, and name. Internal portal uses BlueOcean/Highgate corporate branding.
- **Responsive but desktop-first.** CS team uses desktop; customer portal should work on tablet too.
- **Dark/light mode** toggle available.
- **Typography:** DM Sans for body, Space Mono for data/numbers.

---

### PART 6 — Screens to design (priority order)

1. **Internal Dashboard** — the 3-tab view (Pending / Initiated / In Progress) with stats bar
2. **BEO Workspace** — split-panel with structured fields (left) + source docs/emails/activity/comparison (right) + agenda sidebar
3. **Comparison View** — 3-column table: Customer Asked / CS Changed To / Final — full BEO at a glance
4. **Customer Portal — Landing** — welcome + upload vs. manual entry choice
5. **Customer Portal — Stepper Form** — multi-step wizard with Delphi-sourced dropdowns
6. **Customer Portal — Review & Submit** — BEO preview + submit
7. **Customer Portal — Final BEO + E-Sign** — formatted document (hotel format) + signature
8. **Email Compose/Thread** — within the BEO workspace right panel (includes inbound customer emails)
9. **Activity Log** — detailed audit trail view
10. **Initiate Flow** — from Pending tab, compose intro email + generate portal link
11. **Portal vs. Delphi Diff** (future placeholder) — side-by-side portal version vs. Delphi final with change highlights

---

### Open questions (show placeholder / variant options in design)

- Should there be a **4th tab** for "Completed / Pushed to Delphi" BEOs, or a filter within "In Progress"?
- Should the agenda sidebar be **always visible** or **collapsible**?
- Should the customer see a **formatted BEO document** preview before submitting, or just a **field summary**?
- How should **multi-event programs** be navigated — tabs per day? Accordion per event? Timeline view?
- What does the **hotel's existing printed BEO** look like? The portal BEO preview should eventually match that format. (Question for the property.)
- How are **inbound customer emails** (sent outside the portal) matched to the correct project? By sender email? By subject line / booking reference? By CS person manually linking?

---

### Prabudeva's additions (not from Barath — flagged for transparency)

These are ideas I've added based on engineering context and UX best practices. Barath did not explicitly request these in the May 1 recording:

- **Top-level stats bar** (urgent items, recently completed counts)
- **Reminder count / "Send Reminder" action** on the Initiated tab
- **Progress indicator** for multi-event customer completion
- **Confidence badges** on AI-extracted values
- **Color coding scheme** (gray/blue/amber/green/orange/teal for statuses)
- **Typography spec** (DM Sans / Space Mono — from existing Tailwind config)
