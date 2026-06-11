# 02 — Backend implementation

## Layout (modular)

```
conference_services/booking_mirror/
  job/
    __init__.py          # re-exports ensure_booking_jobs_for_mirror_booking_ids
    constants.py         # BOOKING_JOB_STATUSES
    persistence.py       # SQL ensure / list / get / patch
  api/
    job_schemas.py       # BookingJobOut, BookingJobPatchIn
    job_routes.py        # GET/PATCH routes (Router)
    routes.py            # router.add_router("", job_routes.router)
```

## Pull sync hook

In **`backend.highgate_conference_services`**, `conference_services/booking_mirror/delphi_workbook_sync/booking_pull_sync.py`: after events are inserted in the first `with connection.cursor()` block, call:

`ensure_booking_jobs_for_mirror_booking_ids(cs, list(dict.fromkeys(booking_sf_to_pk.values())))`

## Persistence constant

`conference_services/booking_mirror/persistence/tables.py` — `T_BOOKING_JOB`

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/jobs` | List jobs; query `status`, `property_id` |
| GET | `/jobs/{id}` | Single job |
| GET | `/bookings/{bookingId}/job` | Job by mirror booking PK |
| PATCH | `/jobs/{id}` | Body: optional `status`, `session_link` (at least one required) |

All use existing `Auth()`.
