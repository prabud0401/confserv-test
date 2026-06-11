# Conf Serv — internal daily agenda (2026-06-08)

> **Convention:** `agenda.md` is **Barath-facing and non-technical** — outcomes, client impact, decisions.  
> **Slides:** copy from `agenda-presentation.md` (create alongside this file).  
> **After the call:** technical detail → `MEETING.md`; transcript → `conf-serv-internal-daily.vtt`.  

| Field | Value |
|--------|--------|
| **Date** | 2026-06-08 (Monday) |
| **Meeting** | Conf Serv internal daily |
| **Facilitator** | Barath R. Bangalore |
| **Portal (live)** | https://highgate-conference-services.blueoceansp.ai/ |
| **Last internal** | [`../2026-06-05_conf-serv-internal-daily/MEETING.md`](../2026-06-05_conf-serv-internal-daily/MEETING.md) |
| **Slides** | [`agenda-presentation.md`](agenda-presentation.md) |
| **SharePoint (Decks)** | [HighgateConfServ SharePoint](https://blueoceansp.sharepoint.com/:f:/s/HighgateConfServ/IgBiaqVPwLhKRJ6R1uYRwZxJAcI2vVf6e1WxNRadLZbuMxk?e=ci2aEf) |
| **Transcript (after call)** | `conf-serv-internal-daily.vtt` |

---

## 1. Since last internal — quick recap

Recap of Friday's discussions:
- Pivot from live demo to structured, interactive single-slide Miro customer journey map with toggling screenshots for Adi's call.
- Document preview updates and extraction blocker (hangs at 25%).
- Outbound email templates follow-up.

---

## 2. What we completed since last call

| Done | What it means for the hotel |
|------|----------------------------|
| Word (.docx) & Excel (.xlsx) previewing component implemented | Highgate staff can preview uploaded agenda documents directly within the portal workspace without leaving the page. |

---

## 3. Three workstreams — status for today

### A. Hotel Bardo — Larissa / initiation *(priority)*

| Topic | Status | Ask today |
|-------|--------|-----------|
| Presentation Strategy for Adi's Call (Monday) | Miro journey map prepared (interactive popups showing CS vs. Customer workflows) | Review the Miro presentation layout before the call with Adi; ensure we explain the journey in 1 minute without cursor clutter. |
| Outbound Email Templates | Awaiting final copy from Ash/Larissa | Confirmation on whether template drafts have been reviewed by Ash/Larissa. |

### B. Conference services booking list *(Barath sign-off)*

| What we're adding | Why |
|-------------------|-----|
| Verification of Delphi API cutoff fields | Ensure that `event_cutoff_date` and `final_guarantee_date` sync properly from Delphi to prevent deadline bypass. |

### C. Next phase — customer email & documents *(after list approved)*

1. Resolve the document extraction hang blocker (progress hangs at 25% for >5 mins).
2. Refine the 3-panel extraction mappings for Excel/Word inputs.
3. Hook up submission staging transitions (`SUBMITTED` state).

---

## 4. Delphi & process *(parallel)*

| Topic | Owner | Question for today |
|-------|-------|-------------------|
| Delphi Sandbox Credentials | Ileana | Has the API sandbox access scope been confirmed by Highgate IT? |

---

## 5. Decisions needed today

1. Final sign-off on the Miro Customer Journey Map presentation format for Adi's call.
2. Timeline for debugging the 25% extraction loading hang on Hassan's branch.

---

## 6. Action items (proposed)

| Owner | Action | When |
|-------|--------|------|
| **Prabudeva / Sasindu** | Finalize Miro journey board with interactive screenshots | Today (before Adi's call) |
| **Prabudeva** | Pull Hassan's branch and debug the 25% extraction loading hang | Today |
| **Larissa / Ash** | Finalize email template copy | Monday / Tuesday |

---

## 7. Coming tasks *(carry to future agendas)*

### Immediate (after prod smoke)

| Task | What it is | Owner |
|------|------------|-------|
| Debug extraction hang | Fix the local 25% progress blocker | Prabudeva / Hassan |
| API cutoff sync test | Run sandbox testing for new cutoff fields | Prabudeva |

---

## 8. Notes (during call)

_Free-form. After call: VTT + `MEETING.md`._

---

*Template: `meetings/_templates/agenda.md` — created by `new-internal-daily-folder.ps1`.*
