# PLAN — `confserv_booking_job`

Execute in order:

1. **Database** — Merge DDL into [confserv_create_tables.sql](../../database/confserv_create_tables.sql) and [confserv_dbdiagram.dbml](../../database/confserv_dbdiagram.dbml). See [01-database-schema.md](./01-database-schema.md).
2. **Deploy DDL** — Run the new `CREATE TABLE` block on **dev** Azure SQL (see [04-deployment.md](./04-deployment.md)).
3. **Backend** — `conference_services/booking_mirror/job/`, `api/job_routes.py`, hook in `booking_pull_sync.py`, mount router on main `routes.py`.
4. **Frontend** — Types, `bookingEventsApi` endpoints, `/internal/jobs`, booking detail panel.

Do not change existing mirror upsert semantics beyond appending **ensure job** after booking rows are written in the same pull transaction cursor scope.
