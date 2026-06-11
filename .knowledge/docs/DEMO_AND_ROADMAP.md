# ConServ — Current State & Next Steps

**Prepared by:** Prabudeva Udayasooriya  
**Date:** April 29, 2026 (timeline below started Apr 2026; snapshots updated periodically)  
**For:** Barath R. Bangalore

> **Canonical copy:** This file lives at `backend.highgate_conference_services/.knowledge/DEMO_AND_ROADMAP.md` (version controlled). A short stub may exist at the monorepo workspace root for discoverability only.

---

## 1. Project Overview

ConServ is the Conference Services portal for Highgate Hotels. It automates the BEO (Banquet Event Order) lifecycle: from client intake through email/portal, AI-assisted data extraction, CS review, and final push to Delphi (Salesforce PMS).

**Tech Stack:**  
- Frontend: React 19 + Vite 6 + MUI 7 + Tailwind + Redux/RTK Query  
- Backend: Django 5 + Django Ninja (**BEO Orders** hub: `POST/GET/PATCH /api/beo-orders/…`; legacy **Jobs** API removed — see migrations through **`0015_beo_order`**)  
- Infra: Azure SQL, Azure Blob Storage, Azure Key Vault, OpenAI GPT-4o-mini, Microsoft Graph API  
- CRM: Amadeus Delphi (Salesforce)

---

## 2. What's Built (Current State)

### Backend — Complete

| Area | Status | Details |
|------|--------|---------|
| Database schema | Done | BEO-centric schema: **`conf_serv_beo_order`**, **`conf_serv_order_log`**; **`beo_order`** FK on events, audit/email/inbound/portal rows; Django migrations **`0001`**–**`0015`** (apply in order on each environment). |
| Event & submission APIs | Done | CRUD + status transitions + field-level approval |
| Portal service | Done | Token-based links, email send/remind, audit log |
| **BEO order hub** | Done | **`ConfServBEOOrder`** + **`ConfServOrderLog`**; **`/api/beo-orders/`** list/detail/create/patch/logs/stats/retry; auto-create order when **`create_event`** runs; **`beo_pdf_portal_demo`** management command: PDF text → **`extract_event_from_email`** → **`create_event`** → **`send_portal_email`** (needs valid **`GRAPH_MAIL_FROM`** mailbox in tenant). |
| Delphi integration (stub) | Done | Contracts, BEO options, bookings, menus — **mocked, not live** |
| Email ingestion (stub) | Done | Inbound email model, Graph stubs — **not live** |
| AI extraction (stub) | Done | Text/file extraction endpoints — **using prompts, not production-tuned** |
| Internal management | Done | Regions, properties, users, access rules, config, health |
| Tests | Done | 64 backend tests passing |

### Frontend — Complete

| Area | Status | Details |
|------|--------|---------|
| Client Portal BEO wizard | Done | Multi-step form: event info, room setup, catering, AV, notes, preview, submit |
| Admin Dashboard | Done | Kanban board, calendar, table views, search, filters, activity feed |
| Admin Detail / Review | Done | Field-level approve/reject, version history, email thread, BEO preview |
| BEO Preview page | Done | Delphi-format document, Send for Signature, Push to Delphi buttons |
| Email Panel | Done | Inbox/Sent/Drafts, email body, attachments, Extract & Apply |
| **BEO Orders** (`/admin/beos`) | Done | Former “job tracker” UI now tracks **`BEOOrder`** + **`OrderLog`**; internal monitor **`/internal/beos`**. **`/beos/:eventId`** BEO workspace still exists for CS event drill-in (routes not removed). |
| BEO Workspace (3-column) | Done | **`/beos/:eventId`** — event nav + BEO center + detail (staff; uses live API when mocks off). |
| AI extraction UI | Done | File upload, text paste, confidence badges, multi-event detection |
| Mock mode | Done | Full mock data coverage — demo runs without backend |
| Theme toggle | Done | Light/dark mode |
| Tests | Done | 30/34 passing (4 pre-existing) |

### What's NOT Done Yet

| Area | Status | Blocker |
|------|--------|---------|
| Delphi live integration | Not started | Needs sandbox access + API definition |
| Graph email E2E | Partial | App can call Graph when configured; **`ErrorInvalidUser`** if **`GRAPH_MAIL_FROM`** / mailbox not valid in tenant and/or missing **Azure SQL firewall** rule for developer IP (**`40615`**). |
| E2E / integration tests | Not started | Needs Delphi + Graph to be live |
| Deployment (Azure) | Not started | Needs CI/CD pipeline + ACR setup |
| DocuSign integration | Not started | Future requirement (FR-11) |
| Banquet Check sign-off | Not started | Future requirement (FR-12) |
| WebSocket real-time updates | Not started | Future enhancement |
| RBAC / authentication | Partial | SSO config exists, enforcement not wired |

---

## 3. Working Prototype (Live Demo)

Run the frontend against a reachable API (`VITE_API_BASE_URL`, see `.env.example`). Default dev URL is **http://localhost:5174/** (varies by Vite config).

### Demo Walkthrough

| Step | Route | What You'll See |
|------|-------|-----------------|
| 1 | **`/home`** (after SSO) | Home hub — **Client Portal** preview, **Admin Dashboard**, **Internal console** (**BEO Workspace** and **Product lab** tiles removed from home; **`/beos`** and **`/lab`** routes may still exist for power users). |
| 2 | `/portal/mock-token` | **Client view** — Luxe Spring Launch / Hotel Bardo. Run **`python manage.py seed_conference_sample_data`** (or **`seed_mock_portal_demo`**) against the API database so events, submissions, portal link `mock-token`, and Luxe emails exist. `/home` loads the welcome email from **`GET /api/portal/email-log/{event_id}`**. |
| 3 | `/admin` | **CS Dashboard** — Kanban board with 5 submissions, activity feed, quick actions (Send Reminder, Ingest Email) |
| 4 | `/admin/sub-001` | **Submission Review** — Acme Corp BEO with full event details, Delphi-format preview, version history, email thread, Approve/Print/Push to Delphi |
| 5 | `/admin/beo` | **BEO Document** — Delphi-format output with Send for Signature + Push to Delphi |
| 6 | `/admin/email` | **Email Panel** — Inbox (3), Sent (2), Drafts (1) with body, attachments, Extract & Apply |
| 7 | **`/admin/beos`** | **BEO Orders** — rollup by child events (mock or live); replaces legacy job tracker terminology. |

### Mock Data Highlights

- **Hotel Bardo** branding throughout
- **Acme Corporation** — Annual Corporate Strategy Summit (multi-day, multi-event)
- **5 client submissions** at various stages (pending, in review, changes requested, approved)
- **6 email threads** with realistic back-and-forth (portal link, room change, AV request, dietary, reminder, guest count update)
- **6 tracked jobs** with error states and resolution flows

---

## 4. Next Phase — Task Breakdown

### Phase 1: Integration (Immediate Priority)

These tasks connect the built frontend/backend to real external services.

#### Delphi Integration (B1)

| ID | Task | Effort | Depends On |
|----|------|--------|------------|
| B1.1 | `delphi_client.py` — OAuth2 to Salesforce | 2d | Sandbox access |
| B1.2 | SOQL query builder for Delphi objects | 1d | B1.1 |
| B1.3 | `GET /api/delphi/contracts/{hotel_code}` — live | 1d | B1.2 |
| B1.4 | `GET /api/delphi/beo-options/{hotel_code}` — live | 1d | B1.2 |
| B1.5 | `GET /api/delphi/booking/{booking_id}` — live | 1d | B1.2 |
| B1.6 | `GET /api/delphi/menus/{hotel_code}` — live | 1d | B1.2 |
| B1.7 | Per-hotel caching (TTL) | 0.5d | B1.3-6 |
| B1.8 | Integration tests | 1d | B1.7 |

**Blocker:** Need Delphi sandbox credentials and API scope definition from Ileana's team.

#### Email System (B3)

| ID | Task | Effort | Depends On |
|----|------|--------|------------|
| B3.1 | `poll_emails` with real Microsoft Graph | 2d | Graph app reg |
| B3.2 | `ingest-email` + Graph message IDs | 1d | B3.1 |
| B3.3 | Email thread API — live | 1d | B3.2 |
| B3.4 | AI change extraction from email body | 2d | B3.2, B2.1 |
| B3.5 | `POST /api/portal/apply-changes` — live | 1d | B3.4 |
| B3.6 | Email threading / apply tests | 1d | B3.5 |

**Blocker:** Graph email E2E validation with real mailbox.

#### AI Extraction (B2)

| ID | Task | Effort | Depends On |
|----|------|--------|------------|
| B2.1 | OpenAI key + real PDF pipeline | 1d | — |
| B2.2 | Prompt tuning against real BEO samples | 3d | B2.1 |
| B2.3 | Confidence scoring + flagging (FR-4) | 2d | B2.2 |
| B2.4 | Correction history model + logging (FR-5) | 1d | B2.3 |
| B2.5 | Debating-agent prep | 2d | B2.4 |
| B2.6 | Wire `ConfServUploadedDocument` to extraction API | 1d | B2.1 |
| B2.7 | Extraction tests | 1d | B2.6 |

### Phase 2: Security & Hardening

#### Security & Portal (B5)

| ID | Task | Effort |
|----|------|--------|
| B5.1 | Token expiry enforcement | 0.5d |
| B5.2 | Max-use on portal links | 0.5d |
| B5.3 | Read-only after event date | 0.5d |
| B5.4 | Rate limiting (portal + extraction) | 1d |
| B5.5 | CORS review | 0.5d |
| B5.6 | Security tests | 1d |

#### Database & Schema (B4)

| ID | Task | Effort |
|----|------|--------|
| B4.1 | `hotel_code` scoping across all models | 1d |
| B4.2 | Wire selection models to APIs | 1d |
| B4.3 | Field ownership metadata migration | 0.5d |
| B4.4 | Seed data (Hotel Bardo / Delphi shape) | 1d |
| B4.5 | Django admin registration | 0.5d |
| B4.6 | Multi-hotel isolation tests | 1d |

### Phase 3: Frontend Polish

| ID | Task | Effort |
|----|------|--------|
| F2 | Replace hardcoded BEO options with Delphi-driven data | 3d |
| F3 | Wire version history, comms, uploads to real APIs | 2d |
| F4 | BEO preview — DRAFT watermark, print CSS | 1d |
| F5 | Mock-to-real switchover, loading/error states | 2d |
| F6 | Hotel branding from API (logo, colors) | 1d |

### Phase 4: E2E Testing & Deployment

| ID | Task | Effort |
|----|------|--------|
| I1.1 | Full form-submission E2E flow | 2d |
| I1.2 | Full upload-extraction E2E flow | 2d |
| I1.3 | Email-change E2E flow | 1d |
| I1.4 | Cross-browser testing | 1d |
| I1.5 | Performance budgets | 1d |
| I2.1 | Token expiry UX | 0.5d |
| I2.2 | XSS audit | 0.5d |
| I2.3 | CSRF on mutations | 0.5d |
| I2.4 | CSP headers | 0.5d |
| DEPLOY | Azure Pipelines + ACR + staging deploy | 3d |

### Phase 5: Future Enhancements (Post-MVP)

| Requirement | Source | Priority |
|-------------|--------|----------|
| DocuSign integration for client sign-off | FR-11 (Barath) | High |
| Banquet Check client sign-off | FR-12 (Ileana) | High |
| Consolidated change view (Excel-like) | UIR-3 (Ash) | High |
| Side-by-side LLM source/extracted comparison | FR-3 (Barath) | Medium |
| WebSocket real-time updates | Backlog | Medium |
| Azure Data Lake Storage for documents | Backlog | Medium |
| Hotel onboarding flow | Backlog | Low |
| Playwright/Cypress E2E suite | Backlog | Low |

---

## 5. Automation repository (scheduled jobs)

The **Highgate_Conference_Services_Automation** repo is **designed** (when documented in git, use a path such as `.knowledge/sessions/prabudeva/2026-04-10_automation-repo-design/` — see `sessions/README.md`) but **not yet created** as a separate Azure DevOps repository in this workspace. When the repo exists, add the same `DEMO_AND_ROADMAP.md` (or a link) to its `docs/` folder and align CI with the three-repo pattern documented in `.knowledge/README.md`.

---

## 6. Blockers & Dependencies

| Blocker | Owner | Impact |
|---------|-------|--------|
| Delphi sandbox access + API scope | Ileana / Abdul | Blocks all Delphi integration (B1) |
| Graph email E2E with real mailbox | Infra / Prabu | Blocks email system (B3) |
| Real BEO PDF samples for prompt tuning | CS team | Blocks AI accuracy work (B2.2) |
| Azure deployment pipeline setup | DevOps | Blocks staging/prod deploy |

---

## 7. Suggested Timeline

| Week | Focus | Deliverable |
|------|-------|-------------|
| **Week 1-2** | B2 (AI extraction live) + B5 (security) | AI pipeline working with real PDFs |
| **Week 3-4** | B1 (Delphi integration) | Live Delphi data in portal (if sandbox available) |
| **Week 5** | B3 (Email system) + B4 (DB hardening) | Graph email polling + multi-hotel |
| **Week 6-7** | F2-F6 (Frontend polish) | Mock-to-real switchover complete |
| **Week 8** | I1/I2 (E2E + security) | Full test coverage |
| **Week 9** | Deployment | Staging environment live |
| **Week 10** | UAT + fixes | Production-ready |

*Timeline assumes Delphi sandbox is available by Week 3. If delayed, Weeks 3-4 shift to B3/B4 work.*

---

## 8. Summary

**What's ready:** Full-featured frontend and backend; **operational hub is BEO orders** (replacing **`ConfServJob`**), with mocks still available for demos. **`/.knowledge/diagram-sources/`** holds paired technical / non-technical text for diagrams (flows, ERD, DB layer, architecture, scope).

**What's next:** Stable **Graph** mailbox (**`GRAPH_MAIL_FROM`**) and **tenant firewall** rules for Azure SQL dev; Delphi live sandbox; staged deploy.

**Biggest risk:** Delphi sandbox access remains the deepest dependency for live CRM-backed flows.

**Primary contact for this document:** Prabudeva Udayasooriya (demo + roadmap consolidation).

**Diagram & demo tooling:** **`python manage.py beo_pdf_portal_demo`** — `--email` + optional **`--pdf`** (defaults under **`reference/beo-samples/`**); **`--dry-run`** skips DB/email.
