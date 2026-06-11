# Frontend repo cleanup (2026-05-19)

| Field | Value |
|-------|-------|
| **Session folder** | `2026-05-19-frontend-repo-cleanup` |
| **Owner** | prabudeva |
| **Date** | 2026-05-19 |
| **Status** | Complete |
| **Repo** | `frontend.highgate_conference_services` (`dev`) |

## Goal

Remove orphan and prototype-only code from the frontend without changing production routes or user-facing behavior. Consolidate duplicate last-change tooltip UI after the item acceptance feature landed.

## What was removed

### Orphan client pages (not in `App.tsx`)

| File | Reason |
|------|--------|
| `pages/client/Step2.tsx` | Superseded by in-page steps inside events flow |
| `pages/client/Step3.tsx` | Same |
| `pages/client/ClientPortalPage.tsx` | Early read-only portal; replaced by `Landing` + events |
| `pages/client/UploadProcessing.tsx` | Mock upload UI; real flow is `Landing` + AI sidebar |

### Orphan admin prototypes

| File | Reason |
|------|--------|
| `pages/admin/WorkspacePage.tsx` | Mock LeftLane workspace; production uses `BookingWorkspace` |
| `pages/admin/InitiatePage.tsx` | Mock initiate; production uses `InitiateModal` in workspace |
| `pages/admin/EmptyStatesPage.tsx` | Design-only empty states |

### Unused internal jobs UI (replaced by `ConfServInbox`)

| File |
|------|
| `features/internal/jobs/ConfServJobsQueue.tsx` |
| `features/internal/jobs/BookingJobsManager.tsx` |
| `features/internal/jobs/JobCard.tsx` |
| `features/internal/jobs/JobStatusTabs.tsx` |
| `features/internal/jobs/JobSummaryBar.tsx` |

### Other

| Path | Reason |
|------|--------|
| `src/data/mockData.ts` | Zero imports |
| `public/mock-files/*` | Never referenced in code |

## What changed (behavior preserved)

| Change | Detail |
|--------|--------|
| **Rename** | `Step1.tsx` → `EventsPage.tsx` (same component; route still `/client/:token/events`) |
| **Redirects** | `/admin/workspace`, `/admin/initiate`, `/admin/empty` → `/admin` (bookmarks safe) |
| **Shared tooltip** | `components/shared/ItemLastChangeTooltip.tsx` used by admin `EventFieldSections` and portal `EventsPage` |
| **API export** | Removed unused `useGetItemChangelogQuery` hook export (endpoint remains on backend) |
| **AdminLayout** | Dropped legacy `activeKey` branches for deleted prototype paths |

## Production routes (unchanged)

| Path | Component |
|------|-----------|
| `/client/:token` | `Landing` |
| `/client/:token/events` | `EventsPage` |
| `/admin` | `DashboardPage` → `ConfServInbox` |
| `/admin/bookings/:id` | `AdminBookingDetailPage` → `BookingWorkspace` |
| `/internal/*` | Unchanged |

## Verification

- `npx tsc --noEmit` — pass
- `npm run build` — pass
- No remaining imports of deleted modules (grep)

## Intentionally kept (still mock)

- `context-tabs/ComparisonTab.tsx` — hardcoded compare UI in `BookingWorkspace`
- `context-tabs/SourceDocTab.tsx` — hardcoded source doc preview in `BookingWorkspace`

## Related work (same sprint, already on `dev`)

- Item acceptance + last-change API/UI (commit `f0d4d2c` frontend, `91b1ea7` backend)
- DB DDL for `accepted_at` columns (knowledge `database/confserv_create_tables.sql`)

## Next: backend repo cleanup

Planned follow-up on `backend.highgate_conference_services`:

- Audit dead routes, unused scripts, duplicate persistence helpers
- Align OpenAPI/docs with portal accept + last-change endpoints
- Remove one-off migration scripts from repo root if any remain
