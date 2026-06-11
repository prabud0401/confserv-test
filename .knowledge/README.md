# .knowledge/ — ConfServ Knowledge Base

This folder is the **only** ConfServ knowledge base in the monorepo (a duplicate **`ConfServ/.knowledge`** at the workspace root was removed). It holds AI context, meeting records, session logs, schema/task extras under **`reference/`**, architectural notes, and SharePoint-synced material.

**Agent development specs (2026-06):** Self-contained SRS + Miro flow for Hotel Bardo Event Portal live in **`requirements/`** here and in **`D:\BlueOcean main\ConfServ\backend.highgate_conference_services\requirements\`** (`SRS_Hotel_Bardo_Event_Portal.md`, `MIRO_FLOW_Hotel_Bardo_Event_Portal.md`). See **`requirements/AGENT_SRS_README.md`**.

**Session logs** live only under **`sessions/<username>/YYYY-MM-DD_topic/`** (e.g. **`sessions/prabudeva/…`**). Do not add new folders directly under `sessions/`. See **`sessions/README.md`** for the team rule and why.

**Maintenance policy:** [`rules/README.md`](rules/README.md) and **[`rules/knowledge-handbook.md`](rules/knowledge-handbook.md)** — layout, naming, sessions, security, and **AI/agent** behavior (same shared prompt files as Engineering / Vermost).

## Portal stack handoff (2026-05-14)

For the **slimmed login + portal user/access** backend, **Portal v3** design-screen routing on the frontend, CI smoke tests, local dev ports/proxy, and the MSSQL **`prune_conf_serv_domain`** command, read **`highgate-confserv-portal/summary.md`** and atomic facts in **`highgate-confserv-portal/items.yaml`**.

**Frontend hub + admin mock (2026-05-17):** **`sessions/prabudeva/2026-05-17-frontend-hub-admin-portal-mock/README.md`** — post-auth **`/confserv`** hub; conserv-portal–style admin mock under **`/admin`** (workspace, initiate, empty states); **`frontend.highgate_conference_services`** `dev` commit **`bf58325`**. SharePoint changelog: **`sharepoint/Conf Serv/frontend-CHANGELOG.md`**.

**CS Property settings + portal shell (2026-05-20):** **`sessions/prabudeva/2026-05-20_cs-property-settings-delphi-sync/SESSION.md`** — Settings → **Property**; **Delphi sync** tab; compact sidebar; PRs **!5352** (FE) / **!5353** (BE) **dev→main**. Docs: **`docs/cs-settings-property.md`**, **`docs/delphi-sync-catalogue.md`**, **`docs/cs-portal-shell.md`**.

**Portal streamline (2026-05-21):** **`sessions/prabudeva/2026-05-21-portal-streamline/SESSION.md`** — role **`url_prefix`** + `/:prefix/*` routes; unified **`CsBookingsTable`**; Settings nav (Properties, Delphi, Users, DB Tables); header filters/breadcrumbs; blank-page fix. Doc: **`docs/cs-staff-portal-routes.md`**. Release: merge **`feat/cs-coming-soon-nav` → `dev`**, PR **`dev` → `main`**. Meeting: **`meetings/2026-05-21_conf-serv-internal-daily/`**.

**UX audit Sprint 1 + 3 (2026-05-22, merged main):** **`sessions/prabudeva/2026-05-22-ux-audit-enhancement-plan/`** — audit fixes + Sprint 3 workflow (Initiate/Defer/Assign, workspace stepper, filters). **PRs #5403 (FE) / #5404 (BE)**. Session: **`sessions/prabudeva/2026-05-22-sprint-1-3-merge/SESSION.md`**. Log: **`IMPLEMENTATION_LOG.md`**.

**P4 Email identities (2026-05-22, complete):** EM-1…EM-6 — outbound email registry, **Clients** + **CS** nav, welcome emails, initiate template send, OTP portal gate, security hardening. **Doc:** **`docs/cs-external-users-and-email.md`**. Session: **`sessions/prabudeva/2026-05-22-p4-email-identities-shipped/SESSION.md`**. SQL: **`database/migrations/2026-05-22_em*.sql`**.

**Portal communication & link recovery (2026-06-10, task created):** Task branch **`feature/portal-communication-flow`** — detailed requirements and flowcharts outlining coexisting channels (system email, in-portal compose, inbound email webhook, live chat, support tickets, SMS forwarding) and expired link recovery paths. **Doc:** **`requirements/backend/portal-communication-flow/requirements.md`**.

**Portal frontend prototype spec (2026-06-12, task created):** Task branch **`feature/portal-prototype-specification`** — complete SRS-style specifications, screen-by-screen layouts, and copy-paste-ready JSON mock data for building the end-to-end frontend prototype using Firebase. **Doc:** **`requirements/frontend/portal-prototype-specification/requirements.md`**.

## Project Context

**ConfServ** — BEO (Banquet Event Order) portal for Highgate hotels. Customers access a multi-step portal to review contract details, configure event requirements (room setup, catering, beverages, AV), and generate/submit BEO documents. An admin portal allows hotel staff to manage events, send invitations, track submissions with field-level approval, and push approved data to **Amadeus Delphi CRM**.

| Resource | Value |
|----------|-------|
| **Slug** | `cs` |
| **Monorepo** | `D:\BlueOcean main\ConfServ` |
| **This folder** | `...\backend.highgate_conference_services\.knowledge\` |

### Snapshot — **2026-04-29** (living doc; refresh after major merges)

| Topic | Summary |
|-------|---------|
| **BEO hub** | **`ConfServBEOOrder`** / **`ConfServOrderLog`** replace legacy **`ConfServJob`**; API **`/api/beo-orders/`** (Ninja router **`beo_orders.py`**); Django migration **`0015_beo_order`**; extend **`Event`** statuses for full workflow rollups. |
| **Frontend** | **BEO Orders** dashboard/detail/monitor (paths such as **`/admin/beos`**, **`/internal/beos`**); types **`beoOrder.ts`**; **`HomePage`** trimmed to **Client Portal + Admin + Internal console** tiles only ( **`/beos`** and **`/lab`** may still resolve for dev). |
| **Diagram sources** | **`diagram-sources/`** — text prompts for agents. **`flow/`** — paste-ready **`.mmd`** for [mermaid.live](https://mermaid.live/) (backend mirror pull + ERD); update with schema/sync changes. |
| **Local dev ports** | Common pairing: Django **`0.0.0.0:8010`**, Vite **`http://localhost:5180`** ( **`VITE_API_ORIGIN`** / proxy per **`frontend`** `constants`). |
| **Ops** | **Azure SQL dev**: add developer **public IP** to server firewall if **`40615`** “not allowed to access the server”. **Graph mail**: set **`GRAPH_MAIL_FROM`** to a **mail-enabled** user in the same Entra tenant as the app registration (default doc value may be invalid for Blue Ocean dev). **Blob**: container **`confserv-uploads`** must exist for archive paths to succeed. |
| **Demo command** | **`python manage.py beo_pdf_portal_demo --email <to>`** — PDF → LLM event fields → **`create_event`** + **`send_portal_email`**; **`--dry-run`** for extraction only. |

### Application code (on disk)

Active code lives in **`frontend.highgate_conference_services/`** and **`backend.highgate_conference_services/`** next to this folder. SharePoint incremental sync script: **`sharepoint/sync_sharepoint.py`**. Legacy Azure DevOps repo names and old feature branches are **historical only**.

### `.knowledge` layout (after recovery merge, 2026-04)

| Path | Purpose |
|------|---------|
| **`index.html`** | Hub - open in browser |
| **`rules/`** | Handbook + shared AI prompts / coding norms ([`rules/README.md`](rules/README.md), [`rules/knowledge-handbook.md`](rules/knowledge-handbook.md)). |
| **`sessions/<username>/`** | Per-developer dated session folders (avoids merge conflicts). See `sessions/README.md` |
| **`meetings/`** | Dated subfolders (e.g. **`2026-04-22_conf-serv-internal-daily/`**) hold **`MEETING.md` + `*.vtt`**. Older notes live under **`meetings/transcripts/`** (`.md` digests) |
| **`dashboards/`** | HTML dashboards |
| **`planning/`** | Planning-oriented HTML (subset copied by merge script) |
| **`design/layout-options/`** | Layout prototypes |
| **`archive/api-discovery/`** | Delphi / NIHRM JSON dumps |
| **`archive/*`** | Other snapshots (config, json-misc, zips, etc.) |
| **`reference/beo-samples/`** | BEO templates + specs — 8 valid files (refreshed 2026-04-23) |
| **`reference/conf_serv_schema_current.sql`** | ConfServ *app* / SQLite business-table snapshot (regenerate via project script). **Not** the login+portal T-SQL; see **`database/README.md`**. |
| **`database/`** | **Azure SQL snapshots:** **`confserv_create_tables.sql`** (DDL) + **`confserv_seed_data.sql`** (data). Refresh with **`python .knowledge/database/export_knowledge_database_sql.py`** (same folder as the script). See **`database/README.md`**. |
| **`reference/CONF_SERV_TASKS_AND_CHANGELOG.md`** | MVP task IDs + migration changelog + model→table map |
| **`DEMO_AND_ROADMAP.md`** (this folder) | Barath demo (mock prototype routes), next-phase tasks, blockers, timeline (updated **2026-04-29**) |
| **`diagram-sources/`** | Plain-text pairs for diagramming agents: system flow, ERD, DB, architecture, scope — see **`INDEX.txt`** |
| **`flow/`** | **[Mermaid Live](https://mermaid.live/)** source **`.mmd`** files: backend Delphi pull → mirror tables + ER diagram — see **`flow/README.md`** (update when DDL/sync code changes). |
| **`PROJECT_REFERENCE.md`** (this folder) | Repos, connection *references* (Key Vault names — no secrets in git), architecture summary |
| **`reference/markdown-recovered/`** | Recovered `.md` — curate into `sessions/<your-username>/` over time |
| **`reference/*-fragments/`** | Loose `.py` / `.tsx` / `.jsx` from recovery (not full repos) |
| **`sessions/prabudeva/2026-04-21_portal-rework-baseline/`** | Local **`dev` reset to feature lines**; pre-rework snapshot, dropped commits, recovery SHAs, reference-project alignment checklist — see `PORTAL_REWORK_BASELINE.md` |
| **`sessions/prabudeva/2026-04-22_engineering-auth-parity/`** | **Engineering-style login (MSAL + JWT)** + shared `users` / `[highgate_portal]` EC access tables; plan, deliverables, **changelog to update each time** — see `SESSION.md` |
| **`sessions/prabudeva/2026-04-22_knowledge-sessions-layout/`** | **Per-developer `sessions/<username>/` convention** (avoid merge conflicts); moved dated folders into `prabudeva/`, added `sessions/README.md`, updated hub/umbrella cross-links — see **`SESSION.md`** |
| **`sessions/prabudeva/2026-04-23_azure-repos-git-sync/`** | **Git / Azure DevOps:** merge abort, force-push **TF401027** on backend `dev`, what pushed (highgate) vs blocked; PR or admin permission — see **`SESSION.md`** |
| **`meetings/2026-04-22_conf-serv-internal-daily/`** | **WebVTT** internal daily: MVP/deploy, demo Monday timeline, BEO master/sub-events, email threads vs versions — see **`MEETING.md`**, transcript **`conf-serv-internal-daily.vtt`** |
| **`meetings/2026-05-11_conf-serv-internal-daily/`** | **WebVTT** internal daily (~23 min) — transcript **`conf-serv-internal-daily.vtt`**; see folder **`README.md`** |
| **`meetings/2026-05-12_conf-serv-internal/`** | **WebVTT** internal sync (~54 min, **2026-05-12**) — **`transcript.vtt`** (workspace import `ConfServ Internal.vtt`); see folder **`README.md`**. UI handoff artefact: **`sessions/prabudeva/2026-05-12_internal-enterprise-portal-ui-spec/`** |
| **`meetings/2026-05-18_conf-serv-client-hotel-bardo/`** | **WebVTT** client pilot walkthrough (~32 min client + ~22 min internal debrief, **2026-05-18**) — **`transcript.vtt`** (workspace import *Conf Serv Automation - Hotel Bardo.vtt*); **`MEETING.md`** + **`README.md`**. Hotel Bardo / Larissa Szynski — Delphi→portal flow, catalog cleanup, weekly cadence. |
| **`meetings/2026-05-18_conf-serv-internal-daily/`** | **WebVTT** internal daily (~46 min, **2026-05-18**) — pre–Hotel Bardo demo prep; **`conf-serv-internal-daily.vtt`**, **`MEETING.md`**. |
| **`meetings/2026-05-19_conf-serv-internal-daily/`** | Internal daily (~60 min) — **`conf-serv-internal-daily.vtt`**, **`MEETING.md`**, tasks in **`sessions/prabudeva/2026-05-19-internal-daily-tasks/`** |
| **`meetings/2026-05-20_conf-serv-internal-daily/`** | **Wed** internal — **`agenda.md`** (mid-week P0 check) |
| **`meetings/2026-05-21_conf-serv-internal-daily/`** | **Thu** internal — **`agenda.md`**, **`agenda-presentation.md`**, portal streamline EOD |
| **`docs/cs-staff-portal-routes.md`** | Role prefixes, bookings table, Settings nav, blank-page fix, **dev→main** release flow |
| **`sessions/prabudeva/2026-05-21-portal-streamline/`** | Session log — portal streamline (2026-05-21) |
| **`meetings/README.md`** | Internal daily convention + **`new-internal-daily-folder.ps1`** (weekday auto-scaffold). |
| **`docs/cs-settings-property.md`** | CS Settings → Property page (Overview + Delphi sync tab). |
| **`docs/cs-portal-shell.md`** | CS header (property name) + sidebar width conventions. |
| **`docs/cs-add-line-item-drawer.md`** | Event detail Add line item — catalog, sections, API. |
| **`docs/delphi-sync-catalogue.md`** | All Delphi → local mirror pulls (endpoints, tables, steps, env vars). |
| **`sessions/prabudeva/2026-05-20_cs-property-settings-delphi-sync/`** | Session log: Property settings UI + Delphi sync reference tab — **`SESSION.md`**. |
| **`docs/cs-external-users-and-email.md`** | P4: CS/Clients approve, outbound emails, OTP, APIs, smoke tests |
| **`sessions/prabudeva/2026-05-22-p4-email-identities-shipped/SESSION.md`** | P4 ship log (EM-1…EM-6) |
| **`requirements/backend/portal-communication-flow/requirements.md`** | Task requirements: Event Portal back-and-forth communication channels and link expiration recovery |
| **`requirements/frontend/portal-prototype-specification/requirements.md`** | Task requirements: Detailed SRS and mock data schema for the Firebase-ready frontend prototype |

**Pruned (not kept):** flattened `node_modules` debris (~58k files), loose git hex objects, git pack files, build binaries, `.pyc` cache - removed from `C:\confserv\_organized` after merge via **`scripts/merge-recovered-knowledge.ps1 -DeleteJunkFromSource`**.

**Knowledge sync (2026-04-23):** All corrupted reference documents in `reference/beo-samples/` replaced with fresh copies from `sharepoint/`. Two new BEO files added to `.knowledge/sharepoint/Banquet & Cartering Docs From Ash/` (`BEO - 2025 Coded.docx`, `BEO - Reception and Gelato Revised .docx`). Removed: `_1` duplicate files, `~1` OneDrive conflict copies, `__pycache__`, and 10 corrupted files with no fresh equivalent (Delphi field inventory, GiddyUp vendor sheet, conserv pptx, agenda/menu/worksheet PDFs).

## Current Status (2026-04-21 baseline; see **Snapshot — 2026-04-29** under [Project Context](#project-context) above for BEO hub + diagram sources.)

**Portal rework (code):** Local `dev` in **frontend** matches `origin/feature/beo-redesign-client-ux`; local `dev` in **backend** matches `origin/feature/email-ingestion-portal-enhancements`, with this **`.knowledge` tree re-applied** on top and documented in **`sessions/prabudeva/2026-04-21_portal-rework-baseline/`**. The previous `dev` tips are preserved on **`backup/dev-2026-04-21-pre-rework`** in each repo. Pushing the new `dev` to Azure DevOps needs team agreement (likely `--force-with-lease` or a PR).

**Reference project (next):** Add the on-disk path to **`REFERENCE_PROJECT_ALIGNMENT.md`** in that session folder, then align structure and API boundaries to that architecture while keeping the product rules in **`PROJECT_REFERENCE.md`**.

**Engineering auth parity (2026-04-22):** Tracked in **`sessions/prabudeva/2026-04-22_engineering-auth-parity/SESSION.md`** — plan, what shipped, env pointers, and a **changelog** to append on each update.

**Knowledge layout (2026-04-22):** **Per-developer session folders** under `sessions/<username>/` (this owner: **`prabudeva`**) to prevent merge conflicts when multiple devs use `.knowledge` — see **`sessions/README.md`** and **`sessions/prabudeva/2026-04-22_knowledge-sessions-layout/SESSION.md`**.

**Git / Azure DevOps (2026-04-23):** Backend **`dev`** force-push to replace `origin` was **denied (TF401027)** — needs **Force push** permission or ship via **PR** from another branch. **`highgate_conference_services`** `dev` **did** push; **frontend** was already in sync. Detail: **`sessions/prabudeva/2026-04-23_azure-repos-git-sync/SESSION.md`**. Policy summary: **`PROJECT_REFERENCE.md` §1**.

**Stakeholder demo:** Working mock prototype + roadmap documented in **`DEMO_AND_ROADMAP.md`** (run frontend with `VITE_USE_MOCKS=true`, default dev URL port 5174). Prepared by: Prabudeva Udayasooriya.

---
## Previous snapshot (2026-04-10)

| Component | Status | Details |
|-----------|--------|---------|
| **Backend** | **REORGANIZED + INTERNAL** | `config/`, `integrations/`, `utils/`, Dockerfile + Azure pipeline. 23 models (17 original + 6 internal mgmt), 68 endpoints, 7 routers, 12 test files. Internal management API: properties, users, access rules, config, health, job monitor, audit. |
| **Frontend** | **REORGANIZED + INTERNAL** | Flat `features/` (admin, portal, jobs, internal), split `types/` (9 modules), 15 pages, 15 routes. Internal portal: dashboard, property/user/access/config CRUD, job monitor, system health, audit viewer. |
| **Integration** | **READY** | API contract document created. Frontend switches to real API with `VITE_USE_MOCKS` unset (default). |
| **Automation** | **DESIGNED** | Repo design complete. 8 automation processes, 5 domain packages, 8 _utils modules. Follows SalesProposal 3-repo pattern. When added: `sessions/prabudeva/2026-04-10_automation-repo-design/` (see `sessions/README.md`). |
| **Database** | **READY** | Dedicated ConfServ Azure SQL: `sqldb-highgate-conf-serv-dev` on `sqlsrvr-bluocn-highgate-conf-serv-dev`. T-SQL DDL script (17 tables, 34 indexes, 42 seed rows) + ERD dashboard. |
| **Storage** | **INTEGRATED** | Azure Blob: `hgconfserv` storage account. Fully wired: source docs, BEO PDFs, email HTML, extraction JSON, real-time JSONL logs + snapshot dumps. Folder: `{year}/{month}/{day}/{job_id}/`. Key in Key Vault (`scrt-highgate-conf-serv-storage-accnt-key`). |
| **CI/CD** | **READY** | Both repos have Dockerfile + azure-pipelines.yml. ACR: `blueoceanregistry`. Images: `highgate-conf-serv-backend`, `highgate-conf-serv-frontend`. |
| **Dev Environment** | **CONFIGURED** | All credentials (OpenAI, Graph, Delphi, SSO, DB, Storage) in `.env`. Backend runs on port 8000. |

### Source tree (this workspace)

| Location | Role | Tech |
|----------|------|------|
| **`frontend/`** | SPA — client portal, admin, jobs, internal console | React 19 + TypeScript + Vite + Tailwind |
| **`backend/`** | REST API — events, submissions, portal, jobs, Delphi, internal | Django 5 + Django Ninja |
| **`Highgate_Conference_Services_Automation`** (future) | Scheduled jobs / orchestration | Python 3.11 + Docker (see automation session) |

> **Historical (Azure DevOps):** Separate repos named `frontend.highgate_conference_services` / `backend.highgate_conference_services` and branches `feature/beo-redesign-client-ux`, `feature/email-ingestion-portal-enhancements`, `feature/mvp-v1-complete` described how work was forked before consolidation. **In this monorepo, use only `frontend/` and `backend/`.** Full SDLC narrative: `sessions/prabudeva/2026-04-09_mvp-v1-bulletproof-build/`.
>
> **Automation repo** is designed but not yet created. When the folder exists, it should live under a developer path such as `sessions/prabudeva/2026-04-10_automation-repo-design/`.

### Team

| Role | Scope | Status |
|------|-------|--------|
| Frontend Lead | React 19 + Vite, Client Portal, Admin Dashboard | Active |
| Backend Lead | Django 5 + Ninja, API, Delphi/Graph/AI integration | Transitioned |
| Backend Advisor | Delphi API Expert, original architecture | Advisory |
| Management | Product Direction, client coordination | Active |
| Technical Lead | Architecture, code review | Extended |

---

## Backend Architecture (Complete)

### Tech Stack
- **Framework**: Django 5 + Django Ninja (REST API)
- **Database**: MSSQL Azure SQL (dev + prod), SQLite fallback — switchable via `DB_ENGINE` env var
- **AI**: OpenAI GPT-4o-mini for BEO extraction + email change detection
- **Email**: Microsoft Graph API (client secret auth)
- **CRM**: Amadeus Delphi (Salesforce) via OAuth2 client_credentials flow
- **Security**: Rate limiting, token expiry, max-use portal links, read-only after event date
- **Secrets**: `.env` locally, Azure Key Vault in production

### Project Structure

```
backend/
├── manage.py
├── requirements.txt              # 19 dependencies (Django, Ninja, OpenAI, MSAL, azure-storage-blob, xhtml2pdf, etc.)
├── pytest.ini                    # DJANGO_SETTINGS_MODULE = config.settings
├── conftest.py                   # Graph + Delphi mocking for tests
├── Dockerfile                    # Python 3.11 + gunicorn + MSSQL driver
├── azure-pipelines.yml           # Test → Build → ACR push
├── .dockerignore
├── .env / .env.example           # All credentials configured
├── config/                       # Django project config (renamed from conf_serv_project/)
│   ├── settings.py               # Django 5, SQLite/MSSQL, CORS, SSO/MSAL, rate limiting
│   ├── urls.py                   # NinjaAPI mount → 6 routers at /api/*
│   ├── wsgi.py / asgi.py
├── conf_serv/
│   ├── admin.py                  # All 17 models registered with list_display/filters/search
│   ├── middleware.py             # RateLimitMiddleware (60/min portal, 10/min extraction)
│   ├── utils/                    # Cross-cutting utility modules
│   │   └── file_parsers.py      # PDF/DOCX/XLSX text extraction (extracted from api/extraction.py)
│   ├── api/                      # HTTP layer (zero business logic, zero ORM queries)
│   │   ├── events.py            # /api/events/* (4 endpoints)
│   │   ├── submissions.py       # /api/submissions/* (12 endpoints)
│   │   ├── portal.py            # /api/portal/* (12 endpoints) — delegates to portal_service
│   │   ├── extraction.py        # /api/extraction/* (2 endpoints) — uses utils/file_parsers
│   │   ├── jobs.py              # /api/jobs/* (7 endpoints) — camelCase
│   │   ├── delphi.py            # /api/delphi/* (7 endpoints)
│   │   └── internal.py          # /api/internal/* (24 endpoints) — mgmt console
│   ├── models/                   # 23 Django ORM models (17 original + 6 internal)
│   │   ├── __init__.py          # Re-exports all models
│   │   ├── event.py             # ConfServEvent
│   │   ├── submission.py        # ConfServSubmission, ConfServRevision, ConfServFieldApproval
│   │   ├── selections.py        # ConfServMenuSelection, ConfServAVSelection, ConfServSetupSelection
│   │   ├── document.py          # ConfServUploadedDocument
│   │   ├── audit.py             # ConfServAuditLog, ConfServEmailLog
│   │   ├── inbound_email.py     # ConfServInboundEmail
│   │   ├── portal.py            # ConfServPortalLink, ConfServHotelBranding, ConfServHotelMenu
│   │   ├── job.py               # ConfServJob, ConfServJobLog (Phase 1)
│   │   ├── field_ownership.py   # ConfServFieldOwnership (Phase 5)
│   │   └── internal.py          # Region, Property, InternalUser, AccessRule, SystemConfig, ServiceHealth
│   ├── schemas/                  # Pydantic input/output validation
│   │   ├── event_schemas.py
│   │   ├── submission_schemas.py
│   │   ├── portal_schemas.py
│   │   ├── extraction_schemas.py
│   │   ├── job_schemas.py       # camelCase for frontend TypeScript compatibility
│   │   ├── delphi_schemas.py
│   │   └── internal_schemas.py  # 16 schemas for internal management API
│   ├── services/                 # Business logic layer
│   │   ├── event_service.py     # + auto-creates Job on event creation
│   │   ├── submission_service.py # + auto-logs to Job tracker + BEO generation on approval
│   │   ├── portal_service.py    # + token expiry, max-use, read-only + email HTML to blob + ORM queries
│   │   ├── extraction_service.py # Real OpenAI extraction + confidence scoring
│   │   ├── ingestion_service.py  # Inbound email processing + blob persistence
│   │   ├── email_change_service.py # AI-powered BEO change extraction from emails
│   │   ├── job_service.py       # Job CRUD, logging, stats + real-time blob log + snapshots
│   │   ├── blob_service.py      # Azure Blob Storage client (upload, SAS URL, stub mode)
│   │   ├── beo_renderer.py      # BEO HTML rendering + PDF conversion (xhtml2pdf)
│   │   ├── internal_service.py  # Internal mgmt: properties, users, config, health, job monitor
│   │   └── integrations/        # External service clients
│   │       ├── graph_client.py  # Microsoft Graph (PFX cert + client secret auth)
│   │       └── delphi/          # Salesforce Delphi package
│   │           ├── __init__.py  # Public API: get_contracts, get_booking, etc. + caching
│   │           ├── client.py    # DelphiClient class: OAuth2, SOQL, business methods
│   │           └── stubs.py     # Mock data for dev/test mode
│   ├── management/commands/
│   │   ├── poll_emails.py        # Graph inbox polling
│   │   └── extract_delphi_fields.py  # Delphi property sync + Excel export
│   ├── templates/email/
│   │   ├── portal_link.html
│   │   └── reminder.html
│   ├── templates/beo/
│   │   └── beo_template.html     # Professional BEO document template (HTML-to-PDF)
│   ├── migrations/               # 0001-0008 (all applied)
│   └── tests/                    # 12 test files
│       ├── happy_path/           # test_api_endpoints, test_event_service, test_portal_service,
│       │                         # test_submission_service, test_delphi_endpoints, test_jobs_api,
│       │                         # test_extraction_api, test_blob_service, test_graph_client,
│       │                         # test_delphi_integration
│       ├── edge_cases/           # test_edge_cases
│       └── worst_cases/          # test_worst_cases
```

### Models (23 total — 17 original + 6 internal)

| # | Model | DB Table | Added In |
|---|-------|----------|----------|
| 1 | `ConfServEvent` | `conf_serv_event` | Original |
| 2 | `ConfServSubmission` | `conf_serv_submission` | Original |
| 3 | `ConfServRevision` | `conf_serv_revision` | Original |
| 4 | `ConfServFieldApproval` | `conf_serv_field_approval` | Original |
| 5 | `ConfServMenuSelection` | `conf_serv_menu_selection` | Original |
| 6 | `ConfServAVSelection` | `conf_serv_av_selection` | Original |
| 7 | `ConfServSetupSelection` | `conf_serv_setup_selection` | Original |
| 8 | `ConfServUploadedDocument` | `conf_serv_uploaded_document` | Original |
| 9 | `ConfServAuditLog` | `conf_serv_audit_log` | Original |
| 10 | `ConfServEmailLog` | `conf_serv_email_log` | Original |
| 11 | `ConfServInboundEmail` | `conf_serv_inbound_email` | Migration 0002 |
| 12 | `ConfServPortalLink` | `conf_serv_portal_link` | Original (+max_uses: 0005) |
| 13 | `ConfServHotelBranding` | `conf_serv_hotel_branding` | Original |
| 14 | `ConfServHotelMenu` | `conf_serv_hotel_menu` | Original |
| 15 | `ConfServJob` | `conf_serv_job` | Migration 0004 |
| 16 | `ConfServJobLog` | `conf_serv_job_log` | Migration 0004 |
| 17 | `ConfServFieldOwnership` | `conf_serv_field_ownership` | Migration 0006 |
| 18 | `ConfServRegion` | `conf_serv_region` | Migration 0009 (Internal) |
| 19 | `ConfServProperty` | `conf_serv_property` | Migration 0009 (Internal) |
| 20 | `ConfServInternalUser` | `conf_serv_internal_user` | Migration 0009 (Internal) |
| 21 | `ConfServAccessRule` | `conf_serv_access_rule` | Migration 0009 (Internal) |
| 22 | `ConfServSystemConfig` | `conf_serv_system_config` | Migration 0009 (Internal) |
| 23 | `ConfServServiceHealth` | `conf_serv_service_health` | Migration 0009 (Internal) |

### API Routers (7 routers, 68 endpoints)

| Router | Mount | Endpoints | Tag |
|--------|-------|-----------|-----|
| `events.py` | `/api/events/` | 4 (list, get, create, update) | Events |
| `submissions.py` | `/api/submissions/` | 12 (list, stats, get, create, update, submit, approve, request-changes, review-field, review-fields, revisions, field-approvals) | Submissions |
| `portal.py` | `/api/portal/` | 12 (link, send-email, send-reminder, event, events, audit-log, email-log, email-thread, ingest-email, apply-changes, hotel-branding, hotel-menus) | Portal |
| `extraction.py` | `/api/extraction/` | 2 (from-text, from-file) | Extraction |
| `jobs.py` | `/api/jobs/` | 7 (list, get, stats, logs, update, resolve, retry) | Jobs |
| `delphi.py` | `/api/delphi/` | 7 (contracts, beo-options, booking, menus, booking-events, beo-header, function-rooms) | Delphi |
| `internal.py` | `/api/internal/` | 24 (dashboard, regions(2), properties(4), users(3), access-rules(3), config(3), health(3), jobs/monitor(3), audit-log) | Internal |

### Migrations (9 total)

| # | File | What It Does |
|---|------|--------------|
| 0001 | `0001_initial.py` | Original 14 models |
| 0002 | `0002_confservinboundemail.py` | InboundEmail model |
| 0003 | `0003_confservauditlog_change_reason_and_more.py` | Audit log enhancements |
| 0004 | `0004_job_tracker_models.py` | ConfServJob + ConfServJobLog + 10 indexes |
| 0005 | `0005_portal_link_max_uses.py` | PortalLink.max_uses field |
| 0006 | `0006_field_ownership.py` | ConfServFieldOwnership model |
| 0007 | `0007_selection_model_delphi_fields.py` | Delphi BEO template field additions to selection models |
| 0008 | `0008_job_blob_base_path.py` | ConfServJob.blob_base_path for blob storage paths |
| 0009 | `0009_internal_management.py` | 6 Internal models: Region, Property, InternalUser, AccessRule, SystemConfig, ServiceHealth |

### Environment Variables (all configured in `.env`)

| Variable | Purpose | Status |
|----------|---------|--------|
| `SECRET_KEY` | Django secret key | Configured |
| `DEBUG` | Django debug mode | `True` |
| `OPENAI_API_KEY` | GPT-4o-mini extraction | Configured |
| `DELPHI_CLIENT_ID` | Salesforce OAuth2 | Configured |
| `DELPHI_CLIENT_SECRET` | Salesforce OAuth2 | Configured |
| `AZURE_TENANT_ID` | Graph + Key Vault | Configured |
| `AZURE_CLIENT_ID` | Graph app registration | Configured |
| `AZURE_CLIENT_SECRET` | Graph client secret auth | Configured |
| `GRAPH_MAIL_FROM` | Email sender | `highgateautomation@highgate.com` |
| `DB_ENGINE` | `sqlite` or `mssql` | `mssql` (ConfServ dev DB) |
| `DB_NAME` | SQL Server database | `sqldb-highgate-conf-serv-dev` |
| `DB_HOST` | SQL Server hostname | `sqlsrvr-bluocn-highgate-conf-serv-dev.database.windows.net` |
| `DB_USER` | SQL Server username | `hgconfservadmin` (Key Vault: `scrt-highgate-conf-serv-db-username`) |
| `DB_PASSWORD` | SQL Server password | Configured (Key Vault: `scrt-highgate-conf-serv-dev-db-password`) |
| `AZURE_STORAGE_ACCOUNT_NAME` | Blob storage account | `hgconfserv` |
| `AZURE_STORAGE_ACCOUNT_KEY` | Blob storage key | Key Vault: `scrt-highgate-conf-serv-storage-accnt-key` |
| `SSO_CLIENT_ID/SECRET/TENANT_ID` | Azure AD SSO | Configured |

### Quick Start

```bash
cd "D:\BlueOcean main\ConfServ\backend"
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000 --noreload
# API docs: http://localhost:8000/api/docs
# Tests: python -m pytest -v
```

---

## Frontend Architecture (Complete — on mocks)

### Tech Stack
- React 19 + TypeScript (strict mode) + Vite 6
- RTK Query (API layer) + Redux Toolkit (state)
- MUI 7 + Tailwind CSS 3
- Running on `http://localhost:5173` or `5174`

### Integration Status
- All 48 frontend tasks done
- Mocks off by default (`VITE_USE_MOCKS=true` to enable mocks for dev)
- RTK Query endpoints point to `/api/*` — ready for real backend
- API contract document (when present): e.g. `sessions/prabudeva/2026-04-09_frontend-api-contract/session-notes.md` (per-developer path; see `sessions/README.md`)

### Project Structure

```
frontend/
├── package.json                  # React 19, Redux Toolkit, MUI 7
├── vite.config.ts                # @/ alias, proxy /api → :8000, vitest
├── tsconfig.json                 # strict, noUnusedLocals/Params: true
├── Dockerfile                    # Node 20 build → nginx serve
├── azure-pipelines.yml           # Test → Build → ACR push
├── nginx.conf                    # SPA routing + API proxy
├── .dockerignore
├── src/
│   ├── App.tsx                   # Routes: /, /portal/:token, /admin/*, /internal/*
│   ├── main.tsx                  # Provider + ThemeProvider + BrowserRouter
│   ├── types/                    # Domain-split type files (8 modules)
│   │   ├── index.ts             # Barrel re-export
│   │   ├── event.ts             # Event + Submission + FieldApproval + Revision
│   │   ├── portal.ts            # Portal + Audit + Email + Hotel + Dashboard
│   │   ├── options.ts           # Const arrays (ROOM_SETUP, CATERING, etc.)
│   │   ├── versioning.ts        # EventVersion, FieldDiff, VersionFile
│   │   ├── email.ts             # EmailMessage, PendingSuggestion, ActivityLog
│   │   ├── extraction.ts        # ExtractionResponse, ExtractedData
│   │   ├── delphi.ts            # BEO types, DelphiContract, BEO_FIELD_OWNERSHIP
│   │   ├── job.ts               # Job, JobLog, JobStats
│   │   └── internal.ts          # Region, Property, InternalUser, AccessRule, SystemConfig, ServiceHealth, DashboardStats
│   ├── services/
│   │   └── api.ts               # RTK Query createApi (all endpoints)
│   ├── store/
│   │   └── index.ts             # Redux store + confServApi middleware
│   ├── mocks/
│   │   ├── index.ts             # USE_MOCKS (off by default)
│   │   ├── hooks.ts             # Mock RTK Query hooks
│   │   └── beoData.ts           # Mock BEO data
│   ├── features/                 # Feature modules (flat)
│   │   ├── admin/               # AdminDashboard, AdminDetail, EmailPanel
│   │   ├── portal/              # ClientPortal
│   │   ├── jobs/                # JobsDashboard, JobDetail
│   │   └── internal/            # InternalDashboard, PropertyManager, UserManager,
│   │                            # AccessRuleManager, JobMonitor, SystemHealth,
│   │                            # ConfigManager, AuditViewer (8 components)
│   ├── pages/                    # Route entry points (lazy-loaded) — 15 total
│   │   ├── HomePage.tsx          # 3-column grid: Client + Admin + Internal
│   │   ├── AdminDashboardPage.tsx
│   │   ├── AdminDetailPage.tsx
│   │   ├── ClientPortalPage.tsx
│   │   ├── EmailPanelPage.tsx
│   │   ├── JobsPage.tsx
│   │   ├── BEOPreviewPage.tsx
│   │   ├── InternalDashboardPage.tsx
│   │   ├── InternalPropertyPage.tsx
│   │   ├── InternalUserPage.tsx
│   │   ├── InternalAccessPage.tsx
│   │   ├── InternalJobMonitorPage.tsx
│   │   ├── InternalHealthPage.tsx
│   │   ├── InternalConfigPage.tsx
│   │   └── InternalAuditPage.tsx
│   ├── components/
│   │   ├── admin/               # AdminLayout, AdminSidebar, AdminRail, etc.
│   │   ├── internal/            # InternalLayout, InternalSidebar
│   │   └── shared/              # BEODocument, StatusBadge, VersionHistory, etc.
│   └── contexts/
│       └── ThemeContext.tsx      # Dark/light theme
```

### Deferred Frontend Work
The following were identified during the audit but deferred to avoid breaking changes without a test environment:
- **Split `AdminDetail.tsx`** (1,456 lines) — extract sub-components after integration testing
- **Split `ClientPortal.tsx`** (816 lines) — extract form, extraction, and preview logic
- **Split `BEODocument.tsx`** (863 lines) — extract section renderers
- **Split `services/api.ts`** — RTK Query `createApi` requires a single call; would need `injectEndpoints` pattern
- **Split `mocks/hooks.ts`** — tightly coupled to api.ts endpoint structure

---

## Automation Architecture (Designed — Not Yet Built)

### Overview
Stateless Docker container triggered by external orchestrators (Logic Apps, Container Apps Jobs, manual). Same pattern as `Highgate_Sales_Proposal_Automation`.

### Key Differences from SalesProposal
- **Delphi**: REST API (OAuth2 + SOQL) instead of Selenium browser bot
- **Storage**: Azure Blob (`hgconfserv`) instead of ADLS + SharePoint
- **Email**: Microsoft Graph API instead of Logic App HTTP triggers
- **Docker**: No Chrome/Selenium needed (smaller, faster image)

### Automation Processes (8 total)

| Priority | Process | Module | Schedule |
|----------|---------|--------|----------|
| P0 | Email Polling | `email_polling.email_poll_process` | Every 5 min |
| P0 | Portal Cleanup | `portal_management.portal_cleanup_process` | Daily 2 AM |
| P1 | Delphi Push | `delphi_sync.delphi_push_process` | On-demand / 30 min |
| P1 | Reminder Emails | `portal_management.reminder_process` | Daily 8 AM |
| P2 | Delphi Pull | `delphi_sync.delphi_pull_process` | Every 2 hours |
| P2 | Stale Job Monitor | `job_monitor.stale_job_process` | Hourly |
| P2 | Daily Summary | `reporting.daily_summary_process` | Daily 7 AM |
| P2 | Blob Housekeeping | `job_monitor.blob_housekeeping_process` | Weekly |

### Full Design Document
When checked in, use a per-developer path (see `sessions/README.md`), e.g. `sessions/prabudeva/2026-04-10_automation-repo-design/session-notes.md` for:
- Complete repo structure and file tree
- SalesProposal reference patterns (master.py, config.py, _utils/, Dockerfile, pipeline)
- ConfServ-specific config.py, requirements.txt, Dockerfile
- Process specifications with SQL queries and API calls
- Implementation checklist (6 steps)
- Interactive dashboard: `sessions/prabudeva/2026-04-10_automation-repo-design/automation-design-dashboard.html` (same folder, when added)

---

## Architectural Principles (ALL code must follow)

1. **No Duplication (DRY)** — single source of truth for every piece of logic. Schemas are the contract. Service layer is the brain.
2. **Layered Architecture** — `api/` (HTTP) → `services/` (logic) → `models/` (data). Zero business logic in route handlers.
3. **Bullet-proof Defensive Coding** — every service handles "not found", all lists filter by `hotel_code`, idempotent operations, DB constraints.
4. **Frontend Contract Fidelity** — response shapes match TypeScript types. **BEO order** payloads use **camelCase** in Ninja schemas (`beo_order_schemas`); confirm other routers’ conventions remain as shipped.
5. **Database Portability** — ORM-only (no raw SQL), works on SQLite + MSSQL. JSONField compatible with both.
6. **No Hardcoded Secrets** — `.env` locally, Azure Key Vault in production. Stub mode when credentials absent.

---

## Structure (cleaned 2026-04-21)

**Start here: open `index.html` in a browser for full navigation.**

> **Cleanup note:** On 2026-04-21, ~1,400 junk files were removed — node_modules debris,
> broken Vite stubs, empty placeholder folders, npm `package_*.json` dumps, git hex objects,
> CoffeeScript fragments, and IDE config noise. The structure below reflects what actually
> exists on disk. Session folders listed in the historical session log below were lost in an
> earlier data incident and have not been restored (see `RESTORE.md`).

```
.knowledge/
├── index.html                   <- Navigation hub (open in browser)
├── README.md                    <- This file
├── RESTORE.md                   <- Recovery guide for lost data
├── archive/
│   ├── README.md                <- Archive overview
│   └── api-discovery/           <- 189 Delphi/NIHRM JSON describes + Python scripts
├── meetings/
│   └── transcripts/             <- 20 readable Markdown transcripts (KT, client, internal)
├── reference/
│   ├── action-items/            <- Recovered ConfServ meeting action items (2 files)
│   └── beo-samples/             <- BEO field inventory + sample documents (40 files)
├── sessions/
│   ├── README.md                <- Per-developer layout (sessions/<username>/...)
│   └── prabudeva/
│       └── 2026-04-09_mvp-v1-bulletproof-build/
│           └── session-notes.md  <- Complete SDLC plan, 82 tasks, full architecture
└── sharepoint/                  <- Cloned from SharePoint (2026-04-21)
    ├── Banquet & Cartering Docs From Ash/   <- 8 client BEO sample sets (28 files, synced 2026-04-23)
    │   ├── BEO - 2025 Coded.docx            <- BEO master template (new)
    │   ├── BEO - Reception and Gelato Revised .docx  <- BEO variant template (new)
    │   ├── BoomPop/   Carver/   Clin Micro/   Emerald/
    │   ├── Medino/    N2Go/     Seven Figure Founders/   VWT/
    ├── Conf Serv/                           <- Project standards + docs
    │   ├── standards/           <- 6 standards (backend, frontend, git, testing, perf, cursor)
    │   ├── documents/           <- Screenshots + TaskList.md
    │   ├── instructions.md      <- Project instructions
    │   ├── todo.md              <- Project todo
    │   ├── backend-CHANGELOG.md
    │   └── frontend-CHANGELOG.md
    └── KT sessions/             <- 2 KT recordings (.mp4) + 2 transcripts (.vtt)
```

## How It's Used

- **Standards** in `sharepoint/Conf Serv/standards/` define coding, testing, git, and performance conventions. Agents should read these before making changes.
- **BEO samples** in `reference/beo-samples/` (8 valid files: BEO templates + event specs) and `sharepoint/Banquet & Cartering Docs From Ash/` provide gold-standard reference for UI design and data model validation.
- **Session logs** in `sessions/<username>/` capture per-developer SDLC notes (see `sessions/README.md`).
- **Meeting transcripts** in `meetings/transcripts/` — **20 readable Markdown transcripts** covering all recovered project meetings (see table below).
- **KT recordings** in `sharepoint/KT sessions/` contain knowledge transfer sessions with video + transcripts.
- **Delphi API discovery** in `archive/api-discovery/` has 189 Salesforce object descriptions used for CRM integration.

## Meeting Transcripts (20 files)

All transcripts converted from VTT/DOCX to readable Markdown with speaker names and timestamps.

### KT Sessions (2)

| File | Speakers | Duration |
|------|----------|----------|
| `kt-session-1_conf-serv-overview.md` | Abdullah Maqsood, Fouzaan Mohammed Hussain | 17 min |
| `kt-session-2_conf-serv-deep-dive.md` | Abdullah Maqsood, Sheedh Mashood | 15 min |

### Client Meetings — LeftLane/Highgate (5)

| File | Speakers |
|------|----------|
| `client-leftlane-01.md` | Abdullah, Bharath, Ileana Gaskill, Yen Lai |
| `client-leftlane-02.md` | Abdullah, Ash Shaaban, Ileana, Kasun, Yen Lai |
| `client-leftlane-03.md` | Abdullah, Ash, Bharath, Ileana, Kasun, Yen Lai |
| `client-leftlane-04.md` | Ash, Barath, Dhruv Khanna, Fouzaan |
| `client-leftlane-05.md` | Abdullah, Ash, Barath, Fouzaan, Ileana |

### Client Meetings — Engineering Contract (1)

| File | Speakers |
|------|----------|
| `client-engineering-contract-project-01.md` | Barath, Prabudeva, Rick Gomez, Shazny Mohamed |

### Internal Daily Standups (6)

| File | Speakers |
|------|----------|
| `internal-daily-01.md` | Barath, Fouzaan, Hande Yilmaz, Lahiru, Prabudeva |
| `internal-daily-02.md` | Barath, Fouzaan, Prabudeva |
| `internal-daily-03.md` | Barath, Fouzaan, Kasun, Nazeefa, Prabudeva |
| `internal-daily-04.md` | Barath, Fouzaan, Prabudeva, Sasindu |
| `internal-daily-05.md` | Barath, Hande, Kasun, Nazeefa, Prabudeva |
| `internal-daily-06.md` | Barath, Prabudeva, Sasindu |

### Internal Daily Catchups (5)

| File | Speakers |
|------|----------|
| `internal-daily-catchup-00-20260325.md` | Abdullah, Barath, Fouzaan, Hande, Kasun, Lahiru, Prabudeva, Sasindu (dated Mar 25, 2026) |
| `internal-daily-catchup-01.md` | Abdullah, Barath, Fouzaan, Hande, Kasun, Lahiru, Prabudeva, Sasindu |
| `internal-daily-catchup-02.md` | Abdullah, Barath, Fouzaan, Hande, Kasun, Lahiru, Nazeefa, Prabudeva, Sasindu |
| `internal-daily-catchup-03.md` | Abdullah, Barath, Hande, Kasun, Lahiru, Nazeefa, Sasindu |
| `internal-daily-catchup-04.md` | Barath, Fouzaan, Kasun, Lahiru, Nazeefa |

### Internal — Engineering Contract (1)

| File | Speakers |
|------|----------|
| `internal-engineering-contract-01.md` | Barath, Prabudeva |

## Sessions (historical log)

> Only `2026-04-09_mvp-v1-bulletproof-build` exists on disk. All other session folders
> were lost in an earlier data incident. The summaries below are preserved for context.

| Date | Folder | On Disk? | Type | Summary |
|------|--------|----------|------|---------|
| 2026-04-06 | `kt-documentation-review` | No | Onboarding / KT Review | Full project deep-dive. Reviewed all docs, 8 meetings, both codebases, 9 BEO sample sets. |
| 2026-04-08 | `prototype` | No | Prototype Design | 5 full-portal prototype concepts. Interactive HTML mockups. |
| 2026-04-08 | `delphi-api-beo-research` | No | API Research | Delphi API research. BEO endpoints, field mapping, ownership matrix. Findings fed into backend build. |
| 2026-04-09 | **`mvp-v1-bulletproof-build`** | **Yes** | Full SDLC Plan | Bulletproof MVP v1. 6 phases, 82 tasks, 6-week timeline. The surviving session. |
| 2026-04-09 | `mvp-v1-backend-build` | No | Backend Dev | All 5 phases complete. 17 models, 44 endpoints, 64 tests. |
| 2026-04-09 | `frontend-api-contract` | No | Frontend Handoff | Complete backend API contract. 44 endpoints, full JSON shapes. |
| 2026-04-09 | `email-ingest-bugfix` | No | Bug Fix | Fixed 3 bugs in email ingest flow. |
| 2026-04-09 | `codebase-cleanup` | No | Cleanup | Removed ~30 dead components, backend dead code, config drift. |
| 2026-04-10 | `frontend-brutal-test-fixes` | No | QA / Bug Fix | Fixed 6 issues across all pages. |
| 2026-04-10 | `automation-repo-design` | No | Architecture | Automation repo design. 8 processes, 5 packages. |
| 2026-04-10 | `repo-reorganization` | No | Refactoring | Full repo reorganization (backend + frontend). |
| 2026-04-10 | `internal-portal-management` | No | Feature Dev | Internal Management Portal. 6 models, 24 endpoints, 8 components. |
