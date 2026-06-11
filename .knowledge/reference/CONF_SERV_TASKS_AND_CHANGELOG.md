# ConfServ — Task inventory, migration changelog, and schema reference

> **Purpose:** Single reference for MVP/planned tasks, sequential `conf_serv` migration changes, and where to find the full SQL DDL.  
> **Sources:** `../sessions/prabudeva/2026-04-09_mvp-v1-bulletproof-build/session-notes.md`, SharePoint `todo.md`, onboarding status.

---

## 1. Full database DDL (all tables and columns)

| Artifact | Description |
|----------|-------------|
| **`conf_serv_schema_current.sql`** (this folder) | SQLite `CREATE TABLE` / index statements after `manage.py migrate`, including **Django contrib** (`auth_*`, `django_*`, `django_session`) and **`conf_serv_*`**. |

Regenerate (from `backend.highgate_conference_services/`):

```powershell
$env:DB_ENGINE="sqlite"
python manage.py migrate
python scripts/dump_sqlite_schema.py
```

**Azure SQL note:** Types and defaults may differ slightly from SQLite; use this file as a **logical** schema reference, not a drop-in MSSQL script.

---

## 2. `conf_serv` migrations — one-by-one changes

| Migration | Summary |
|-----------|---------|
| **0001_initial** | Creates core domain: `ConfServEvent`, `ConfServSubmission`, `ConfServRevision`, `ConfServFieldApproval`, `ConfServMenuSelection`, `ConfServAVSelection`, `ConfServSetupSelection`, `ConfServUploadedDocument`, `ConfServAuditLog`, `ConfServEmailLog`, `ConfServPortalLink`, `ConfServHotelBranding`, `ConfServHotelMenu`; indexes on events, submissions, hotel codes, etc. |
| **0002_confservinboundemail** | Adds `ConfServInboundEmail` (Graph message id, extraction, links to event/submission). |
| **0003_confservauditlog_change_reason_and_more** | `ConfServAuditLog`: `change_reason`, `reference_email_id` FK to inbound email; links email log to inbound email. |
| **0004_job_tracker_models** | Adds `ConfServJob`, `ConfServJobLog` and indexes for status, hotel, priority, activity, errors. |
| **0005_portal_link_max_uses** | `ConfServPortalLink.max_uses`. |
| **0006_field_ownership** | New model `ConfServFieldOwnership` (field, label, owner, section). |
| **0007_selection_model_delphi_fields** | Rich Delphi-aligned fields on menu / AV / setup selections (e.g. `rich_description`, `unit_price`, `beo_section`, `routing`, …). |
| **0008_job_blob_base_path** | `ConfServJob.blob_base_path`. |
| **0009_internal_management** | `ConfServRegion`, `ConfServProperty`, `ConfServInternalUser`, `ConfServAccessRule`, `ConfServSystemConfig`, `ConfServServiceHealth`; M2M internal user ↔ properties; `ConfServProperty.region` FK. |
| **0010_property_fk_wiring** | FKs from `ConfServEvent`, `ConfServHotelBranding` (OneToOne), `ConfServHotelMenu`, `ConfServJob` → `ConfServProperty`. |

---

## 3. Backend task groups (MVP plan — IDs)

### B1 — Delphi integration service

| ID | Task |
|----|------|
| B1.1 | `delphi_client.py` — OAuth2 to Salesforce |
| B1.2 | SOQL query builder for Delphi objects |
| B1.3 | `GET /api/delphi/contracts/{hotel_code}` |
| B1.4 | `GET /api/delphi/beo-options/{hotel_code}` |
| B1.5 | `GET /api/delphi/booking/{booking_id}` |
| B1.6 | `GET /api/delphi/menus/{hotel_code}` |
| B1.7 | Per-hotel caching (TTL) |
| B1.8 | Tests: auth, timeout, cache |

### B2 — Real LLM extraction

| ID | Task |
|----|------|
| B2.1 | OpenAI key + real PDF verification |
| B2.2 | Prompt tuning vs BEO samples |
| B2.3 | Confidence scoring / flagging |
| B2.4 | Correction history model + logging |
| B2.5 | Debating-agent prep |
| B2.6 | Wire `ConfServUploadedDocument` to extraction API |
| B2.7 | Extraction tests |

### B3 — Email system

| ID | Task |
|----|------|
| B3.1 | `poll_emails` with real Graph |
| B3.2 | `ingest-email` + Graph message IDs |
| B3.3 | `GET /api/portal/email-thread/{event_id}` |
| B3.4 | AI change extraction from email body |
| B3.5 | `POST /api/portal/apply-changes/{submission_id}` |
| B3.6 | Email ingestion / threading / apply tests |

### B4 — Database and schema

| ID | Task |
|----|------|
| B4.1 | `hotel_code` scoping across models |
| B4.2 | Wire selection models to APIs |
| B4.3 | Field ownership metadata migration |
| B4.4 | Seed data (Hotel Bardo / Delphi shape) |
| B4.5 | Django admin registration |
| B4.6 | Multi-hotel isolation + migration tests |

### B5 — Security and portal

| ID | Task |
|----|------|
| B5.1 | Token expiry in `portal_service` |
| B5.2 | Max-use on portal links |
| B5.3 | Read-only after event date |
| B5.4 | Rate limiting (portal + extraction) |
| B5.5 | CORS review |
| B5.6 | Security tests (expiry, max-use, read-only) |

---

## 4. Frontend task groups (MVP plan — IDs)

### F1 — 3:1 layout

F1.1–F1.7: `SplitPaneLayout`, `SourceDocPanel`, `EmailThreadPanel`, refactors for Client/Admin, responsive, tests.

### F2 — Delphi-driven BEO input

F2.1–F2.14: RTK endpoints, types, BEO section components, ownership logic, replace hardcoded options, tests.

### F3 — Shared components wired

F3.1–F3.8: Version history, comms, uploads, preview modal, suggestions, timeline, mocks, tests.

### F4 — BEO preview redesign

F4.1–F4.6: Delphi layout, dynamic sections, print CSS, sticky actions, DRAFT watermark, tests.

### F5 — Mock-to-real and polish

F5.1–F5.8: `VITE_USE_MOCKS`, extraction hooks, dashboard navigation, loading/error states, i18n, a11y, tests.

### F6 — Hotel branding

F6.1–F6.4: Branding API, theme provider, logo/colors, tests.

### Job Tracker (frontend)

| ID | Deliverable |
|----|-------------|
| JOB-1 | Types (Job, JobLog, JobStats, actions, statuses) |
| JOB-2 | Mock jobs + logs |
| JOB-3 | Mock hooks + RTK job endpoints |
| JOB-4 | Jobs dashboard `/admin/jobs` |
| JOB-5 | Job detail (logs, resolve, retry) |
| JOB-6 | Route + nav from admin dashboard |

---

## 5. Integration and quality (I1 / I2)

### I1 — End-to-end and non-functional

I1.1–I1.6: Full flows (form + upload paths), email-change flow, cross-browser, performance budgets.

### I2 — Security hardening

I2.1–I2.4: Token expiry UX, XSS audit, CSRF on mutations, CSP headers.

---

## 6. Product / backlog items (not all MVP-complete)

From SharePoint `Conf Serv/todo.md` **Pending — Future enhancements**:

- Delphi API integration (read/write contract data) — production validation
- Microsoft Graph email — end-to-end beyond stub
- Azure Data Lake Storage for document uploads
- AI document extraction for agendas (full pipeline hardening)
- WebSocket real-time updates (client/admin)

From onboarding **April 2026**: E2E testing in progress, deployment pending, Delphi sandbox access, Graph email E2E, automation repo for contract pull not yet created.

---

## 7. ConfServ app tables (quick map)

Django model → DB table (`conf_serv_*`):

| Model | Table |
|-------|--------|
| ConfServEvent | `conf_serv_event` |
| ConfServSubmission | `conf_serv_submission` |
| ConfServRevision | `conf_serv_revision` |
| ConfServFieldApproval | `conf_serv_field_approval` |
| ConfServMenuSelection | `conf_serv_menu_selection` |
| ConfServAVSelection | `conf_serv_av_selection` |
| ConfServSetupSelection | `conf_serv_setup_selection` |
| ConfServUploadedDocument | `conf_serv_uploaded_document` |
| ConfServAuditLog | `conf_serv_audit_log` |
| ConfServEmailLog | `conf_serv_email_log` |
| ConfServInboundEmail | `conf_serv_inbound_email` |
| ConfServPortalLink | `conf_serv_portal_link` |
| ConfServHotelBranding | `conf_serv_hotel_branding` |
| ConfServHotelMenu | `conf_serv_hotel_menu` |
| ConfServJob | `conf_serv_job` |
| ConfServJobLog | `conf_serv_job_log` |
| ConfServFieldOwnership | `conf_serv_field_ownership` |
| ConfServRegion | `conf_serv_region` |
| ConfServProperty | `conf_serv_property` |
| ConfServInternalUser | `conf_serv_internal_user` |
| M2M User↔Property | `conf_serv_internal_user_properties` |
| ConfServAccessRule | `conf_serv_access_rule` |
| ConfServSystemConfig | `conf_serv_system_config` |
| ConfServServiceHealth | `conf_serv_service_health` |

See **`conf_serv_schema_current.sql`** in this folder for every column, index, and FK.
