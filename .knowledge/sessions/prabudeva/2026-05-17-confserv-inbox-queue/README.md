# ConfServ operational inbox / jobs queue (2026-05-17)

| Field | Value |
|-------|-------|
| **Session folder** | `2026-05-17-confserv-inbox-queue` |
| **Owner** | prabudeva |
| **Date** | 2026-05-17 |
| **Status** | Code complete |
| **Prereq** | `confserv_booking_job` table + backend (see `2026-05-17-booking-job-table`) |

## Goal

Build the **ConfServ operational inbox** — a card-based job queue fed by `confserv_booking_job` enriched with `booking_mirror_booking` and `confserv_property` data. Shared across admin (`/admin`) and internal (`/internal/jobs`) layouts.

## What was built

### Backend

| Change | File(s) |
|--------|---------|
| **Enriched queue endpoint** `GET /jobs/queue?status=&property_id=` — joins `confserv_booking_job` × `booking_mirror_booking` × `confserv_property` with event count subquery | `job/persistence.py`, `api/job_routes.py`, `api/job_schemas.py` |
| **Auto-create PENDING job** on `GET /bookings/{id}/job` when booking exists in mirror but job row doesn't | `api/job_routes.py` |
| **SQL fix** — split compound `IF NOT EXISTS … INSERT` into two `execute()` calls for MSSQL ODBC driver compatibility | `job/persistence.py` |

### Frontend

| Component / file | Purpose |
|------------------|---------|
| `src/components/shared/ConfServInbox.tsx` | Shared inbox: search, sort, status tabs (Pending/Initiated/Engaged), job cards with urgency indicators, action buttons (Initiate / Defer / Assign — visual only for now), property filter support |
| `src/contexts/AdminPropertyFilterContext.tsx` | React Context providing active property filter + property list with live job counts |
| `src/features/internal/jobs/JobCard.tsx` | Reusable card component for enriched job display |
| `src/features/internal/jobs/JobSummaryBar.tsx` | Summary tiles: Pending / Initiated / This Week |
| `src/features/internal/jobs/JobStatusTabs.tsx` | Status tab navigation |
| `src/types/bookingJob.ts` | `BookingJobEnriched` type extending `BookingJobRow` |
| `src/services/bookingEventsApi.ts` | RTK Query `listBookingJobsQueue` endpoint + tag invalidation |

### Wiring

| Page / Layout | What changed |
|---------------|-------------|
| `pages/admin/DashboardPage.tsx` | Replaced mock with `<ConfServInbox propertyFilter hideTitle />` |
| `pages/InternalBookingJobsPage.tsx` | Uses `<ConfServInbox propertyFilter navigatePrefix="/internal" />` |
| `components/admin/AdminLayout.tsx` | Wrapped in `AdminPropertyFilterProvider`; sidebar shows dynamic properties with counts; header includes Delphi sync button with live relative timestamp |
| `components/internal/InternalLayout.tsx` | Wrapped in `AdminPropertyFilterProvider` |
| `components/internal/InternalSidebar.tsx` | Added `PropertyFilterList` showing properties with job counts |
| `App.tsx` | Default `/internal` redirect → `/internal/jobs` |

## API endpoint

```
GET /api/booking-events/jobs/queue?status=PENDING&property_id=3
```

Returns `BookingJobEnrichedOut[]` — job fields plus `booking_name`, `account_name`, `property_name`, `arrival_date`, `departure_date`, `custom_booking_status_name`, `event_count`, `booking_created_at`.

## UI features

- **Status tabs**: Pending / Initiated / Engaged (with counts)
- **Summary tiles**: Pending, Initiated, This Week
- **Search**: filters by booking name or account name
- **Sort**: Urgency (days until arrival), Newest, Alphabetical
- **Property filter**: sidebar + context-driven, persisted to `localStorage`
- **Delphi sync button**: admin header, clickable, shows "Syncing…" → "Synced ✓" → "Delphi · Xm ago"
- **Action buttons**: Initiate / Defer / Assign (visual only — no backend handlers yet)
- **My Projects / All toggle**: stored in `localStorage`

## Follow-ups

- Wire Initiate / Defer / Assign buttons to real backend actions
- "My Projects" filter backed by authenticated user assignment
- Push notifications / badge count for new PENDING jobs
