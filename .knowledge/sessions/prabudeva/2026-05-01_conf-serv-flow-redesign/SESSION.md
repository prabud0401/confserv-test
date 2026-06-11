# Session: Conf Serv — Full Flow Redesign (Barath walkthrough)

| Field | Value |
|--------|--------|
| **Session folder** | `sessions/prabudeva/2026-05-01_conf-serv-flow-redesign/` |
| **Primary doc** | `SESSION.md` (this file) |
| **Owner** | Prabudeva Udayasooriya |
| **Meeting date** | 2026-05-01 |
| **Participants** | Barath R. Bangalore, Prabudeva Udayasooriyan |
| **Source** | `meetings/2026-05-01_conf-serv-internal-daily/conf-serv-internal-daily.vtt` (canonical copy in repo) |

---

## Context

Kasun told Prabudeva to **hold on backend work** because he is running the production line. Barath used this call to walk through the **entire end-to-end conference services flow** and asked Prabudeva to document it, lay it out, and feed it into the design process (cloud design that Kasun already started).

**Key message from Barath:** "Let's lay this out first because we have to reorganize the whole design process." — Do NOT jump into implementation yet; get the flow documented and aligned with the team (Kasun, Sasindu, Hassan) first.

---

## Tasks from Barath (extracted from meeting)

### TASK 1 — Summarize the recording into a flow document

**What Barath said:** "Can you take this recording and then do a flow for me and then we'll sit down with Kasun and Sasindu and Hassan."

**Deliverable:** A clear, written flow document covering the full BEO lifecycle (see high-level flow below). This is what gets shared with the team before any design or implementation.

**Status:** This document serves as that summary.

---

### TASK 2 — Feed the flow into the cloud design (Kasun's design)

**What Barath said:** "Let's put it into the — Kasun already started the design element on the cloud design. Once you get this full prompt, let's add all these things into there and then ask [it] to see how the design is going to look."

**Deliverable:** Take the flow (below) and add it as requirements/prompt into the cloud design tool that Kasun has started. Generate updated design mockups.

**Action:** Don't wait for Kasun — get the prompt ready now.

---

### TASK 3 — Prepare questions for the hotel property

**What Barath said:** "These are some of the questions we have to ask the property."

**Deliverable:** List of questions to ask the hotel team (see Questions section below).

---

## High-Level Flow (as described by Barath)

### Phase 1 — Contract signed → Portal triggered

1. A new contract is signed in Delphi for an event.
2. All signed contracts appear in the **internal portal** (admin view) for the conference service (CS) person.
3. The CS person decides **when** to initiate — contracts sit in a "pending" state until the CS person is ready (they have their own internal timing, not immediate).
4. CS person initiates communication: sends an email (from their own email or from the portal, CC'ing CS) to the customer with a **portal link**.
5. The portal link gives the customer the option to **upload a file** (agenda, requirements doc) or **manually enter** their meeting requirements.

### Phase 2 — Customer input / data capture

6. Customer inputs or uploads their meeting requirements.
7. Requirements are **constrained to what exists in Delphi**: categories and options are pulled per hotel from the Delphi API.
8. UI shows **dropdowns** (Delphi-sourced options) for most fields; **text fields** where appropriate.
9. If customer uploads a file (various formats), the system **extracts** the data (AI extraction).
10. The extracted or entered data is mapped to the Delphi field structure.

### Phase 3 — CS review and approval

11. The CS team reviews what the customer submitted.
12. The portal shows a **split view** — similar to Sales/AP: **source document on the right**, **extracted/entered fields on the left**.
13. CS person can **accept** or **make changes** to what the customer asked for.
14. If the CS person changes something (e.g., customer asked for "apples" but hotel doesn't have "apples" so CS puts "oranges"), the system **logs the change** with the reason.
15. **Activity log required:** Who did it, when, which field, what was the original value, what it was changed to.

### Phase 4 — BEO finalization

16. Back-and-forth happens between customer and CS as needed.
17. Every email, attachment, and upload from the customer is stored and visible in the portal.
18. The final BEO is finalized and **signed electronically** by the customer in the portal.
19. The approved/signed BEO is **pushed to Delphi**.

### Phase 5 — Delphi sync and source-of-truth

20. **Delphi is always the final source of truth.**
21. After the BEO is pushed, changes may still happen directly in Delphi by the hotel team.
22. After a certain date/cutoff, changes can **only** be made in Delphi (portal becomes read-only for that BEO).
23. The portal must **indicate** when its copy is not the final version (i.e., Delphi has been updated directly).
24. No need to keep the portal's BEO in sync with every Delphi change — just **flag** that Delphi has a newer version.
25. **Future phase:** Pull the final BEO from Delphi back into the portal so both are visible side by side with change highlights.

---

## Admin / Internal Portal Layout (Barath's 3-bucket model)

The internal portal should show BEO projects in **three buckets/tabs**:

| Bucket/Tab | State | Description |
|------------|-------|-------------|
| **1 — Pending** | Contract signed | Contracts signed in Delphi, not yet initiated by CS person. Waiting for CS to start the process. |
| **2 — Initiated** | Communication sent | CS person has sent the portal link to the customer. Waiting for customer response. |
| **3 — Engaged** | Customer active | Customer has started entering/uploading requirements. Back-and-forth in progress. |

### Assignment logic

- Each CS person sees **their own** assigned projects by default.
- They can switch to a different tab/view to see **other CS persons' projects** (for cross-coverage/help).
- The system must track **who is assigned to which customer/conference** (similar to sales assignment model).

---

## Event / BEO relationship (clarifications needed from hotel)

**Key insight from Barath:** Agenda and BEO are **not** a one-to-one match.

- Multi-day events have multiple event times per day.
- Some events are **informational only** (on the agenda but no BEO needed — e.g., a simple break or setup instruction).
- Some BEOs may cover **multiple events** (many-to-one).
- The agenda should be visible (left side) showing all events in a day, but only some get a BEO.

**Prabudeva's suggestion (acknowledged by Barath):** Give CS person the ability to **drag-and-drop / merge** events into BEO groupings — e.g., 3 events can be combined into 1 BEO, or each event gets its own BEO, at the CS person's discretion.

---

## Portal UX — Key requirements

1. **Split-panel view:** Source document / email on the right, extracted fields on the left (like Sales / AP portals).
2. **Everything transparent:** All emails, attachments, uploads, changes — all visible in the portal.
3. **Seamless review:** If any questions come up, the CS person can see the original source alongside the structured data.
4. **Change tracking:** Show what was asked, what was changed, what was finalized — in the portal.
5. **Email recording:** Every email of the customer is recorded and visible.

---

## Questions to ask the hotel property (TASK 3)

1. **BEO granularity:** Is it one event → one BEO? Many events → one BEO? Or does it vary by event type?
2. **Which event types need a BEO?** (Not every agenda item requires one — informational/setup events may not.)
3. **How are events presented today?** What does the hotel's current BEO workflow look like?
4. **Cutoff timing:** After what point does the hotel switch to Delphi-only for changes?
5. **Assignment model:** How are CS persons assigned to customers/events today? Is it per-property, per-customer, or ad hoc?

---

## What already exists in the codebase (context for implementation later)

| Concept | Current state |
|---------|---------------|
| BEO Order model (`ConfServBEOOrder`) | Exists — order number, Delphi IDs, assignment, counters, blob path |
| Event model (`ConfServEvent`) | Exists — status workflow with Delphi states, property link |
| Submission model (`ConfServSubmission`) | Exists — JSON fields for setup, catering, beverages, AV |
| Revision / field approval | Exists — `ConfServRevision`, `ConfServFieldApproval` |
| Portal link / token | Exists — `ConfServPortalLink` with expiry |
| Email log / inbound email | Exists — `ConfServEmailLog`, `ConfServInboundEmail` with Graph dedup |
| Audit log | Exists — `ConfServAuditLog` |
| Delphi catalog (property options) | Exists — `ConfServDelphiPropertyOption` + per-section options |
| AI extraction service | Exists — from-text, from-file endpoints |
| Admin 3-bucket/tab layout | **Needs design** — current admin is flat, not bucket-based |
| Split-panel (source doc + fields) | **Partially exists** — BEO workspace has a split pane concept |
| Drag-and-drop event → BEO grouping | **Not yet built** — `@dnd-kit` is in frontend dependencies |
| Electronic BEO signing | **Not yet built** |
| Delphi sync-back / staleness flag | **Not yet built** |

---

## My understanding / what I think Barath is saying (Prabudeva's notes)

Barath wants me to **stop coding for now** and focus on:

1. **This document** — capture the full flow clearly (done here).
2. **Cloud design prompt** — take this flow and feed it into the cloud design tool (Kasun's) to generate mockups of the redesigned portal.
3. **Team alignment** — sit down with Kasun, Sasindu, and Hassan to walk through this flow before anyone builds anything.
4. **Hotel questions** — prepare a list of questions for the property so we know the exact BEO/event rules before designing the UI.

The overall theme is: **lay out the full flow first, get design buy-in, then implement** — not the other way around.

---

## Review — am I missing anything?

After re-reading the full transcript, here are points that could use additional clarification or that I should raise with Barath:

### Already covered above
- [x] Customer input via upload or manual entry
- [x] Delphi-constrained fields (dropdowns from API)
- [x] CS review with change tracking
- [x] Activity/audit log (who, when, what field, old → new value)
- [x] Split-panel UX (source doc right, fields left)
- [x] 3-bucket admin view (pending, initiated, engaged)
- [x] Assignment logic (my projects vs. others)
- [x] Agenda vs. BEO (not 1:1)
- [x] Drag-and-drop event grouping into BEOs
- [x] Electronic signing of final BEO
- [x] Delphi as source of truth + staleness indicator
- [x] Every email/attachment recorded in portal
- [x] Portal link sent by CS or from portal

### Points I might want to raise / clarify with Barath

1. **"Completed" / "Closed" bucket** — Barath mentioned three buckets (pending, initiated, engaged). Should there be a **fourth** for completed/pushed-to-Delphi BEOs? Or does that fall under a filter within "Engaged"?

2. **Notification / reminder flow** — When the customer hasn't responded after the portal link is sent, is there an automated reminder flow? (We have `ConfServPortalLink` reminder fields already.)

3. **Multi-property view** — Barath said "similar to sales in every hotel." Does the CS person work across multiple hotels, or always within one property? This affects the internal portal filtering.

4. **Customer-facing BEO preview** — Before the customer signs, do they see a formatted BEO document preview (PDF-like) or just the structured fields? We have `html2pdf.js` in the frontend.

5. **Approval workflow depth** — Barath mentioned CS person reviews and accepts/changes. Is there a **manager approval** step above the CS person, or is the CS person the final authority before pushing to Delphi?

6. **Email flow direction** — The email can come from the CS person's own email OR from the portal. If it's from their own email, how does the portal capture it? (We have `ConfServInboundEmail` with Graph message ID — this may already handle it.)

7. **Concurrent editing** — If multiple CS persons can view/help with each other's projects, can they also edit? Or is it view-only for non-assigned persons?

8. **Version numbering** — How should BEO versions be numbered/tracked through the back-and-forth? (We have `ConfServRevision` but the UX for presenting versions needs design.)

---

## Immediate next steps (for Prabudeva)

- [ ] Share this document with Barath for review/corrections.
- [x] Prepare the cloud design prompt from this flow (TASK 2) — see `DESIGN_PROMPT.md`.
- [ ] Compile the hotel property questions into a shareable format (TASK 3).
- [ ] Schedule a sit-down with Kasun, Sasindu, and Hassan to walk through the flow.
- [ ] Hold on backend implementation until the flow and design are approved.
