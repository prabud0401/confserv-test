# Conf Serv — internal daily (2026-05-25)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-25 (Monday) |
| **Original filename** | `Con Serv - Internal - daily (5).vtt` (Downloads) |
| **Stored transcript** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) |
| **Approx. duration** | ~52 min |
| **Agenda** | [`agenda.md`](agenda.md) |
| **Prior internal** | [`../2026-05-22_conf-serv-internal-daily/MEETING.md`](../2026-05-22_conf-serv-internal-daily/MEETING.md) |
| **Task index** | [`../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md) |

## Participants

- Prabudeva Udayasooriyan  
- Kasun Wimaladarma  
- Barath R. Bangalore  
- Sasindu Sandakalum  
- Hassan Muhammad *(end)*  

---

## Summary

Monday demo standup (~52 min): Prabudeva walked through **week’s ships** — booking list (T1), Delphi sync/archive rules, **admin three-panel workspace**, **client upload → extraction → three-panel review**, and catalog AI matching. Barath confirmed **definite-first** list with **arrival-date** range filter; asked to **demo Hotel Bardo only** (not Crown Plaza). Team discussed **PDF preview** (show exact upload), extraction mapping to property catalog, and **English-only** for Highgate. Barath **stopped scope creep** at end — clean up what was agreed; **PDF export / advanced features later**. **Larissa session tomorrow** — bring customer flow questions to her.

---

## 1. Demo — completed work (acknowledged)

| Area | What was shown |
|------|----------------|
| **T1 booking list** | Done — Delphi sync; past departure → archive; definite tab |
| **Admin workspace** | Three-panel view: events \| line items by section \| (upload/emails/history) |
| **Line items** | Add from catalog or manual; section buckets |
| **Client portal** | Email link → upload agenda → extract → event/line-item mapping |
| **Three-panel review** | Source document \| extracted items \| Delphi/catalog mapping |
| **Catalog match** | 100% match when item in property catalog; **review** when not |

---

## 2. Booking list refinements (T1 follow-up)

| # | Decision |
|---|----------|
| 1 | **Definite tab first** — prospect is secondary, not primary |
| 2 | **Date range filter** on **arrival date** (Barath confirmed) |
| 3 | Past departure dates → **archive** (already built) |

---

## 3. Demo scope — Hotel Bardo only

- Barath saw **Crown Plaza** data in demo — **confusing for Larissa**.
- **Decision:** Focus demos and test data on **Hotel Bardo** only until hotel is live on pilot.

---

## 4. Admin workspace vs client upload

| Topic | Decision |
|-------|----------|
| **Attachment in admin workspace** | Upload panel exists; Barath asked where attachment is — **client upload path next** |
| **Admin can upload too** | Same as client (acknowledged) |
| **Line items by section** | Shown — catalog pick or manual entry |

---

## 5. Client flow + extraction (demo)

- Client receives **link in email** → upload document → **extract** → map events/sections to catalog.
- After extract: compare **document events** vs **Delphi events**; continue to three-panel review.
- **Server restart** mid-demo (empty extraction once — recovered).

---

## 6. Source document / PDF preview (Kasun + Sasindu)

| # | Decision |
|---|----------|
| 1 | **PDF:** show the **exact uploaded PDF** in source panel (online PDF viewer) — not re-rendered mess |
| 2 | **Word:** preview similarly; **Excel:** show file or defer — keep **simple** for now |
| 3 | Do **not** over-engineer Excel→PDF conversion yet (Kasun) |
| 4 | Sasindu: **categorize** left source panel (sections) — open design question |
| 5 | **English only** for Highgate hotels; if other language in doc → translate to English, **do not invent** values (Sasindu / Barath) |

---

## 7. Barath — stop scope creep (end of call)

> “Let's just focus on getting these, just clean up some of the things we talked about so far. Let's do that first, and then we'll talk about all this later. Others are covering too many things.”

- **PDF generation / final BEO export** — tail end; **not now**.
- **Defer:** advanced source categorization, video-game-level complexity, division tracking UX until basics clean.

---

## 8. Larissa / Hotel Bardo (T4)

| Item | Decision |
|------|----------|
| **Session** | **Tomorrow (Tuesday)** — Barath to bring flow questions to Larissa |
| **Ask hotel** | How they want customer upload / back-and-forth / revisions to work |
| **Ask hotel** | **Section-by-section approval** (not line-by-line); **Delphi entry order** (Setup vs F&B first — ask Larissa + Ash) |
| **Ask hotel** | **Customer vs CS approval** — customer portal approve first, then CS sign-off? Nothing to Delphi without CS manager |
| **Ask hotel** | **Revisions** — track divisions / show what changed between upload rounds |
| **Ask hotel** | **CS upload on behalf** of customer; **numbered journey steps** for customer UX |
| **Demo POV** | Use **Larissa’s hotel (Bardo)** only |
| **Questions doc** | [`../2026-05-26_conf-serv-client-hotel-bardo/agenda.md`](../2026-05-26_conf-serv-client-hotel-bardo/agenda.md) §4 |

---

## Action items

| Owner | Action |
|-------|--------|
| **Prabudeva** | **Clean up** agreed scope — definite-first + arrival filter; Bardo-only demos; exact PDF preview |
| **Prabudeva** | Prep **Larissa session** questions (customer flow, upload, revisions) |
| **Barath** | **Larissa tomorrow** — validate flow with hotel |
| **Kasun / Prabudeva** | Prod deploy + smoke when ready |
| **Barath + Kasun** | Follow-up call after standup (scheduling) |

---

## Task board updates (from call)

| ID | Update |
|----|--------|
| **T1** | Mostly done — polish: **definite first**, **arrival date** filter emphasis |
| **T5 staff** | Demo’d on call — **cleanup** before Larissa, not new features |
| **T5 client / extraction** | Demo’d — PDF preview + simplify source panel; Larissa validation tomorrow |
| **T4** | **Larissa session tomorrow** — flow questions |
| **T6** | Still deferred |
| **PROD-1** | Smoke still open |

---

*Indexed from `Con Serv - Internal - daily (5).vtt`, 2026-05-25.*
