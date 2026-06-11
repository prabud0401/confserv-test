# ConfServ — Backend Django App Structure

**Repo:** `backend.highgate_conference_services`
**Tech:** Python 3.11 · Django 5 · Django Ninja · Azure SQL (mssql-django) · MSAL
**Last updated:** 2026-06-02

---

## Overview

The backend is a **thin Django API** — it handles authentication, user/role management, and the Delphi booking mirror. BEO domain logic (AI extraction, PDF generation) lives in the separate automation repo.

### What it does
- SSO login via Microsoft MSAL + JWT tokens for API calls
- Booking mirror: pulls and exposes Delphi booking/event data
- Initiation: generates session tokens, sends portal invite emails via Graph API
- Client portal API: all `/portal/{token}/` routes for client submissions
- Property and catalog management
- User/role/permission management
- Table view column config

---

## Repository Layout

```
backend.highgate_conference_services/
│
├── backend/                          # Django project package
│   ├── settings.py                   # All settings — DB, auth, CORS, MSAL, Key Vault
│   ├── urls.py                       # URL config — mounts /api/ (Ninja) + /api/auth/ (MSAL)
│   ├── api.py                        # Django Ninja API root — mounts all routers
│   ├── auth.py                       # JWT Auth class for Ninja (Auth())
│   ├── kv_client.py                  # Azure Key Vault secret resolver
│   ├── wsgi.py / asgi.py             # WSGI/ASGI entry points
│   └── ...
│
├── conference_services/              # CS domain apps
│   ├── booking_mirror/               # Main app — Delphi mirror + portal API
│   │   ├── api/                      # Django Ninja routers
│   │   │   ├── routes.py             # Booking, event, event-item, property routes
│   │   │   ├── job_routes.py         # Booking job / initiation routes
│   │   │   ├── email_routes.py       # Email send + portal session email routes
│   │   │   ├── extraction_routes.py  # Document upload + AI extraction + portal item routes
│   │   │   ├── catalog_merge_routes.py
│   │   │   ├── catalog_portal_config_routes.py
│   │   │   ├── notifications_routes.py
│   │   │   └── schemas.py / job_schemas.py / extraction_schemas.py / email_schemas.py
│   │   │
│   │   ├── persistence/              # All raw SQL — no Django ORM
│   │   │   ├── tables.py             # Table name constants ([confserv].table_name)
│   │   │   ├── mirror_writes.py      # Upsert booking/event/item rows
│   │   │   ├── relations.py          # FK/join queries
│   │   │   ├── changelog_persistence.py
│   │   │   ├── extraction_persistence.py
│   │   │   ├── external_user_sync.py
│   │   │   ├── notifications_persistence.py
│   │   │   └── sql_batches.py        # Bulk delete helpers
│   │   │
│   │   ├── sync/                     # Delphi → mirror sync orchestration
│   │   ├── delphi/                   # Delphi API client + SOQL queries
│   │   ├── delphi_workbook_sync/     # Sync from Delphi AI workbook (Excel)
│   │   ├── extraction/               # Extraction job management + bridge to automation
│   │   ├── job/                      # Booking job workflow logic
│   │   ├── normalize/                # Data normalization helpers
│   │   ├── specs/                    # Field specs + mirrored field definitions
│   │   ├── data/                     # Data constants / lookup tables
│   │   ├── config/                   # App-level config
│   │   ├── catalog_portal_config/    # Catalog visibility / section ordering
│   │   └── management/               # Django management commands
│   │
│   ├── internal_ddl/                 # Internal DDL browser API
│   │   └── api.py
│   │
│   ├── rlm_delphi/                   # Delphi field mapping settings API
│   │   └── api.py
│   │
│   └── table_views/                  # Table view column config API
│       └── api.py
│
├── user/                             # Authentication + user management
│   ├── models.py                     # Django User model extensions
│   ├── api.py                        # User, role, permission, portal access routes
│   ├── msal_views.py                 # MSAL SSO views (/api/auth/login/, /api/auth/callback/)
│   ├── portal_access.py              # PortalUserAccess, PortalRole, PortalPermission models
│   ├── portal_permissions.py         # Permission enforcement helpers
│   ├── external_users_api.py         # External (client) user management
│   ├── external_users_persistence.py
│   ├── welcome_email.py              # Staff welcome email sender
│   ├── notification_types_api.py
│   └── management/                   # Management commands (create_staff_user, etc.)
│
├── manage.py                         # Django management entry point
├── requirements.txt
├── Dockerfile
└── azure-pipelines.yml               # CI: install + django check
```

---

## Key Design Decisions

### Raw SQL, no Django ORM for mirror tables
All booking mirror tables (`[confserv].*`) are **unmanaged** — no Django migrations control them. They are created and maintained via separate SQL scripts (see `database/migrations/`). The `persistence/` layer uses raw `cursor.execute()` calls with parameterized queries.

**Why:** The mirror tables are synced from Delphi and have complex upsert logic. Django migrations would conflict with the SQL-managed DDL. Only the `user` app uses Django ORM + Django migrations.

### `[confserv]` schema
All ConfServ tables live in the `[confserv]` SQL schema (not `dbo`). Table names follow the pattern `[confserv].[table_name]`. Django contrib tables (`auth_*`, `django_*`) live in `dbo`.

### Django Ninja for API
All HTTP endpoints use Django Ninja (not Django REST Framework). Router files export a `router` object that is mounted in `backend/api.py`. Schemas use Pydantic BaseModel (`ninja.Schema`).

### Auth class
`backend/auth.py` defines `Auth()` — a Ninja JWT auth class. Endpoints decorated with `auth=Auth()` require a valid JWT Bearer token. Client portal endpoints use `auth=None`.

### Key Vault secret resolution
`settings.py` uses `_resolve_env_or_keyvault_secret()` — if an env var starts with `kv://`, it is resolved from Azure Key Vault at startup. This is how SSO credentials are injected in production without plain-text `.env` files.

---

## Django Management Commands

| Command | Description |
|---------|-------------|
| `python manage.py migrate` | Run Django ORM migrations (user app only) |
| `python manage.py seed_conference_sample_data` | Load demo bookings/events/items for dev/demo |
| `python manage.py prune_conf_serv_domain --dry-run` | Preview removal of legacy `conf_serv_*` tables |
| `python manage.py prune_conf_serv_domain --yes` | Remove legacy domain tables |
| `python manage.py check` | Validate Django config (used in CI) |
| `python manage.py runserver 0.0.0.0:8010` | Start dev server on port 8010 |

---

## Adding a New API Endpoint

1. Decide which router it belongs to (booking mirror, user, table-views, etc.)
2. Create or find the route file in `conference_services/booking_mirror/api/` or `user/api.py`
3. Define input schema (Pydantic) in the corresponding `schemas.py` file
4. Add the route function decorated with `@router.get/post/patch/delete()`
5. Write the persistence query in `persistence/` using raw SQL
6. Test locally: `python manage.py runserver` then hit `/api/docs` for Swagger UI

---

## Related docs

- [API Endpoint Reference](./api-endpoint-reference.md) — all routes
- [Dev Setup Guide](./dev-setup-guide.md) — how to run locally
- [Env Vars Reference](./env-vars-reference.md) — all `.env` keys
- [Database Migration Runbook](./db-migration-runbook.md) — running SQL migrations
