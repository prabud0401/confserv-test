# Conf Serv — Hotel Bardo working session (2026-05-26)

> **Audience:** Larissa + Hotel Bardo team, Barath, Blue Ocean delivery  
> **Tone:** Plain language — show the portal, ask how *you* want the workflow to work  
> **Slides:** [`agenda-presentation.md`](agenda-presentation.md)

| Field | Value |
|--------|--------|
| **Date** | Tuesday 26 May 2026 |
| **Property** | Hotel Bardo only (pilot) |
| **Portal** | https://highgate-conference-services.blueoceansp.ai/ |
| **Last client call** | [18 May — intro & vision](../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md) |
| **Internal prep** | [Mon 25 May internal](../2026-05-25_conf-serv-internal-daily/MEETING.md) · [Tue 26 quick internal](../2026-05-26_conf-serv-internal-daily/MEETING.md) |
| **Miro flow prompt** | [`MIRO-FLOW-PROMPT.md`](MIRO-FLOW-PROMPT.md) |

---

## 1. Why we’re here today

Since **18 May** we built toward the flow you asked for:

1. **Definite booking** comes from Delphi into ConfServ  
2. Conference services **initiates** the customer with a secure link  
3. Customer **uploads** their agenda / BEO materials  
4. **AI reads the document** and maps items to your Delphi catalog sections  
5. **You review and approve** each line before anything is saved to the booking  
6. Accepted items show up in the **event workspace** — with a **source trail** back to the upload  

**Today:** walk through that path on **Hotel Bardo**, hear what feels right, and capture what still confuses CS or the customer.

---

## 2. What’s live to show (demo script)

_Use Hotel Bardo booking only — not other properties._

| Step | What Larissa sees | Talking point |
|------|-------------------|---------------|
| **A. CS login** | Bookings list — **Definite** tab first | “Only bookings you should act on” |
| **B. Open booking** | Event workspace — events, line items by section | Same screen CS uses day-to-day |
| **C. Initiate customer** | Email with secure portal link (+ optional code) | You forward to planner; they don’t need a staff login |
| **D. Customer portal** | Welcome → upload PDF/DOCX/XLSX | Drag-drop or browse; up to 10 MB |
| **E. Extract** | Progress steps while AI reads the file | Takes ~1–2 min on a typical agenda |
| **F. Event mapping** *(if needed)* | Document events ↔ Delphi events | Fix mismatches before line-item review |
| **G. Three-panel review** | Source document \| Delphi sections \| Extracted items | Approve line-by-line or by section; drag to reassign |
| **H. Apply** | Approved items land on the correct event | Items tagged as AI/review — full history kept |
| **I. Source trail** | Workspace **Source** tab — snippet from original upload | Answers “where did this line come from?” |
| **J. BEO preview** | On-screen BEO layout *(draft view only)* | Draft for review — **not** final Delphi push or export yet *(Barath Mon scope guard)* |

**Also mention (if time):**

- **Property catalog admin** — sections, items, merge duplicates (supports your catalog cleanup)  
- **Delphi sync** — pull latest booking/event data from Delphi  

---

## 3. What we improved since Monday’s internal demo

| Improvement | Why it matters for Bardo |
|-------------|-------------------------|
| Cleaner **source panel** — text + PDF on one header row | Easier to compare upload vs extracted lines |
| **PDF shows the actual uploaded file** | No blank preview |
| **Event mapper** — reassign document events to Delphi events | Handles agendas that don’t match 1:1 |
| **Approve all / approve by section** | Faster when 50+ lines extract correctly |
| **Re-upload hint** if browser loses the file | Less silent failure for customers |
| **English-only extraction** — translate labels, don’t invent numbers | Matches Highgate standard |
| Table settings for **Inbox** and **Clients** | CS can configure columns (deploy + DB seed in progress) |

_Note: latest build may still be rolling out on prod during this session — confirm with Prabudeva before live demo._

---

## 4. Questions for Larissa *(from 18 May + Mon 25 internal)*

> **Mon internal prep:** Barath asked us to bring **flow questions** to Larissa tomorrow — how the hotel wants upload, **back-and-forth revisions**, **section approval**, and the **customer journey** to work. See [`../2026-05-25_conf-serv-internal-daily/MEETING.md`](../2026-05-25_conf-serv-internal-daily/MEETING.md) §8.

### A. Customer upload & kickoff

1. Who on the **customer side** should receive the portal link first — planner, admin assistant, or end client?  
2. Is **one upload per booking** enough, or do you expect **multiple files** (agenda + floor plan + menus)?  
3. When the customer uploads a **revised** document, should we **replace** the prior extract, **merge / show changes**, or keep **version history**? *(Barath Mon: there will be back-and-forth — we need to track divisions and show what changed.)*  
4. What **email wording** do you want CS to use when initiating? (We have a template — need your tone.)  
5. Can **conference services upload on behalf of** the customer when they email you a PDF/Word file — same flow as the client portal? *(Barath Mon — admin upload path.)*

### B. Review & approval

6. **Two-step approval:** Should the **customer** approve extracted lines on the portal first, and then **CS (you)** reviews in the workspace — or does only CS approve? *(Barath Mon: nothing goes to Delphi without the conference services manager approving.)*  
7. Do you approve **whole BEO sections at once** (Setup, F&B, AV, …) rather than clicking **every line item**? *(Barath Mon — not item-by-item.)*  
8. Should **every line item** require hotel approval before it appears on the BEO, or can some sections **auto-accept** when catalog match is high confidence?  
9. When AI flags **“not in catalog”** (e.g. school-bus vs trolley), who decides — CS, Larissa, or the customer?  
10. Extracted items must map to your **Delphi catalog menu** — we **cannot invent** new item types. OK to flag “not in catalog” for you to fix in the catalog? *(Barath Mon + Sasindu.)*  
11. Do you need **message history** with the customer on each rejected/changed line (email thread in portal)? *(Barath Mon: back-and-forth tracking.)*

### C. Events & BEO structure

12. For multi-day programs, how should **document events** map to **Delphi events**? (e.g. “Gelato Social” vs “Gelato Cart at Forsyth Park”)  
13. When you build a BEO in **Delphi today**, **what order** do you work through sections — **Setup first**, F&B, AV, …? What’s the sequence? *(Barath Mon — ask Larissa + Ash.)*  
14. Which **BEO sections** must always appear even if empty (Setup, Food, Beverage, AV, …)?  
15. Any **Hotel Bardo–specific grouping rules** we should teach the system?  
16. Should the customer portal show clear **numbered steps** (e.g. “Step 2 of 6 — Review Setup”) so planners know where they are in the journey? *(Barath Mon — step 1 of 8 style.)*

### D. Customer vs CS experience

17. Is the **three-panel review** (source \| sections \| lines) right for the **customer**, or should customers see a **simpler** path while CS uses the full workspace? *(Sasindu Mon — “iPhone” simplicity for public users vs CS-trained staff.)*  
18. What confuses **customers** today in the email back-and-forth — and what would make the portal feel obvious on first use?

### E. Delphi catalog cleanup *(parallel track)*

19. Did you receive the **Excel export** of setup/menu options? Can you mark **keep / merge / inactivate**?  
20. Top **10 duplicate or confusing labels** you want fixed first?  
21. Who else from Bardo should join **weekly working sessions** (Ash, Ileana, others)? *(Barath Mon — Ash for Delphi entry sequence.)*

### F. Pilot scope & success

22. Which **1–2 definite Bardo bookings** should we use for the first **live customer initiate**?  
23. What would make you say **“this saved me time”** in 30 days?  

---

## 5. Decisions we want by end of call

| # | Decision | Options |
|---|----------|---------|
| 1 | **First live initiate** booking | Name / arrival date |
| 2 | **Revision policy** | Replace vs merge vs version history; how to **show changes** |
| 3 | **Who approves** | Customer first + CS sign-off vs CS-only |
| 4 | **Approval unit** | Whole **section** vs line-by-line vs auto-accept threshold |
| 5 | **Delphi section order** | Setup → F&B → AV … (match how Larissa works today) |
| 6 | **Customer journey** | Numbered steps; simple customer UI vs full three-panel |
| 7 | **Weekly cadence** | Day/time for next 4 sessions |
| 8 | **Catalog cleanup owner** | Larissa vs shared roster (incl. Ash) |

---

## 6. Explicitly *not* today (Barath scope guard)

- Final **push to Delphi** / live BEO in Opera  
- **E-sign** and contract flow  
- **Billing / NISC** automation  
- Full **Excel→PDF** conversion tricks  
- Portfolio-wide rollout beyond Bardo  

We’re validating **upload → review → workspace** first.

---

## 7. Action items (proposed)

| Owner | Action | When |
|-------|--------|------|
| **Larissa** | Mark catalog Excel (keep/merge/inactivate) | This week |
| **Larissa** | Name pilot booking + customer contact for first initiate | Today |
| **Barath** | Confirm initiate email copy in Settings | This week |
| **Prabudeva** | Capture Bardo event-naming rules from today’s answers | After call |
| **Team** | Schedule next weekly Bardo session | Before end of call |

---

## 8. Notes (during call)

_Free-form. After call: import VTT → `MEETING.md`._

---

*Prepared 2026-05-26 from [18 May client call](../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md), [25 May internal](../2026-05-25_conf-serv-internal-daily/MEETING.md), and unified extraction cleanup ship.*
