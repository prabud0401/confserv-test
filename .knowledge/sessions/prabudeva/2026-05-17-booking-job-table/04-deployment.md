# 04 — Deployment (dev database)

## Apply DDL (recommended)

From **`backend.highgate_conference_services`** (uses `.env` DB credentials):

```bash
python manage.py apply_confserv_booking_job_ddl
```

Idempotent: safe to re-run. Requires **Microsoft SQL** backend (`mssql-django`).

## Apply DDL manually (SSMS / Azure Data Studio)

1. Open **Azure SQL** dev database (`sqldb-highgate-conf-serv-dev` — see [PROJECT_REFERENCE.md](../../PROJECT_REFERENCE.md)).
2. Execute only the **`confserv_booking_job`** block from [confserv_create_tables.sql](../../database/confserv_create_tables.sql) (from `-- ── ConfServ booking job` through the `IX_cbj_status` index).
3. Verify:
   ```sql
   SELECT TOP 5 * FROM [confserv].[confserv_booking_job];
   ```

## Smoke test

1. Run backend with valid `.env` DB + Delphi credentials.
2. Internal UI: run **Pull from Delphi** for a date range (or booking name).
3. Confirm new rows in `confserv_booking_job` with `status = PENDING` for each affected `mirror_booking_id`.
4. Open `/internal/jobs` and a booking detail page — job panel should load.

## Rollback

```sql
DROP INDEX IF EXISTS [IX_cbj_status] ON [confserv].[confserv_booking_job];
DROP TABLE IF EXISTS [confserv].[confserv_booking_job];
```

(Only if no dependent code in production expects the table.)
