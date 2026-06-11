# Sprint 1 + 3 — merged to main (2026-05-22)

| Field | Value |
|-------|-------|
| **Frontend branch** | `feat/staff-nav-layout-cleanup` → **`main`** (PR **#5403**) |
| **Backend branch** | `feat/remove-manage-jobs-permission` → **`main`** (PR **#5404**) |
| **Merge commits** | FE `9f06488`, BE `ef6c030` |
| **Related log** | [`../2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md`](../2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md) |

## Frontend (PR #5403)

Sprint 1 + 3 UX and workflow on CS bookings + workspace:

- **Filters:** Definite/Prospect/Archive bucket tabs; compact arrival date-range pill (`CsBookingsDateRangeFilter`); assignee filter; inbox job-status filter
- **Workflow:** Initiate + Defer icon buttons in Action column (`BookingJobActionCell`, `alwaysShowWorkflow`); defer via `deferredBookings.ts` (localStorage)
- **Workspace:** Accept/Reject/Flag/Approve Remaining; Assign popover; `workflowStepIndex()` stepper from job status
- **Table UX:** Action column width `CS_ACTION_COL_WIDTH` (60px); pinned columns move to left edge with `position: sticky` + cumulative `left` offsets
- **Header/sidebar:** Delphi sync pill compact age (`0.3h`, `1h`, `2d`); profile avatar in sidebar footer (before Online/theme)
- **Other:** `ConfirmContext`, `notifySuccess` on User Access save, property column visibility, Delphi sync standalone settings nav, 3 theme modes

## Backend (PR #5404)

- Remove `manage.jobs` from permission seed (duplicate of Bookings)
- **`GET /extraction-jobs/by-booking`** — latest `confserv_extraction_job` status per mirror booking (CS Archive tab filter)
- Files: `job_routes.py`, `extraction_schemas.py`, `extraction_persistence.py`

## T1 acceptance (Barath sign-off)

- Definite-only rows for initiate email
- Real booking names on list
- Bug-fix pass: list → detail → events (empty states after Delphi pull)

## Verify after deploy

1. Bookings: no gap between Action icons and Booking column; pin column → stays fixed on horizontal scroll
2. Archive tab uses extraction job status from new BE endpoint
3. Initiate/Defer only on active workflow rows

---

## What's next (Sprint 2+)

| Priority | Track | Items |
|----------|-------|-------|
| **#1 P0** | **BUG-1** | Booking table columns empty on deployed dev — [`2026-05-22-task-bug-booking-table-columns`](../2026-05-22-task-bug-booking-table-columns/README.md) |
| P0 | **P1 polish** | T7 booking/event terminology on list |
| P1 | **Client portal** | FT-9 E-sign, FT-10 PDF download, FT-11 validation |
| P1 | **P3 extraction** | T8 multi-event BEO → T5 side-by-side preview |
| P2 | **P2 lifecycle** | T3 → T2 → T9 Delphi lifecycle |
| P3 | **Polish** | FT-16–24 responsive action bar, skeletons, a11y |

See [`../2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md`](../2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md) § Not started.
