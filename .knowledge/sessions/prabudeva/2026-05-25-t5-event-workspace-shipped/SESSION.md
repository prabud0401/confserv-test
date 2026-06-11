# Session — T5 booking events workspace + compose email

**Date:** 2026-05-25  
**Owner:** prabudeva  
**Branch:** `feature/2026-05-25-task-t5-event-workspace`  
**Repos:** `frontend.highgate_conference_services`, `backend.highgate_conference_services`

---

## Goal

1. Replace legacy center-toolbar booking workspace with **three-panel** events workspace.
2. Inline **history**, **emails**, **AI upload** in right context panel (no center popups).
3. **Compose email** after initiate — same outbound dispatch as initiate, branded HTML + portal CTA.
4. Ship **dev** then **main**; hand off to **client portal** work next.

---

## Shipped (staff / CS)

### Workspace layout

- `BookingEventsWorkspaceView` — agenda sidebar, center event detail or BEO preview, right panel (upload | emails | history)
- `BookingEventsViewToggle` in `AppHeader` — table vs workspace (persisted)
- History scoped via `HistoryScope` + `BookingFieldHistoryPanel` (booking / event / section / item / field)
- `EmailThreadTab` — thread list/detail, compose pinned bottom
- `ComposeEmailModal` — `POST /booking-events/jobs/{jobId}/emails/send`

### Backend

- `SendJobEmailIn` / `SendJobEmailOut`
- `_dispatch_outbound_email` shared with initiate
- `_branded_staff_email_html` + `_resolve_compose_body` for follow-ups
- Blocks send when job status is `PENDING`

### Line items (same branch, earlier commits)

- `EventDetailLineItemsPanel`, `EventDetailItemRow`, section buckets, changelog on fields
- Manual create/delete cache tag fix; JWT user on changelog

---

## PRs (Azure DevOps)

| Step | Frontend | Backend |
|------|----------|---------|
| feat → dev | **5468** | **5467** |
| dev → main | **5469** (merge conflict: merged `main` into `dev`, kept workspace + `BookingEventsViewToggle`, dropped `AddLineItemDrawer`) | **5470** (conflict: kept compose send + `_dispatch_outbound_email`) |

**Web URLs**

- FE feat→dev: https://dev.azure.com/BlueOceanSP/BlueOcean/_git/frontend.highgate_conference_services/pullrequest/5468
- FE dev→main: https://dev.azure.com/BlueOceanSP/BlueOcean/_git/frontend.highgate_conference_services/pullrequest/5469
- BE feat→dev: https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5467
- BE dev→main: https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5470

---

## Prod smoke (after deploy)

- [ ] `/cs/bookings/events/:id` — workspace loads, agenda + line items
- [ ] History buttons open scoped panel (not drawer)
- [ ] Initiate booking → compose email with subject → appears in thread
- [ ] Preview link `/client/{token}` opens client portal

---

## Next: client portal

Staff path is ready (initiate sets `session_link`, emails include portal CTA).

**Frontend** (`src/pages/client/`): `ClientLayout`, `Landing`, `EventsPage`, `ChangesRequested`, `ESign`, `PostSign`, `AllSubmitted` — routes under `/client/:sessionToken` in `App.tsx`.

**Backend:** `GET /booking-events/portal/{token}`, OTP verify; portal payload mirrors booking/events/items.

**Backlog (not started):** FT-9 E-sign, FT-10 PDF download, FT-11 client validation (`confserv-sprint-2-next`).
