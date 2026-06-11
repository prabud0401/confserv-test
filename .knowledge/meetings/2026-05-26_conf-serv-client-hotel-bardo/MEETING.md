# Conf Serv — client call, Hotel Bardo (2026-05-26)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-26 (Tuesday) |
| **Property / pilot** | **Hotel Bardo** (Savannah) |
| **Original filename** | `Conf Serv Automation - Hotel Bardo (1).vtt` (from Downloads) |
| **Stored transcript** | [`transcript.vtt`](transcript.vtt) |
| **Client segment duration** | ~44 min (WebVTT through ~00:44:48) |
| **Full recording** | ~53 min (includes post-call internal debrief ~00:44:53–00:53:37) |
| **Format** | WebVTT (Teams-style cues with speaker tags) |
| **Prep used** | [`agenda.md`](agenda.md) · [Miro board](https://miro.com/app/board/uXjVHOd-buI=/) · [`MIRO-LAYOUT-DRAFT.md`](MIRO-LAYOUT-DRAFT.md) |
| **Email thread** | [`EMAIL-THREAD.md`](EMAIL-THREAD.md) — portal preview send, reschedule, Barath minutes, Ileana access |
| **Next session** | **Tue 2026-06-03 · 11:30 AM** — [`../2026-06-03_conf-serv-client-hotel-bardo/`](../2026-06-03_conf-serv-client-hotel-bardo/) |

## Participants

**Client / hotel (Hotel Bardo)**

- **Larissa Szynski** — meeting planner / primary stakeholder  
- **Arisha** — Hotel Bardo (shared Delphi screen for item-selection walkthrough)

**Blue Ocean / delivery**

- Barath R. Bangalore (facilitator)  
- Prabudeva Udayasooriyan (demo / tech)  
- Kasun Wimaladarma (on call; mostly listen-only)

---

## Summary — client portion

Second **Hotel Bardo** working session (follow-up to 2026-05-18). Barath framed goals: (1) understand **customer back-and-forth workflow**, (2) align portal UX with how CS builds BEOs in **Delphi**, (3) bite-sized catalog cleanup before widening scope.

**Miro journey map** (10-step CS flow) and **live portal demo** (bookings list → event workspace → catalog spreadsheet review) were used on the call. Larissa walked through **Delphi** item search (Arisha screen share) — clarifying that CS does **not** build BEOs by BEO-section tabs; they search menus/items directly.

### Scope guard (reconfirmed)

- **Delphi space blocking / prospect→definite event creation** stays unchanged — out of scope for this phase.  
- **Phase 1 target:** get customer-supplied detail **onto the BEO** via portal + AI extraction; hotel still manages **distributed batch**, Opera push, and final Delphi build in later phases.  
- Larissa: deposit schedule, room cut-off, expected attendees, etc. **pull from Delphi** where possible.

---

## Key decisions & Larissa direction

| # | Topic | Decision / direction |
|---|--------|-------------------|
| 1 | **Customer journey UX** | **Guided steps** preferred: setup → menu/food → AV (Barath’s step map). Larissa agreed; customers can **save halfway** and resume later. |
| 2 | **Menu / catalog (customer-facing)** | Show **curated active menu** (pick from property menu), **not** raw Delphi search with inactive rows. Custom requests go in **notes**; CS negotiates (e.g. “Chinese buffet” → “Vietnamese”). |
| 3 | **Section order in workspace** | **Food → Beverage → Setup → AV → Additional Notes/Other** — billing, event notes, function room rental **below** (Barath minutes) |
| 4 | **Internal vs customer-visible items** | Dual flags per catalog item: **Show External** (customer) + **Show Internal** (staff-only). Rows like venue notes = internal, not selectable by customer. |
| 5 | **Delphi build path (CS reality)** | CS adds items via **Delphi item/menu search**, not by mirroring BEO-section tab order. Portal section layout is for **customer clarity**, not a 1:1 copy of Delphi CS workflow. |
| 6 | **Catalog cleanup** | ~**1,800 Setup** items. Larissa marks column **F** Keep / Remove in Excel. **Setup first**, then Food, Beverage, AV. Inactive in Delphi — **not deleted**. |
| 7 | **Excel vs in-app toggles** | Larissa prefers marking rows in **Excel** (yes/no) over in-portal enable/disable for now — Barath: trust Excel for her workflow. |
| 8 | **Kickoff / turnover email** | Larissa shares **standard turnover template** (CS manager, deadlines, event link) — replicate in portal. |
| 9 | **Recurring sessions** | **Next: Tue 2026-06-03 · 11:30 AM** (moved from Mon 2 Jun — Memorial Day + Larissa 10am conflict). Larissa may invite additional CS team. |
| 10 | **Delphi access** | Dev team needs **Conf Service section → work on Event** (booking window). **Not** same as Amadeus integration set — Barath → Ileana. |
| 11 | **Guest counts** | **Expected** from Delphi; **Guaranteed** editable by customer; **Set** (room setup count) pulled from Delphi — show at event header. |
| 12 | **BEO numbers (Phase 1)** | BEO creation / numbering stays in **Delphi** — portal pushes item selections; CS assigns BEO numbers there. |
| 13 | **Fees** | Auto-calculate when Delphi pricing rules exist (e.g. 1 bartender per 40 guests); else manual entry. |
| 14 | **Cross-hotel categories** | Master category list — hotel-specific labels map to shared categories (future portfolio). |

---

## Demo / product notes (from call)

- Portal showed **definite booking** example (Lee Libo Fragrances) with events left, **BEO sections** center, line items right.  
- **Catalog spreadsheet** reviewed live — Larissa to go through rows; many inactive / internal-only rows flagged.  
- **Expected attendees** and similar fields should **pull from Delphi** (Larissa expectation).  
- Barath deferred **distributed BEO batch / Opera** workflow to a later phase.

---

## Follow-ups (client / delivery)

### Larissa (Hotel Bardo)

- [ ] Review **Setup** catalog (~1,800 rows) — column **F** Keep / Remove; flag internal vs external  
- [ ] Share **turnover email template** for portal replication  
- [ ] Validate section order: **Food → Beverage → Setup → AV → Additional Notes**  
- [ ] **Live BEO creation** screen share on next call (2026-06-03)  
- [ ] Consider inviting additional CS team to weekly calls  

### Blue Ocean

- [ ] **Prabudeva:** Reorder BEO sections to Larissa order; add **Set** field on event header (Delphi pull) — before next call  
- [ ] **Prabudeva:** Implement **Show External / Show Internal** flags per catalog item — next sprint  
- [ ] **Prabudeva:** Process Keep/Remove spreadsheet → inactive in Delphi — after Larissa returns  
- [ ] **Prabudeva:** Customer step journey + progress map; guaranteed count editable  
- [ ] **Barath:** Ileana — Delphi **Conf Service / Event** access (clarify ≠ Amadeus set)  
- [ ] **Team:** Next session **Tue 2026-06-03 · 11:30 AM** — [`agenda`](../2026-06-03_conf-serv-client-hotel-bardo/agenda.md)

---

## Barath formal minutes (emailed 2026-05-26)

Barath emailed consolidated minutes to Ileana, Larissa, and team after the call. Canonical copy below (date corrected to **2026**). Full email thread: [`EMAIL-THREAD.md`](EMAIL-THREAD.md).

### Discussion summary

- **Project scope:** Portal starts at **turnover** — definite event + CS customer kickoff. Delphi event creation / space blocking **unchanged**.  
- **Self-service portal:** Customer selects setup, menu, AV via portal link; CS reviews, amends, negotiates — all tracked in one place.  
- **Turnover email:** Standard intro — CS manager, deadlines (menu, guarantee, rooming list), event link. Template from Larissa.  
- **BEO in Delphi:** BEO numbers generated in Delphi; bulk assign when agenda finalized; Phase 1 portal pushes selections — CS assigns numbers in Delphi.  
- **BEO section order:** Food → Beverage → Setup → AV → Additional Notes/Other; billing / event notes / room rental below.  
- **Catalog cleanup:** ~1,800 Setup items — outdated, miscategorized, or should be notes. Excel column F Keep/Remove; inactive not deleted. **Setup first.**  
- **Visibility:** Show External + Show Internal per item; Delphi = master catalog.  
- **Guest counts:** Expected from Delphi; Guaranteed customer-editable; Set from Delphi at event header.  
- **Fees:** Auto-calc when Delphi rules exist.  
- **Categories:** Master list for cross-hotel label mapping.  
- **Delphi access:** Prabudeva needs Conf Service Event access — Barath → Ileana (different from Amadeus permission).  
- **Customer journey:** Guided steps; save/resume; visual progress map.

### Next meeting (updated via email)

Originally **Mon 2026-06-02** in minutes → **Tue 2026-06-03 · 11:30 AM** per Larissa (see EMAIL-THREAD).

---

## Internal debrief (~00:44:53–00:53:37)

After Larissa left, Barath + Prabudeva (+ Kasun briefly):

- **Property bookings pull:** Prabudeva reported **fix deployed** (arrival-date filter) — smoke still needed on prod.  
- **Journey alignment:** Barath wants presentation paced slower; mirror Delphi logic where it helps **customers**, not CS back-office search UX.  
- **Catalog visibility:** Customer-facing options must be a **subset** of Delphi catalog; CS/admin sees full list; inactive via Excel feedback loop.  
- **Section / line-item management:** Continue workspace polish; Excel remains Larissa’s preferred cleanup interface for now.

**Engineering sessions already shipped same day (separate chats):**

- [`2026-05-26-task-property-bookings-full-pull`](../../sessions/prabudeva/2026-05-26-task-property-bookings-full-pull/README.md) — arrival date SOQL + FE presets (PRs 5502–5505); prod fixes 5513–5521 (SQL batching + property-scoped pull).  
- [`2026-05-26-task-event-line-items-clear-delete`](../../sessions/prabudeva/2026-05-26-task-event-line-items-clear-delete/SESSION.md) — bulk clear + workspace UX (PRs 5500–5501).

---

## How to use this folder

- Open **`transcript.vtt`** for the full recording (client + internal).  
- Prep artifacts: **`agenda.md`**, **`agenda-presentation.md`**, **Miro board** link in [`README.md`](README.md).

---

*Indexed from VTT + Barath email minutes + email thread, 2026-05-27.*
