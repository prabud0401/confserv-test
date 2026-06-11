# ConfServ — Database Migration Runbook

**Audience:** Developers
**Database:** Azure SQL (SQL Server) — `[confserv]` schema + `dbo` (Django)
**Last updated:** 2026-06-02

There are two types of migrations in ConfServ:
1. **Django ORM migrations** — manage the `user` app tables (Django auth, portal access). Run with `manage.py migrate`.
2. **Manual SQL migrations** — manage `[confserv]` mirror/domain tables. Run by executing `.sql` files directly.

---

## Django ORM Migrations

### When to run
- After pulling new backend code that includes new Django migration files
- After creating new models in the `user` app
- On initial setup of a new environment

### How to run

```bash
cd backend.highgate_conference_services
# Activate venv
.venv\Scripts\activate

# Preview what will run
python manage.py showmigrations

# Run migrations
python manage.py migrate

# Output should show: [X] app_name.0001_... (applied)
```

### Django migration files location
```
user/migrations/
    0001_initial.py
    0002_...
    ...
```

### Creating new Django migrations
```bash
# After editing models.py in the user app
python manage.py makemigrations user
python manage.py migrate
```

> **Note:** Never run `makemigrations` for the `conference_services` app — its tables are managed by raw SQL scripts, not Django ORM.

---

## Manual SQL Migrations (`[confserv]` schema)

### Where migration scripts live
```
backend.highgate_conference_services/
  database/
    migrations/
      2026-06-03_admin_bookings_column_order.sql
      2026-05-xx_<description>.sql
      ...
    confserv_create_tables.sql     # Full DDL — create all tables from scratch
    confserv_seed_data.sql         # Seed data for dev/demo
```

### When to run
- After merging code that includes a new `.sql` file in `database/migrations/`
- After any schema change to `[confserv]` tables
- Never auto-run — always review the SQL before executing

### How to run on Azure SQL

**Option 1 — Azure Data Studio (recommended)**
1. Connect to the Azure SQL server with your credentials
2. Open the `.sql` file
3. Review the SQL — confirm it targets `[confserv]` schema
4. Execute (F5 or Run)
5. Check output for errors

**Option 2 — sqlcmd**
```bash
sqlcmd -S <server>.database.windows.net \
       -d sqldb-highgate-conf-serv-dev \
       -U <username> -P <password> \
       -i database/migrations/2026-06-03_admin_bookings_column_order.sql
```

**Option 3 — Django shell (raw SQL)**
```python
from django.db import connection
with connection.cursor() as cursor:
    cursor.execute(open('database/migrations/2026-06-03_...sql').read())
```

### Firewall requirement
Your dev machine IP must be whitelisted in Azure SQL → Networking. Error `40615` = your IP is blocked.

---

## Creating a New SQL Migration

When making schema changes to `[confserv]` tables:

1. **Write the migration** — create a new file:
   ```
   database/migrations/YYYY-MM-DD_<short-description>.sql
   ```

2. **Follow this format:**
   ```sql
   -- Migration: YYYY-MM-DD_<description>
   -- Description: What this migration does
   -- Affected tables: [confserv].[table_name]

   -- Make changes idempotent where possible
   IF NOT EXISTS (
       SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = 'confserv'
       AND TABLE_NAME = 'confserv_table_view_column'
       AND COLUMN_NAME = 'new_column'
   )
   BEGIN
       ALTER TABLE [confserv].[confserv_table_view_column]
       ADD new_column NVARCHAR(100) NULL;
   END
   ```

3. **Test on dev** — run on the dev Azure SQL instance first

4. **Apply to production** — run on prod after code is deployed

5. **Document in session log** — note the migration in the session's README

---

## Migration History Reference

| Date | File | Description |
|------|------|-------------|
| 2026-06-03 | `2026-06-03_admin_bookings_column_order.sql` | Reorder admin.bookings default column sort_order; set arrival, departure, booking as first visible columns |
| (earlier) | `confserv_create_tables.sql` | Full DDL for all `[confserv]` tables — run once on new environment |

For the full list: check `database/migrations/` in the backend repo and session logs under `sessions/prabudeva/`.

---

## Recreating the Full Schema (New Environment)

To set up `[confserv]` tables from scratch on a new Azure SQL database:

```bash
# 1. Run Django migrations first (creates auth/user tables in dbo)
python manage.py migrate

# 2. Run the full DDL script
sqlcmd -S <server>.database.windows.net -d <db> -U <user> -P <pass> \
       -i database/confserv_create_tables.sql

# 3. Run all migration scripts in date order
for sql in database/migrations/*.sql; do
    sqlcmd ... -i "$sql"
done

# 4. Seed demo data (optional)
sqlcmd ... -i database/confserv_seed_data.sql

# 5. Or use Django management command for seed
python manage.py seed_conference_sample_data
```

---

## Checking Migration Status

```sql
-- Check which migrations Django has applied
SELECT app, name, applied
FROM [dbo].[django_migrations]
ORDER BY applied DESC

-- Check [confserv] tables exist
SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'confserv'
ORDER BY TABLE_NAME

-- Check column exists (useful after running a migration)
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'confserv'
AND TABLE_NAME = 'confserv_table_view_column'
ORDER BY ORDINAL_POSITION
```

---

## Rolling Back

Django ORM migrations support rollback:
```bash
python manage.py migrate user 0003  # Roll back to migration 0003
```

Manual SQL migrations have **no automatic rollback**. Write a reverse migration manually if needed. Always test rollback scripts on dev before applying to prod.

---

## Production Checklist

Before running any migration on production:

- [ ] Test on dev environment first
- [ ] Backup the affected tables (or snapshot the database)
- [ ] Review the SQL — confirm it is idempotent
- [ ] Run during low-traffic window (early morning UTC)
- [ ] Monitor for errors after execution
- [ ] Update the migration history table above
- [ ] Notify team in the session log

---

## Related docs

- [Backend Django Structure](./backend-django-structure.md) — where migration files live
- [Dev Setup Guide](./dev-setup-guide.md) — initial setup including migrations
- [Env Vars Reference](./env-vars-reference.md) — Azure SQL connection vars
