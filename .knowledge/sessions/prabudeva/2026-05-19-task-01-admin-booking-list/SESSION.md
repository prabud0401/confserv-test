# Session — T1 Admin booking list (CS portal streamline)

**Date started:** 2026-05-21  
**Owner:** Prabudeva  
**Task:** T1 — default CS landing + filters + bug fixes → **gates T4** (Larissa email)  
**Repos:** `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services` (primary), `backend.highgate_conference_services` (if API gaps)  
**Prod URL:** https://highgate-conference-services.blueoceansp.ai  
**Status:** **In review** — code merged to `dev`; Barath sign-off pending  
**Release:** PR **`dev` → `main`** (not feature → main)

---

## Rule

**Do not send Larissa email (T4)** until this session closes with Barath sign-off.

---

## Already in code (baseline)

| Item | Location |
|------|----------|
| `/cs` → `/cs/bookings` default | `src/App.tsx` |
| CS bookings table | `src/features/bookings/CsBookingsTable.tsx` |
| Admin page wrapper | `src/pages/admin/AdminBookingsPage.tsx` → `BookingsTableView variant="admin"` |
| Column header filters | `ColumnHeaderFilter` in `CsBookingsTable` |
| Property scope / hotel filter | `AdminPropertyFilterContext` + `activeProperty` |
| Action column (Initiate / Defer / Assign) | `BookingJobActionCell.tsx` (`alwaysShowWorkflow`) |
| Jobs queue join | `useListBookingJobsQueueQuery` + mirror bookings |
| Nav: Bookings live; Dashboard/Clients/Calendar/Reports = Coming soon | PR 5372 |

---

## Work checklist (this chat)

### Streamline `/cs/bookings`

- [ ] Verify list loads on **prod** after Hotel Bardo Delphi pull (coordinate Kasun if empty)
- [x] **Status/stage** + **assignee** filters — header `CsBookingsFiltersBar`
- [x] Property/hotel — multi-select `SidebarPropertyFilter` + property breadcrumbs
- [x] Search + row count in header (`CsBookingsListContext`)
- [x] Owner assign in Owner column; Action col = Initiate + Defer only
- [x] **Blank page fix** — stable RTK empty arrays + `StaffLayout` hooks order

### Bug-fix pass (find during manual demo path)

- [ ] List → booking detail → events — no 404 / blank states
- [ ] Property filter consistent with Larissa Bardo-only scope
- [ ] Terminology: booking name vs event name (flag for **T7** if wrong)
- [ ] Any prod-only issues after BE+FE redeploy (PRs 5369–5372)

### Sign-off

- [ ] Barath demos `/cs/bookings` on `.ai` without `/manage` route
- [ ] Mark T1 README acceptance criteria complete
- [ ] Hand off to **T4**: update `LARISSA-ONBOARDING-EMAIL.md` URL `.ai`, Excel link, Kasun RBAC row

---

## Code map

```
App.tsx
  /cs → Navigate /cs/bookings
  AdminBookingsPage → BookingsTableView (admin) → CsBookingsTable

CsBookingsTable.tsx
  useTableView('admin.bookings')
  useListMirrorBookingsFullQuery + useListBookingJobsQueueQuery
  BookingJobActionCell (action column)

AdminLayout.tsx
  sidebar: bookings, inbox (separate route /cs/inbox)
```

---

## Log

### 2026-05-21 — Portal streamline + blank-page fix

- Branch `feat/cs-coming-soon-nav`: `StaffLayout`, unified `CsBookingsTable`, Settings nav, header filters/breadcrumbs.
- **Fix:** blank `/cs/bookings` — RTK `data = []` default + hooks order in `StaffLayout`.
- **Release:** merge → **`dev`**; PR **`dev` → `main`**.
- Doc: `docs/cs-staff-portal-routes.md`, session `2026-05-21-portal-streamline/SESSION.md`.

### 2026-05-21 — Session opened

- Task docs updated: **T4 blocked** until T1 streamline + bug fixes + Barath sign-off.

### 2026-05-21 — Roles & access UI (prerequisite for Larissa RBAC)

- **`/manage/users` → Roles & access tab:** visual role designer (drag screens, landing page, flow diagram).
- DB: `landing_permission_key` on `cs_portal_role` — run `database/migrations/2026-05-21_cs_portal_role_landing.sql`.
- Backend: `POST/PATCH/DELETE /user/portal-roles`.

### Changes from last call (2026-05-20 MEETING.md) — T1 scope

| # | Change | Source |
|---|--------|--------|
| 1 | Status/stage filters (prospect, tentative, definite) on booking list | Barath |
| 2 | Filter by hotel/property | Barath |
| 3 | Filter by assignee — planner sees own bookings | Barath |
| 4 | Action boxes per row (initiate / defer / assign) | Demo |
| 5 | Real booking names (not generic event 1,2,3) — **T7** | Barath |
| 6 | Default CS landing = bookings list; Barath sign-off | Internal |
| 7 | Bug-fix pass list → detail → events | This session |
| 8 | Larissa role: Bardo-only properties + `cs_portal_user_access` row | P1 / Kasun |

---

## Use in this chat

```
ConfServ T1 only. Streamline /cs/bookings, filters, bug fixes. T4 email is LAST.
Read: sessions/prabudeva/2026-05-19-task-01-admin-booking-list/SESSION.md
Frontend: D:\BlueOcean main\ConfServ\frontend.highgate_conference_services
```
