# Conf Serv — internal daily agenda (2026-06-10)

> **Convention:** `agenda.md` is **Barath-facing and non-technical** — outcomes, client impact, decisions.  
> **Slides:** copy from `agenda-presentation.md` (create alongside this file).  
> **After the call:** technical detail → `MEETING.md`; transcript → `conf-serv-internal-daily.vtt`.  
> **Engineering tasks:** [`sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md)

| Field | Value |
|--------|--------|
| **Date** | 2026-06-10 (Wednesday) |
| **Meeting** | Conf Serv internal daily |
| **Facilitator** | _TBD_ |
| **Portal (live)** | https://highgate-conference-services.blueoceansp.ai/ |
| **Last internal** | [2026-06-09_conf-serv-internal-daily](../2026-06-09_conf-serv-internal-daily/MEETING.md) |
| **Slides** | [`agenda-presentation.md`](agenda-presentation.md) |
| **Transcript (after call)** | `conf-serv-internal-daily.vtt` |

---

## 1. Since last internal — quick recap

_Plain-language summary from prior `MEETING.md` — no PRs, branch names, or code._

- [x] Document previews (Excel/Word) are now fully rendering live in the Event Portal.
- [x] Aligned on adding a drag-to-resize feature for the document preview panel to improve UX.
- [x] Aligned on requiring a strict expiration date (e.g. 14 days) for customer booking links.
- [x] Aligned on creating a portal-based ticketing/"Request Access" flow for expired links to replace email tracking.

---

## 2. What we completed since last call

| Done | What it means for the hotel |
|------|----------------------------|
| Backend Email Overrides | Mapped Larissa's intro email template and dynamic Delphi fields |
| Document Previews | Clients can natively view attached Excel/Word documents in the portal |

---

## 3. Three workstreams — status for today

### A. Hotel Bardo — Larissa / initiation *(priority)*

| Topic | Status | Ask today |
|-------|--------|-----------|
| Portal Client Communications | Need to design the portal ticketing/request feature for expired link access | Align on UI flow for the "Request Access" button and CSM notification |

### B. Conference services booking list *(Barath sign-off)*

_Goal in business terms: CS sees only bookings they should act on._

| What we're adding | Why |
|-------------------|-----|
| Group by Service Manager Toggle | Adi requested grouping bookings by CSM instead of Sales Manager to prevent blank views |

**For Barath today:** _demo or decision_

### C. Next phase — customer email & documents *(after list approved)*

_Agreed step order — one step at a time._

1.  
2.  
3.  

**Not in this phase:** _deferred items_

---

## 4. Delphi & process *(parallel)*

| Topic | Owner | Question for today |
|-------|-------|-------------------|
| Final Guarantee Date Field | Ileana / Prabudeva | Configure backend to map this new field from the Delphi API |

---

## 5. Decisions needed today

1. Architecture and UI layout for the client ticketing / link reactivation flow.
2. Finalizing the drag-to-resize UI approach for the document preview panel.

---

## 6. Action items (proposed)

| Owner | Action | When |
|-------|--------|------|
| Hassan | Implement draggable resize feature for document preview panel | Today |
| Prabudeva | Implement booking link expiration and ticket request flow | This week |
| Prabudeva | Implement "Group by Service Manager" on booking list | This week |

---

## 7. Coming tasks *(carry to future agendas)*

_Group by timing — plain language. Pull from [`sessions/.../2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md)._

### Immediate (after prod smoke)

| Task | What it is | Owner |
|------|------------|-------|
| | | |

### Next product build (P3)

| Task | What it is | Owner |
|------|------------|-------|
| | | |

### Hotel / process (P2 — parallel)

| Task | What it is | Owner |
|------|------------|-------|
| | | |

### Later / deferred

| Task | When |
|------|------|
| | |

### Client portal polish (UX backlog)

| Task | Notes |
|------|-------|
| | |

---

## 8. Notes (during call)

_Free-form. After call: VTT + `MEETING.md`._

---

*Template: `meetings/_templates/agenda.md` — created by `new-internal-daily-folder.ps1`.*

