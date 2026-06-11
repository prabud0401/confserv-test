# 01 — Database schema

## Table `[confserv].[confserv_booking_job]`

- `id` BIGINT IDENTITY PK  
- `mirror_booking_id` BIGINT NOT NULL UNIQUE → FK `booking_mirror_booking(id)`  
- `status` NVARCHAR(20) NOT NULL DEFAULT `PENDING` — CHECK in (`PENDING`, `INITIATED`, `ENGAGED`, `URGENT`, `FAILED`)  
- `session_link` NVARCHAR(500) NULL — client portal URL (future tokenized links)  
- `created_at` / `updated_at` DATETIME2 UTC default  

Index: `IX_cbj_status` on `status`.

## Files updated

- [database/confserv_create_tables.sql](../../database/confserv_create_tables.sql) — idempotent `IF OBJECT_ID … CREATE TABLE`
- [database/confserv_dbdiagram.dbml](../../database/confserv_dbdiagram.dbml) — `confserv_booking_job` + `delphi_booking_mirror` group

## Seed

No seed rows required; rows appear when Delphi **booking pull** runs (or can be inserted manually for testing).
