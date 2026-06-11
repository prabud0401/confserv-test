# ConfServ `[confserv]` SQL (minimal)

Two hand-maintained files for **documentation and greenfield setups**. They describe only the unmanaged **`[confserv]`** tables used by the slim backend (`user.models.Users`, `user.portal_access.*`).

| File | Purpose |
|------|--------|
| **`confserv_create_tables.sql`** | Creates schema **`[confserv]`** + all **`[confserv].[...]`** portal/auth tables aligned with unmanaged Django models, dbo **`rlm_delphi_field_mapping`**, **`booking_mirror_*`** mirror tables, and **`confserv_booking_job`** (processing row per booking). |
| **`confserv_seed_data.sql`** | Tiny baseline: region, property, portal roles (**`admin`** / **`user`** + `landing_permission_key`), sample users + portal allow-list rows |
| **`migrations/`** | Incremental DDL for existing dev/prod DBs — see [`migrations/README.md`](migrations/README.md) |

**Recommended order on an empty logical database** (verified prod greenfield 2026-05-21):

1. Create the database / logins (Azure Portal or DBA scripts).
2. Run **`confserv_create_tables.sql`** in SSMS / Azure Data Studio (or `backend/scripts/run_sql_file.py`).
3. From **`backend.highgate_conference_services`**: `python manage.py migrate` → creates Django objects under **`[dbo]`** (sessions, JWT blacklist, admin log FK to `[confserv].[users]`, …).
   - If `token_blacklist.0008` fails: drop `UQ__token_bl__CB3C9E16F60909C0` on `token_blacklist_blacklistedtoken`, re-run migrate.
4. Run **`confserv_seed_data.sql`**.

**Do not** run `migrate` before `confserv_create_tables.sql` on a fresh DB — `admin.0001` needs `[confserv].[users]`.

Alternatively, if `[confserv]` already matches this DDL, apply only **`confserv_seed_data.sql`** on a copy with care (identity / duplicate keys).

**No exporter script** ships here anymore; refresh these files manually when schema changes land in Django (`user` migrations / `portal_access.py`).

**Table view preferences** (`confserv_table_view`, `confserv_table_view_column`, `confserv_user_table_preference`): after updating DDL here, run from backend:

```bash
python manage.py apply_confserv_table_view_ddl
```

**Portal permissions** (`cs_portal_permission`, `cs_portal_role_permission`): after updating seed here, run from backend:

```bash
python manage.py seed_portal_permissions
python manage.py seed_portal_roles
```

**Incremental schema** (existing Azure SQL dev/prod): run scripts under **`migrations/`** on **both** environments — e.g. 2026-05-21 `landing_permission_key` on `cs_portal_role` (Roles & access UI). See [`migrations/README.md`](migrations/README.md).

### P4 Email Identity migrations (2026-05-22)

Run on **both dev and prod** in order:

1. `2026-05-22_em1_outbound_email_registry.sql` — adds `channel`, `subject_template`, `body_html_template`, `body_text_template`, `reply_to`, `requires_session_link`, `requires_otp` to `confserv_notification_type`; seeds 4 email template rows.
2. `2026-05-22_em2_user_kind_client_contacts.sql` — adds `user_kind` to `confserv_external_user`; seeds `client_pending_review` and `client_email_missing` notification types.
3. `2026-05-22_em2_clients_permission.sql` — adds `cs.clients` portal permission and grants it to all existing roles.
4. `2026-05-22_em6_otp_on_booking_job.sql` — adds `otp_code`, `otp_expires_at`, `otp_attempts`, `otp_verified` to `confserv_booking_job`.

All scripts are idempotent (column guards / `NOT EXISTS` checks).

### T5 AI extraction Phase 2 (2026-05-25)

Run on **both dev and prod**:

- `2026-05-25_extraction_approval_columns.sql` — approve/reject columns on `confserv_extraction_result`; `extraction_mode`, event-mapping fields, `source_document_text` on `confserv_extraction_job`.

Or from backend: `python manage.py apply_confserv_extraction_ddl` (includes base tables + same ALTERs).
