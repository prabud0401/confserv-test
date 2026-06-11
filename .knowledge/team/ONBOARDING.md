# ConfServ — Project Onboarding Guide

> **Last updated:** 2026-04-21
> **For:** New team members, AI agents, and anyone joining the project

---

## The Company

**Blue Ocean SP** is a software company that builds automation tools for **Highgate Hotels**. Highgate is a hotel management company that operates hundreds of hotels across the US under brands like Marriott, Hyatt, and others. Blue Ocean has already built one successful product for Highgate called **Sales Proposal Automation** (for room booking inquiries). **ConfServ is the second product.**

---

## The Problem We're Solving

When a company wants to host an event at a Highgate hotel (a conference, dinner, training, etc.), here's what happens today:

1. The client contacts the hotel salesperson
2. They negotiate meeting space, dates, and requirements informally
3. An informal contract is signed
4. Then comes the painful part: **creating the BEO (Banquet Event Order)**

A **BEO** is the master document that spells out every detail of an event — room setup (theater, classroom, U-shape), catering menus, beverages, AV equipment, dietary needs, timing, fees, gratuities. Today this process is:

- **Manual** — hotel staff type everything into Delphi (their Salesforce CRM) by hand
- **Email-heavy** — clients send changes via email, staff manually updates the BEO
- **Error-prone** — changes get lost, versions get confused, fields get missed
- **Slow** — multiple rounds of back-and-forth before a final BEO is approved

The client stakeholders are **Ileana Gaskill** (operations) and **Yen Lai** (event coordination lead) at LeftLane/Highgate.

---

## What We're Building

A **web portal** that automates the entire BEO lifecycle.

### For the Client (event organizer)

- Receives an **intro email** with a secure portal link after contract signing
- Opens the portal and sees a **multi-step form** with smart dropdowns populated from Delphi (the hotel's actual room setups, menus, AV options)
- Can **fill the form manually** OR **upload/paste** their agenda (PDF, DOCX, spreadsheet, email)
- If they upload, **AI (GPT-4o-mini) extracts** the event details automatically, highlights what it's unsure about
- Previews a **professional BEO document** that mirrors the exact Delphi template format
- Submits for hotel review

### For the Hotel Staff (Conference Services team)

- **Admin dashboard** shows all events, submissions, statuses
- **Field-level review** — approve or request changes on individual fields
- **Job tracker** — every event is tracked as one job from intake to completion, with full audit trail
- **Email change detection** — AI reads incoming emails and extracts BEO changes automatically
- **One-click push to Delphi** — approved BEO data goes straight into Salesforce via API

### Portal Security

- Token-based links with **expiry** and **max-use** limits
- **Read-only mode** 14 days before the event (the "final guarantee" date)
- Rate limiting on portal and extraction APIs

---

## The Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + TypeScript + Vite 6 | SPA with client portal, admin dashboard, internal console |
| **UI** | MUI 7 + Tailwind CSS 3 | Component library + utility styling |
| **State** | Redux Toolkit + RTK Query | All API calls go through RTK Query (no raw fetch) |
| **Backend** | Django 5 + Django Ninja | REST API with Pydantic schemas |
| **Database** | Azure SQL (MSSQL) | Dedicated `sqldb-highgate-conf-serv-dev` |
| **AI** | OpenAI GPT-4o-mini | BEO extraction from documents + email change detection |
| **Email** | Microsoft Graph API | Send portal links, reminders, receive inbound emails |
| **CRM** | Amadeus Delphi (Salesforce) | Source of truth for contracts, menus, room setups |
| **Storage** | Azure Blob (`hgconfserv`) | Documents, PDFs, extraction JSON, logs |
| **Secrets** | Azure Key Vault | All credentials in production; `.env` locally |
| **CI/CD** | Azure Pipelines + ACR | Docker images pushed to `blueoceanregistry` |

---

## Architecture — The Three Layers

```
┌─────────────────────────────────────────────────────────┐
│  FRONTEND (React 19 + Vite)                              │
│  15 pages, RTK Query endpoints → /api/*                  │
│  Mock mode (VITE_USE_MOCKS=true) for dev without backend │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP
┌──────────────────────▼──────────────────────────────────┐
│  BACKEND (Django 5 + Ninja)                              │
│  api/ (HTTP only) → services/ (business logic) → models/ │
│  7 routers, 68 endpoints, 23 models                      │
│  Zero business logic in route handlers                   │
└──────────────────────┬──────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   Azure SQL      Delphi CRM    Graph Email
   (23 tables)    (Salesforce)   (send/receive)
```

**Key principle:** `api/` files are thin HTTP handlers. All logic lives in `services/`. Models are just data. This is enforced by team standards.

---

## The Data Flow (End to End)

```
1. Contract signed in Delphi
        ↓
2. System pulls signed contracts (automation, daily)
        ↓
3. Intro email sent to client with portal link (Graph API)
        ↓
4. Client opens portal → form pre-populated from Delphi
        ↓
5. Client fills form OR uploads document
        ↓
6. If upload → AI extracts data (OpenAI) → confidence scoring
        ↓
7. Client previews BEO → submits for review
        ↓
8. Admin reviews → field-level approve/reject
        ↓
9. If changes needed → client revises → resubmit
        ↓
10. Approved → push to Delphi via API
        ↓
11. BEO PDF generated → stored in Azure Blob
```

---

## The Team

| Person | Role |
|--------|------|
| **Prabudeva** | Frontend Lead (React/Vite) — currently active |
| **Fouzaan** | Backend Lead (Django/Ninja) — transitioned |
| **Abdullah** | Delphi API expert, original architecture — advisory |
| **Barath** | Product direction, client coordination |
| **Kasun / Sasindu** | Technical leads, architecture, code review |
| **Hande, Lahiru, Nazeefa** | Team contributors |
| **Ileana Gaskill, Yen Lai, Ash Shaaban** | Client stakeholders (LeftLane / Highgate) |

---

## Current Status (April 2026)

| Area | Status |
|------|--------|
| Frontend (48 tasks) | **Complete** — all pages, components, mocks, tests |
| Backend (5 phases) | **Complete** — 23 models, 68 endpoints, 64 tests |
| Frontend ↔ Backend wiring | **Done** — RTK Query points to real API on port 8000 |
| Delphi integration | **Mocked** — OAuth2 client built, sandbox access still needed for real CRM |
| Graph email | **Stubbed** — code exists, credentials configured, real send not tested E2E |
| Automation repo | **Designed** — 8 processes spec'd, repo not created yet |
| End-to-end testing | **In progress** — the main remaining work |
| Deployment | **Pending** — Dockerfiles + pipelines ready, waiting on integration completion |

---

## Backend Architecture

### Project Structure

```
backend/
├── manage.py
├── requirements.txt
├── config/                    # Django project config
│   ├── settings.py            # SQLite/MSSQL, CORS, SSO/MSAL, rate limiting
│   └── urls.py                # NinjaAPI mount → 7 routers at /api/*
├── conf_serv/
│   ├── api/                   # HTTP layer (zero business logic)
│   │   ├── events.py          # /api/events/* (4 endpoints)
│   │   ├── submissions.py     # /api/submissions/* (12 endpoints)
│   │   ├── portal.py          # /api/portal/* (12 endpoints)
│   │   ├── extraction.py      # /api/extraction/* (2 endpoints)
│   │   ├── jobs.py            # /api/jobs/* (7 endpoints)
│   │   ├── delphi.py          # /api/delphi/* (7 endpoints)
│   │   └── internal.py        # /api/internal/* (24 endpoints)
│   ├── models/                # 23 Django ORM models
│   ├── schemas/               # Pydantic input/output validation
│   ├── services/              # Business logic layer
│   │   ├── event_service.py
│   │   ├── submission_service.py
│   │   ├── portal_service.py
│   │   ├── extraction_service.py  # OpenAI extraction
│   │   ├── job_service.py
│   │   ├── blob_service.py        # Azure Blob Storage
│   │   ├── beo_renderer.py        # HTML → PDF conversion
│   │   ├── internal_service.py    # Internal management
│   │   └── integrations/
│   │       ├── graph_client.py    # Microsoft Graph email
│   │       └── delphi/            # Salesforce Delphi package
│   └── tests/
│       ├── happy_path/        # 10 test files
│       ├── edge_cases/        # 1 test file
│       └── worst_cases/       # 1 test file
```

### Models (23 total)

| Group | Models |
|-------|--------|
| **Core** | Event, Submission, Revision, FieldApproval |
| **Selections** | MenuSelection, AVSelection, SetupSelection |
| **Documents** | UploadedDocument |
| **Audit** | AuditLog, EmailLog |
| **Email** | InboundEmail |
| **Portal** | PortalLink, HotelBranding, HotelMenu |
| **Jobs** | Job, JobLog |
| **Ownership** | FieldOwnership |
| **Internal** | Region, Property, InternalUser, AccessRule, SystemConfig, ServiceHealth |

### API Routers (7 routers, 68 endpoints)

| Router | Mount | Endpoints |
|--------|-------|-----------|
| Events | `/api/events/` | 4 — list, get, create, update |
| Submissions | `/api/submissions/` | 12 — CRUD, submit, approve, review fields |
| Portal | `/api/portal/` | 12 — links, email, branding, menus, ingest |
| Extraction | `/api/extraction/` | 2 — from-text, from-file |
| Jobs | `/api/jobs/` | 7 — list, get, stats, logs, update, resolve, retry |
| Delphi | `/api/delphi/` | 7 — contracts, BEO options, booking, menus |
| Internal | `/api/internal/` | 24 — dashboard, regions, properties, users, config, health, audit |

---

## Frontend Architecture

### Project Structure

```
frontend/
├── src/
│   ├── App.tsx                # Routes: /, /portal/:token, /admin/*, /internal/*
│   ├── types/                 # Domain-split type files (9 modules)
│   ├── services/api.ts        # RTK Query createApi (all endpoints)
│   ├── store/index.ts         # Redux store
│   ├── mocks/                 # Mock data + hooks (USE_MOCKS toggle)
│   ├── features/              # Feature modules
│   │   ├── admin/             # AdminDashboard, AdminDetail, EmailPanel
│   │   ├── portal/            # ClientPortal
│   │   ├── jobs/              # JobsDashboard, JobDetail
│   │   └── internal/          # 8 management components
│   ├── pages/                 # 15 lazy-loaded route entry points
│   └── components/
│       ├── admin/             # AdminLayout, AdminSidebar
│       ├── internal/          # InternalLayout, InternalSidebar
│       └── shared/            # BEODocument, StatusBadge, etc.
```

### Routes (15 pages)

| Path | Page |
|------|------|
| `/` | HomePage (3-column: Client + Admin + Internal) |
| `/portal/:token` | Client Portal |
| `/admin` | Admin Dashboard |
| `/admin/:submissionId` | Admin Detail |
| `/admin/jobs` | Jobs Dashboard |
| `/admin/beo-preview` | BEO Preview |
| `/internal` | Internal Dashboard |
| `/internal/properties` | Property Manager |
| `/internal/users` | User Manager |
| `/internal/access` | Access Rule Manager |
| `/internal/jobs` | Job Monitor |
| `/internal/health` | System Health |
| `/internal/config` | Config Manager |
| `/internal/audit` | Audit Viewer |

---

## Key Business Decisions (from meetings)

- **Delphi is the sole source of truth** for all client/account data
- **BEO template is standard** across all hotels — portal must mirror it exactly
- **Portal is the gate** — nothing goes to Delphi without CS approval in the portal
- **14-day lockdown** — portal becomes read-only 14 days before event (final guarantee date)
- **Separate databases** — ConfServ gets its own DB, not shared with SalesProposal
- **Hotel Bardo** is the pilot hotel for demos and testing (code `HGT001`)
- **Intro email before portal access** — Yen Lai's format for the first touchpoint
- **View-only after lockdown** — clients can still see/download but not edit; changes require direct contact

---

## Engineering Rules (Must Follow)

1. **Standards first** — read all 6 files in `sharepoint/Conf Serv/standards/` before writing code
2. **Plan before code** — check `todo.md`, list what you'll build, map to requirements
3. **Service layer only** — no business logic in API handlers or models
4. **TypeScript strict** — no `.js`/`.jsx`, no `any`, no unused variables
5. **RTK Query only** — no raw `fetch` or `axios` in components
6. **Tests required** — `happy_path/`, `edge_cases/`, `worst_cases/` folders, 80%+ coverage on critical
7. **Git discipline** — AI branches as `ai-agent-vN` from `dev`, squash-merge PRs, never force-push `dev`/`main`
8. **No hardcoded secrets** — `.env` locally, Key Vault in production
9. **Pyright strict + ESLint zero warnings** — CI blocks on lint failures
10. **DRY + Defensive** — single source of truth, handle "not found", scope by `hotel_code`

---

## Architectural Principles

1. **No Duplication (DRY)** — single source of truth for every piece of logic. Schemas are the contract. Service layer is the brain.
2. **Layered Architecture** — `api/` (HTTP) → `services/` (logic) → `models/` (data). Zero business logic in route handlers.
3. **Bullet-proof Defensive Coding** — every service handles "not found", all lists filter by `hotel_code`, idempotent operations, DB constraints.
4. **Frontend Contract Fidelity** — response shapes match frontend TypeScript types exactly. Jobs use camelCase, others use snake_case.
5. **Database Portability** — ORM-only (no raw SQL), works on SQLite + MSSQL. JSONField compatible with both.
6. **No Hardcoded Secrets** — `.env` locally, Azure Key Vault in production. Stub mode when credentials absent.

---

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `SECRET_KEY` | Django secret key |
| `DEBUG` | Django debug mode |
| `DB_ENGINE` | `sqlite` or `mssql` |
| `DB_NAME` / `DB_HOST` / `DB_USER` / `DB_PASSWORD` | Azure SQL connection |
| `OPENAI_API_KEY` | GPT-4o-mini extraction |
| `DELPHI_CLIENT_ID` / `DELPHI_CLIENT_SECRET` | Salesforce OAuth2 |
| `AZURE_TENANT_ID` / `AZURE_CLIENT_ID` / `AZURE_CLIENT_SECRET` | Graph API + Key Vault |
| `GRAPH_MAIL_FROM` | Email sender (`highgateautomation@highgate.com`) |
| `AZURE_STORAGE_ACCOUNT_NAME` / `AZURE_STORAGE_ACCOUNT_KEY` | Blob storage |
| `SSO_CLIENT_ID` / `SSO_CLIENT_SECRET` / `SSO_TENANT_ID` | Azure AD SSO |
| `VITE_USE_MOCKS` | Frontend: `true` for mock mode, unset for real API |
| `VITE_API_BASE_URL` | Frontend: backend URL (default `/api`) |
| `VITE_DEFAULT_HOTEL_CODE` | Frontend: pilot hotel (`HGT001`) |

---

## Quick Start

### Backend

```bash
cd backend.highgate_conference_services
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000 --noreload
# API docs: http://localhost:8000/api/docs
# Tests: python -m pytest -v
```

### Frontend

```bash
cd frontend.highgate_conference_services
npm install
npm run dev
# App: http://localhost:5173 or 5174
# Tests: npm test
```

---

## What's Blocking MVP Completion

1. **Delphi sandbox access** — needed for real CRM integration (currently using mocks)
2. **Graph email credentials** — needed for real email send/receive (code ready, not tested E2E)
3. **End-to-end integration testing** — full flow testing with real data
4. **Automation repo** — designed but not yet created (8 scheduled processes)

---

## Where to Find Things

| What you need | Where it lives |
|--------------|---------------|
| Project overview + architecture | `.knowledge/README.md` (under `backend.highgate_conference_services/`) |
| **This onboarding guide** | `.knowledge/ONBOARDING.md` |
| **How session folders work (read first)** | `.knowledge/sessions/README.md` — each developer uses `sessions/<your-username>/…`, not the `sessions/` root |
| Full task breakdown (82 tasks) | `.knowledge/sessions/<username>/.../session-notes.md` (e.g. `prabudeva/2026-04-09_mvp-v1-bulletproof-build/`) |
| Schema SQL + task/migration index | `.knowledge/reference/conf_serv_schema_current.sql`, `CONF_SERV_TASKS_AND_CHANGELOG.md` |
| Project reference (connections, architecture — no secrets in git) | `.knowledge/PROJECT_REFERENCE.md` |
| Barath demo + roadmap (Apr 2026) | `.knowledge/DEMO_AND_ROADMAP.md` — mock prototype walkthrough, next-phase tasks, blockers |
| Coding standards (6 files) | `.knowledge/sharepoint/Conf Serv/standards/` |
| Agent instructions | `.knowledge/sharepoint/Conf Serv/instructions.md` |
| Meeting transcripts (20 files) | `.knowledge/meetings/transcripts/` |
| BEO sample documents | `.knowledge/sharepoint/Banquet & Cartering Docs From Ash/` |
| Delphi API field descriptions | `.knowledge/archive/api-discovery/` |
| Project todo (historical) | `.knowledge/sharepoint/Conf Serv/todo.md` |
| Backend code | `backend.highgate_conference_services/` (on `dev` branch) |
| Frontend code | `frontend.highgate_conference_services/` (on `dev` branch) |
| Backend credentials | `.env` file (from Key Vault via `az login`) |
| KT session recordings | `.knowledge/sharepoint/KT sessions/` |

---

## Meeting Transcript Inventory (20 files)

All in `.knowledge/meetings/transcripts/`:

| Category | Files | Key People |
|----------|-------|------------|
| **KT Sessions** (2) | `kt-session-1_*`, `kt-session-2_*` | Abdullah, Fouzaan, Sheedh |
| **Client — LeftLane/Highgate** (5) | `client-leftlane-01` to `05` | Ileana, Yen Lai, Ash, Bharath, Abdullah |
| **Client — Engineering** (1) | `client-engineering-contract-project-01` | Rick Gomez, Shazny, Barath, Prabudeva |
| **Internal Daily Standups** (6) | `internal-daily-01` to `06` | Barath, Prabudeva, Fouzaan, Sasindu |
| **Internal Daily Catchups** (5) | `internal-daily-catchup-00` to `04` | Full team (Abdullah, Kasun, Hande, etc.) |
| **Internal — Engineering** (1) | `internal-engineering-contract-01` | Barath, Prabudeva |
