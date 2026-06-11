# ConfServ incremental DDL migrations

Apply **after** the base `[confserv]` schema exists (`confserv_create_tables.sql`). Each file is idempotent unless noted.

| Date | File | Change |
|------|------|--------|
| 2026-05-21 | `2026-05-21_cs_portal_role_landing.sql` | `cs_portal_role.landing_permission_key` + seed defaults for `admin` / `user` |
| 2026-05-21 | `2026-05-21_cs_portal_workspace_permissions.sql` | `workspace.client` / `workspace.cs` / `workspace.manage` hub RBAC |
| 2026-05-21 | `2026-05-21_external_users_notifications.sql` | `confserv_external_user`, booking/job FKs, `confserv_notification` |
| 2026-05-21 | `2026-05-21_notification_types_permissions.sql` | `confserv_notification_type` templates + notification RBAC permissions |
| 2026-05-21 | `2026-05-21_user_approvals_permissions.sql` | `cs.user_approvals` + `manage.user_approvals` portal permissions |
| 2026-05-21 | `2026-05-21_role_url_prefix.sql` | `cs_portal_role.url_prefix` for role-based URL routing |
| 2026-05-21 | `2026-05-21_seed_super_user_role.sql` | Create super-user role, grant all permissions, assign prabudevau |
| 2026-05-22 | `2026-05-22_em1_outbound_email_registry.sql` | Email columns on `confserv_notification_type` + 4 email template seeds |
| 2026-05-22 | `2026-05-22_em2_user_kind_client_contacts.sql` | `user_kind` on `confserv_external_user` + client notification types |
| 2026-05-22 | `2026-05-22_em2_clients_permission.sql` | `cs.clients` portal permission + grant to all roles |
| 2026-05-22 | `2026-05-22_em6_otp_on_booking_job.sql` | OTP columns on `confserv_booking_job` (portal verification gate) |
| 2026-05-25 | `2026-05-25_delphi_sync_run.sql` | `confserv_delphi_sync_run` — T10 Delphi pull audit (operation, params, result, user) |
| 2026-05-25 | `2026-05-25_property_catalog_merge.sql` | Catalog merge groups, members, history — or `apply_confserv_property_catalog_merge_ddl` |
| 2026-05-25 | `2026-05-25_extraction_approval_columns.sql` | T5 Phase 2 — extraction approve/reject, `target_event_id` / `target_beo_section`, job event-mapping + `source_document_text` |
| 2026-05-25 | `2026-05-25_event_item_extraction_fk.sql` | `booking_mirror_event_item.extraction_result_id` — History source panel link to extraction result |

## Apply T5 extraction approval columns (2026-05-25)

```bash
cd backend.highgate_conference_services
$K="path/to/.knowledge_confserv/database/migrations"
python scripts/run_sql_file.py "$K/2026-05-25_extraction_approval_columns.sql" --target dev
python scripts/run_sql_file.py "$K/2026-05-25_extraction_approval_columns.sql" --target prod
# Or: python manage.py apply_confserv_extraction_ddl  (same ALTERs, idempotent)
```

## Apply event item extraction FK (2026-05-25)

```bash
cd backend.highgate_conference_services
$K="path/to/.knowledge_confserv/database/migrations"
python scripts/run_sql_file.py "$K/2026-05-25_event_item_extraction_fk.sql" --target dev
python scripts/run_sql_file.py "$K/2026-05-25_event_item_extraction_fk.sql" --target prod
```

**Prod status (2026-05-25):** Applied on dev and prod.

## Verify T5 extraction columns

```sql
SELECT c.name
FROM sys.columns c
WHERE c.object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]')
  AND c.name IN (N'approved_at', N'approved_by', N'rejected_at', N'rejected_reason', N'target_event_id', N'target_beo_section')
ORDER BY c.name;

SELECT c.name
FROM sys.columns c
WHERE c.object_id = OBJECT_ID(N'[confserv].[confserv_extraction_job]')
  AND c.name IN (N'extraction_mode', N'events_mapped', N'source_document_text')
ORDER BY c.name;

SELECT c.name
FROM sys.columns c
WHERE c.object_id = OBJECT_ID(N'[confserv].[booking_mirror_event_item]')
  AND c.name = N'extraction_result_id';
```

## Apply T10 Delphi sync run (2026-05-25)

```bash
cd backend.highgate_conference_services
$K="path/to/.knowledge_confserv/database/migrations"
python scripts/run_sql_file.py "$K/2026-05-25_delphi_sync_run.sql" --target dev
python scripts/run_sql_file.py "$K/2026-05-25_delphi_sync_run.sql" --target prod
```

## Verify T10 table

```sql
SELECT TOP 5 sync_run_id, operation_key, property_id, status, started_at, finished_at
FROM [confserv].[confserv_delphi_sync_run]
ORDER BY sync_run_id DESC;
```

(Table empty until BE Phase 2 writes rows.)

## Apply all (2026-05-22 P4 batch)

```bash
cd backend.highgate_conference_services
$K="path/to/.knowledge_confserv/database/migrations"
foreach ($f in @(
  "2026-05-22_em1_outbound_email_registry.sql",
  "2026-05-22_em2_user_kind_client_contacts.sql",
  "2026-05-22_em2_clients_permission.sql",
  "2026-05-22_em6_otp_on_booking_job.sql"
)) { python scripts/run_sql_file.py "$K/$f" --target dev }
# Repeat with --target prod
```

**Prod status (2026-05-22):** All four P4 scripts applied on prod. Also run `python manage.py apply_confserv_table_view_ddl` if booking column editor shows 0 of 0.

## Verify P4 email templates

```sql
SELECT type_key, channel, is_enabled, requires_otp
FROM [confserv].[confserv_notification_type]
WHERE type_key LIKE 'email_%'
ORDER BY type_key;
```

Expected: `email_initiate_client`, `email_welcome_client_contact`, `email_welcome_external_owner`, `email_welcome_portal_user` with `channel` = `email` or `both`.

## Apply all (2026-05-21 batch)

```bash
cd backend.highgate_conference_services
$K="path/to/.knowledge_confserv/database/migrations"
foreach ($f in @(
  "2026-05-21_cs_portal_role_landing.sql",
  "2026-05-21_cs_portal_workspace_permissions.sql",
  "2026-05-21_external_users_notifications.sql",
  "2026-05-21_notification_types_permissions.sql",
  "2026-05-21_user_approvals_permissions.sql"
)) { python scripts/run_sql_file.py "$K/$f" --target dev }
# Repeat with --target prod (PROD password in .env)
```

## Apply (dev or prod)

From `backend.highgate_conference_services`:

```bash
# Dev (active block in .env)
python scripts/run_sql_file.py "<path-to-knowledge>/database/migrations/2026-05-21_cs_portal_role_landing.sql"

# Prod (uses prod DB block from .env — comment Dev, uncomment Prod first)
python scripts/run_sql_file.py "<path-to-knowledge>/database/migrations/2026-05-21_cs_portal_role_landing.sql" --target prod
```

Or pass `--target dev` explicitly. Restart backend after apply.

## Verify

```sql
SELECT portal_role_id, name, landing_permission_key
FROM [confserv].[cs_portal_role]
ORDER BY portal_role_id;
```

Expected: `admin` → `manage.bookings`, `user` → `cs.bookings`.
