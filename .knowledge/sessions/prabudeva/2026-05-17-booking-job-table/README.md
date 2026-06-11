# Booking job table (`confserv_booking_job`)

**Session:** 2026-05-17 · Prabudeva

One ConfServ **processing** row per mirrored booking (`booking_mirror_booking`): status lifecycle + optional client **session link**. Seeded as **PENDING** when Delphi booking pull completes.

## Docs in this folder

| File | Content |
|------|---------|
| [PLAN.md](./PLAN.md) | Phased rollout order |
| [01-database-schema.md](./01-database-schema.md) | DDL, DBML, constraints |
| [02-backend-implementation.md](./02-backend-implementation.md) | `job/` module, API, pull hook |
| [03-frontend-implementation.md](./03-frontend-implementation.md) | Types, RTK Query, `/internal/jobs` |
| [04-deployment.md](./04-deployment.md) | Apply DDL to dev Azure SQL |

## Quick reference

- **Table:** `[confserv].[confserv_booking_job]`
- **Statuses:** `PENDING`, `INITIATED`, `ENGAGED`, `URGENT`, `FAILED`
- **API (under `/api/booking-events`):** `GET /jobs`, `GET /jobs/{id}`, `GET /bookings/{bookingId}/job` (auto-creates PENDING), `PATCH /jobs/{id}`, `GET /jobs/queue` (enriched)
- **Operational inbox:** see [`2026-05-17-confserv-inbox-queue`](../2026-05-17-confserv-inbox-queue/README.md)
