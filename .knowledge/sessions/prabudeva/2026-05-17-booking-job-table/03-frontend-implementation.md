# 03 — Frontend implementation

Repo: **`frontend.highgate_conference_services`** (paths below from repo root).

## Files

- `src/types/bookingJob.ts`
- `src/services/bookingEventsApi.ts` — tag `BookingJobs`, list/get/patch endpoints; sync mutation invalidates `BookingJobs`
- `src/features/internal/jobs/BookingJobStatusBadge.tsx`
- `src/features/internal/jobs/BookingJobsManager.tsx`
- `src/features/internal/jobs/BookingJobPanel.tsx` — embedded on booking detail
- `src/pages/InternalBookingJobsPage.tsx`
- `src/App.tsx` — route `/internal/jobs`
- `src/components/internal/InternalSidebar.tsx` — nav item **Jobs**

## UX

- **Jobs** page: filter by status, table lists job id, booking id link, status badge, session link, updated time. Row click opens booking detail.
- **Booking detail:** panel shows job status + session link or help text if table/row missing.
