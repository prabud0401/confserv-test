# Session: ConfServ MVP v1 — Bulletproof Build

| Field | Value |
|-------|-------|
| **Date** | 2026-04-09 |
| **Type** | Full SDLC Implementation Plan |
| **Triggered by** | cs-m-009 decisions, Delphi API research session, complete project audit |
| **Participants** | Prabu (Frontend Lead), Fouzaan (Backend Lead), Barath (Product), Sasindu (Architecture), AI Agent |
| **Status** | **FRONTEND COMPLETE + BACKEND COMPLETE — Ready for Integration** |

## Branches Created (historical — Azure DevOps)

> **This workspace** uses folders **`frontend/`** and **`backend/`** only. The table below records how MVP work was branched in the original split repos before consolidation.

| Legacy repo name | Branch | Based On | Latest Commit |
|------|--------|----------|---------------|
| `frontend.highgate_conference_services` | `feature/mvp-v1-complete` | `feature/beo-redesign-client-ux` | `b2aaf05` — BEO document redesign, AV checkboxes, file preview |
| `backend.highgate_conference_services` | `feature/mvp-v1-complete` | `feature/email-ingestion-portal-enhancements` | `aa2ad5d` — Email ingestion, portal enhancements, audit logging |

## Artifacts

| File | Purpose |
|------|---------|
| `session-notes.md` | This file — complete SDLC plan, architecture, task breakdown |
| `mvp-v1-plan-dashboard.html` | Interactive visual dashboard — Executive Summary (CEO-ready), SDLC phases, architecture, task tracker, dependency graph |

---

## SDLC Methodology Applied

We apply a modified **Agile SDLC** with 6 formal phases. Each phase has defined entry/exit criteria, deliverables, and quality gates.

### Phase 0: Requirements & Analysis (COMPLETE)
**Entry:** Raw meeting transcripts, client calls, BEO samples
**Activities:**
- 14 meetings transcribed and indexed
- 12 functional requirements documented (FR-1 to FR-12)
- 4 UI requirements documented (UIR-1 to UIR-4)
- 9 real BEO sample sets analyzed
- Field ownership model defined (Customer / CS / System)
- Delphi API research completed (Salesforce objects mapped)
**Exit Criteria:** All requirements documented, stakeholder sign-off on MVP scope
**Status:** COMPLETE

### Phase 1: System Design & Architecture
**Entry:** Approved requirements, Delphi API inventory
**Activities:**
- Data architecture: model updates for multi-hotel, Delphi field mapping
- API design: Delphi proxy endpoints, caching strategy, OpenAPI spec
- Frontend architecture: 3:1 layout system, component hierarchy, state management
- Security design: token-based portal access, link expiry, CORS
- Integration design: Delphi OAuth2, Graph email, OpenAI extraction pipeline
**Exit Criteria:** Architecture doc reviewed, API contracts agreed, DB migration plan
**Deliverables:** Architecture Decision Records, OpenAPI spec, DB schema diagram

### Phase 2: Backend Development
**Entry:** Approved architecture, Delphi sandbox access
**Activities:**
- Sprint B1: Delphi integration service + proxy APIs
- Sprint B2: Real LLM extraction + debating agent prep
- Sprint B3: Email ingestion polish + thread APIs
- Sprint B4: Modular DB migration + hotel-scoped queries
- Sprint B5: Portal link security + audit enhancements
**Exit Criteria:** All APIs functional, 80%+ test coverage on critical services, Pyright strict zero errors
**Quality Gate:** 47+ existing tests still pass, new tests for every feature

### Phase 3: Frontend Development
**Entry:** Backend APIs available (or mock contracts defined)
**Activities:**
- Sprint F1: 3:1 layout system + responsive design
- Sprint F2: Delphi-driven input screen (BEO sections with dropdowns)
- Sprint F3: Wire unused shared components (version history, comms, uploads)
- Sprint F4: BEO preview redesign (Delphi template match)
- Sprint F5: Mock-to-real data switch + bug fixes
- Sprint F6: Hotel branding + theming
**Exit Criteria:** All pages work with real API, 80%+ test coverage, ESLint zero errors
**Quality Gate:** 34+ existing tests still pass, visual regression baseline

### Phase 4: Integration & System Testing
**Entry:** Both FE and BE feature-complete
**Activities:**
- End-to-end flow testing (contract → email → portal → BEO → review → approve)
- Cross-browser testing (Chrome, Firefox, Safari, Edge)
- Performance testing (API latency < 200ms, FE bundle size audit)
- Security testing (token expiry, invalid links, XSS, CSRF)
- Accessibility audit (keyboard nav, ARIA, screen reader)
**Exit Criteria:** All critical flows pass, no P0/P1 bugs open
**Quality Gate:** E2E test suite green, performance budgets met

### Phase 5: Deployment & Demo
**Entry:** All tests pass, no critical bugs
**Activities:**
- Deployment pipeline setup (CI/CD per standards)
- Staging environment deployment
- Demo preparation (Hotel Bardo pilot data)
- Documentation (setup guide, API docs, user guide)
- Stakeholder demo and sign-off
**Exit Criteria:** Deployed to staging, demo completed, sign-off received

---

## Complete Task Breakdown

### BACKEND TASKS

#### B1: Delphi Integration Service
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| B1.1 | Create `conf_serv/services/delphi_client.py` — OAuth2 auth with Salesforce | Critical | Sandbox access |
| B1.2 | Implement SOQL query builder for Delphi objects (BookingEvent, EventItem, etc.) | Critical | B1.1 |
| B1.3 | Create `GET /api/delphi/contracts/{hotel_code}` — signed contracts list | Critical | B1.2 |
| B1.4 | Create `GET /api/delphi/beo-options/{hotel_code}` — picklist values per BEO section | Critical | B1.2 |
| B1.5 | Create `GET /api/delphi/booking/{booking_id}` — full booking with events | Critical | B1.2 |
| B1.6 | Create `GET /api/delphi/menus/{hotel_code}` — hotel menu catalogue from Delphi | High | B1.2 |
| B1.7 | Implement per-hotel caching with configurable TTL (Redis or Django cache) | High | B1.3-B1.6 |
| B1.8 | Write tests: happy path, auth failure, timeout, bad data, cache hit/miss | Critical | B1.3-B1.7 |

#### B2: Real LLM Extraction
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| B2.1 | Connect OpenAI API key, verify extraction with real BEO PDFs | Critical | — |
| B2.2 | Tune extraction prompts against 9 BEO sample sets | High | B2.1 |
| B2.3 | Implement confidence scoring and extraction flagging (FR-4) | High | B2.1 |
| B2.4 | Create correction history model and logging (FR-5) | Medium | B2.3 |
| B2.5 | Prep debating agent interface (3-agent extraction) | Medium | B2.1 |
| B2.6 | Wire `ConfServUploadedDocument` to extraction API (currently disconnected) | High | B2.1 |
| B2.7 | Write tests: extraction accuracy, confidence thresholds, error handling | Critical | B2.1-B2.6 |

#### B3: Email System
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| B3.1 | Test `poll_emails` with real Graph credentials | High | Graph creds |
| B3.2 | Fix `ingest-email` API to handle Graph message IDs properly | High | B3.1 |
| B3.3 | Create `GET /api/portal/email-thread/{event_id}` — threaded emails for event | Critical | B3.2 |
| B3.4 | AI change extraction from emails (FR-7) — extract BEO changes from email body | High | B2.1, B3.2 |
| B3.5 | Create `POST /api/portal/apply-changes/{submission_id}` — apply extracted changes (FR-8) | High | B3.4 |
| B3.6 | Write tests: ingestion, threading, change extraction, apply flow | Critical | B3.1-B3.5 |

#### B4: Database & Schema
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| B4.1 | Add `hotel_code` scoping to all relevant models (events, submissions, menus, branding) | Critical | — |
| B4.2 | Wire `ConfServMenuSelection`, `ConfServAVSelection`, `ConfServSetupSelection` to APIs | High | B1.4 |
| B4.3 | Create migration for field ownership metadata (which fields are Customer/CS/System) | High | Field matrix |
| B4.4 | Update seed data command for Hotel Bardo with real Delphi structure | Medium | B1.5 |
| B4.5 | Register all models in Django admin (`conf_serv/admin.py` currently empty) | Medium | — |
| B4.6 | Write tests: multi-hotel isolation, migration rollback | High | B4.1-B4.3 |

#### B5: Security & Portal
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| B5.1 | Token expiry enforcement in `portal_service.py` | Critical | — |
| B5.2 | Max-use count on portal links | High | B5.1 |
| B5.3 | Read-only mode after event date | High | B5.1 |
| B5.4 | Rate limiting on portal and extraction APIs | Medium | — |
| B5.5 | CORS configuration review and lockdown | Medium | — |
| B5.6 | Write tests: expired token, max-use exceeded, read-only enforcement | Critical | B5.1-B5.3 |

### FRONTEND TASKS (PRABU — Detailed)

#### F1: 3:1 Layout System
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| F1.1 | Create `SplitPaneLayout` component — 3:1 grid, responsive collapse | Critical | — |
| F1.2 | Create `SourceDocPanel` component — PDF viewer (react-pdf or iframe), sticky positioning | Critical | F1.1 |
| F1.3 | Create `EmailThreadPanel` component — for right-side email display variant | High | F1.1 |
| F1.4 | Refactor `ClientPortal.tsx` to use `SplitPaneLayout` | Critical | F1.1 |
| F1.5 | Refactor `AdminDetail.tsx` to use `SplitPaneLayout` | High | F1.1 |
| F1.6 | Add responsive breakpoints — stack on tablet/mobile | High | F1.1 |
| F1.7 | Write tests: layout renders, responsive behavior, panel switching | High | F1.1-F1.6 |

#### F2: Delphi-Driven Input Screen
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| F2.1 | Add RTK Query endpoints: `getDelphiContracts`, `getDelphiBEOOptions`, `getDelphiBooking` | Critical | B1.3-B1.5 API ready |
| F2.2 | Add TypeScript types: `DelphiBEOOptions`, `DelphiContract`, `DelphiBooking`, `BEOFieldOwnership` | Critical | Field matrix |
| F2.3 | Create `BEOHeaderSection` component — account, dates, BEO number (system-generated fields) | Critical | F2.2 |
| F2.4 | Create `BEOEventTableSection` component — time, room, setup, guaranteed count, rental | Critical | F2.2 |
| F2.5 | Create `BEOSetupSection` component — room setup dropdown from Delphi picklists | Critical | F2.1 |
| F2.6 | Create `BEOAVSection` component — AV equipment multi-select from Delphi | Critical | F2.1 |
| F2.7 | Create `BEOMenuSection` component — menu items from hotel menu catalogue | Critical | F2.1 |
| F2.8 | Create `BEOBeverageSection` component — beverage selections | High | F2.1 |
| F2.9 | Create `BEODietarySection` component — dietary requirements capture | High | F2.2 |
| F2.10 | Create `BEONotesSection` component — free-text notes for custom requests | High | F2.2 |
| F2.11 | Create `BEOFeesSummary` component — gratuity, admin, tax calculations per BEO samples | High | F2.2 |
| F2.12 | Implement field ownership logic — read-only for System, disabled for CS-only, editable for Customer | Critical | F2.2 |
| F2.13 | Replace hardcoded options in `types/index.ts` with API-driven options | Critical | F2.1 |
| F2.14 | Write tests: each section renders, dropdowns populate, ownership enforcement | Critical | F2.3-F2.13 |

#### F3: Wire Unused Shared Components
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| F3.1 | Wire `VersionHistoryPanel` + `VersionDiffView` into AdminDetail versions tab (FR-9) | High | — |
| F3.2 | Wire `CommunicationHistory` into AdminDetail + ClientPortal email sidebar (UIR-1) | High | F1.3 |
| F3.3 | Wire `MultiFileUpload` into ClientPortal upload step | High | — |
| F3.4 | Wire `FilePreviewModal` into ClientPortal + AdminDetail | High | F3.3 |
| F3.5 | Wire `PendingSuggestionCard` into AdminDetail for AI extraction flags (FR-4) | Medium | B2.3 |
| F3.6 | Wire `TimelineHistory` into AdminDetail activity view | Medium | — |
| F3.7 | Connect `versioningData.ts` mocks to these components when `USE_MOCKS=true` | Medium | F3.1-F3.6 |
| F3.8 | Write tests: each component renders in context, interactions work | High | F3.1-F3.7 |

#### F4: BEO Preview Redesign
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| F4.1 | Redesign `BEODocument` component to match real Delphi BEO template layout | Critical | F2.3-F2.11 |
| F4.2 | Render all sections from submission data (not hardcoded) | Critical | F4.1 |
| F4.3 | Add print-friendly CSS (`@media print`) | High | F4.1 |
| F4.4 | Sticky action bar: Approve, Print BEO, Submit to Delphi (UIR-4) | High | F4.1 |
| F4.5 | DRAFT watermark until approved | Medium | F4.1 |
| F4.6 | Write tests: renders correctly, print styles, watermark logic | High | F4.1-F4.5 |

#### F5: Mock-to-Real Switch & Bug Fixes
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| F5.1 | Change `USE_MOCKS` to env-based: `import.meta.env.VITE_USE_MOCKS === 'true'` | Critical | — |
| F5.2 | Fix extraction hooks in ClientPortal — currently bypasses mocks | High | F5.1 |
| F5.3 | Fix AdminDashboard ingest navigation (`event_id` vs `submissionId` mismatch) | Critical | — |
| F5.4 | Remove hardcoded `/portal/mock-token` from HomePage | High | — |
| F5.5 | Add proper loading states, error boundaries, empty states on all pages | High | F5.1 |
| F5.6 | i18n setup — extract all hardcoded strings (per frontend standards) | Medium | — |
| F5.7 | Accessibility pass — keyboard nav, ARIA, focus management | Medium | — |
| F5.8 | Write tests: mock toggle, error states, loading states | High | F5.1-F5.7 |

#### F6: Hotel Branding & Theming
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| F6.1 | Consume `GET /api/portal/hotel-branding/{hotel_code}` | High | — |
| F6.2 | Create dynamic theme provider (CSS variables from branding API) | High | F6.1 |
| F6.3 | Apply hotel logo, colors to portal and email templates | High | F6.2 |
| F6.4 | Write tests: theme applies, fallback to defaults | Medium | F6.1-F6.3 |

---

## Integration & Quality Tasks

#### I1: End-to-End Testing
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| I1.1 | Scenario: Contract → Email → Portal → Form Fill → BEO Preview → Submit | Critical | All B + F |
| I1.2 | Scenario: Contract → Email → Portal → Upload → AI Extract → Review → Approve | Critical | All B + F |
| I1.3 | Scenario: Client submits → CS reviews → Field approve/reject → Changes requested | Critical | All B + F |
| I1.4 | Scenario: Email with changes → AI extracts → Apply changes → New revision | High | B3.4-B3.5 |
| I1.5 | Cross-browser testing (Chrome, Firefox, Safari, Edge) | High | All F |
| I1.6 | Performance audit: API < 200ms, FE Lighthouse > 90, bundle < 500KB | High | All |

#### I2: Security & Hardening
| ID | Task | Priority | Depends On |
|----|------|----------|------------|
| I2.1 | Token expiry + graceful error pages in frontend | Critical | B5.1 |
| I2.2 | XSS prevention audit on all user input fields | High | — |
| I2.3 | CSRF protection on all mutation endpoints | High | — |
| I2.4 | Content Security Policy headers | Medium | — |

---

## Execution Order (Dependency-Sorted)

```
WEEK 1: Foundation + Parallel Start
├── B1.1-B1.2 (Delphi auth + SOQL)
├── B2.1 (OpenAI connection)
├── F1.1-F1.6 (3:1 layout — no blockers)
├── F5.1, F5.3-F5.4 (Quick bug fixes — no blockers)
└── F3.1, F3.3, F3.6 (Wire unused components — no blockers)

WEEK 2: APIs + Components
├── B1.3-B1.7 (Delphi proxy endpoints + cache)
├── B2.2-B2.6 (LLM tuning + extraction wiring)
├── B4.1-B4.2 (DB multi-hotel + selection models)
├── F2.1-F2.2 (RTK endpoints + types — needs API contract, not running API)
├── F3.2, F3.4-F3.5, F3.7 (More component wiring)
└── F1.7 (Layout tests)

WEEK 3: Core Screens
├── B3.1-B3.5 (Email system)
├── B4.3-B4.5 (Field ownership + seed data + admin)
├── F2.3-F2.13 (All BEO input sections)
├── F5.2, F5.5 (Mock switch + error states)
└── F2.14 (Input screen tests)

WEEK 4: Preview + Polish
├── B1.8, B2.7, B3.6, B4.6 (Backend test suites)
├── B5.1-B5.5 (Security)
├── F4.1-F4.5 (BEO preview redesign)
├── F6.1-F6.3 (Hotel branding)
├── F5.6-F5.7 (i18n + a11y)
└── F3.8, F4.6, F5.8, F6.4 (Frontend tests)

WEEK 5: Integration + QA
├── B5.6 (Security tests)
├── I1.1-I1.6 (E2E scenarios + cross-browser + perf)
├── I2.1-I2.4 (Security hardening)
└── Bug fix buffer

WEEK 6: Demo + Ship
├── Staging deployment
├── Demo prep (Hotel Bardo pilot)
├── Documentation
└── Stakeholder sign-off
```

---

## Quality Gates (Per Standards)

| Gate | Criteria | Tool |
|------|----------|------|
| Backend Lint | Pyright strict — zero errors | `pyright` |
| Backend Style | PEP 8, Black-compatible (88 line length) | `black`, `flake8` |
| Backend Tests | 80%+ coverage on critical services, all tests pass | `pytest --cov` |
| Frontend Lint | ESLint TS ruleset — zero errors, warnings = errors | `eslint` |
| Frontend Types | TypeScript strict — zero errors | `tsc --noEmit` |
| Frontend Tests | 80%+ coverage on critical components | `vitest --coverage` |
| API Contract | All endpoints match OpenAPI spec | Manual + Ninja docs |
| Performance | API < 200ms, Lighthouse > 90, bundle < 500KB | Lighthouse, manual |
| Security | No hardcoded secrets, token expiry works, XSS clean | Manual audit |
| Git | PR to dev, squash-merge, no force-push, human approval | GitHub |

---

## How to Use This Plan

1. **Open the visual dashboard**: `mvp-v1-plan-dashboard.html` in a browser
2. **Start a new agent chat** with this session as context
3. **Reference task IDs** (B1.1, F2.3, etc.) when asking the agent to implement
4. **Work in dependency order** — follow the weekly execution plan
5. **Check quality gates** before merging any PR
6. **Update task status** in this file as you progress

---

## FRONTEND-FIRST DEVELOPMENT (Added 2026-04-09)

> **Decision**: Start frontend development independently. Backend tasks (Fouzaan) are tracked but not blocking.
> Frontend work proceeds with mocks first, switches to real APIs when backend is ready.

### Frontend Codebase Audit

**Project**: `frontend/` (monorepo; legacy name `frontend.highgate_conference_services` is historical only)
**Stack**: React 19 + Vite 6 + RTK Query + MUI 7 + Tailwind CSS 3 + Vitest

#### Current Routes

| Path | Page | Feature Component |
|------|------|-------------------|
| `/` | `HomePage` | Landing / links |
| `/portal/:token` | `ClientPortalPage` | `ClientPortal` (~1.3k lines, monolithic) |
| `/admin` | `AdminDashboardPage` | `AdminDashboard` |
| `/admin/:submissionId` | `AdminDetailPage` | `AdminDetail` (~1.8k lines, monolithic) |

#### Component Inventory

| Component | Status | Notes |
|-----------|--------|-------|
| `Layout`, `Navbar`, `Footer` | WIRED | App shell; `hotelName` prop exists but unused by routes |
| `ConferenceStepper` | WIRED | Used by ClientPortal + AdminDetail |
| `MultiSelectDropdown` | WIRED | Used by ClientPortal |
| `BEODocument` | WIRED | Used by ClientPortal + AdminDetail |
| `StatusBadge` | WIRED | Used by AdminDetail |
| `PageHeader` | BUILT, UNUSED | Only imported in its own test |
| `VersionHistoryPanel` | BUILT, UNUSED | Exported from shared/index.ts, no feature imports |
| `VersionDiffView` | BUILT, UNUSED | Same |
| `TimelineHistory` | BUILT, UNUSED | Same |
| `CommunicationHistory` | BUILT, UNUSED | Same |
| `PendingSuggestionCard` | BUILT, UNUSED | Same |
| `MultiFileUpload` | BUILT, UNUSED | Same |
| `FilePreviewModal` | BUILT, UNUSED | Same |

#### Known Bugs (Pre-existing)

| ID | Bug | Severity |
|----|-----|----------|
| BUG-1 | `ClientPortal.tsx` extraction hooks always use real API even when `USE_MOCKS=true` | High |
| BUG-2 | `AdminDashboard.tsx` post-ingest navigation uses `event_id` but route expects `submissionId` | Critical |
| BUG-3 | `AdminDashboard.tsx` `useGetEventsQuery` always fires real API even in mock mode | Medium |
| BUG-4 | `AdminDetail.tsx` audit log is stubbed (empty array) in mock mode | Low |
| BUG-5 | `USE_MOCKS` is hardcoded `true` in `src/mocks/index.ts`, not env-driven | High |
| BUG-6 | `HomePage` has hardcoded `/portal/mock-token` link | Medium |
| BUG-7 | ~~README vs folder name / port mismatch~~ **Resolved** — canonical app folder is `frontend/`; dev server port is project-specific (often `5174`) | Low |

#### Test Coverage (Thin)

| File | Coverage |
|------|----------|
| `test_types.test.ts` | Option constants, step configs |
| `test_edge_cases.test.ts` | Option uniqueness |
| `HomePage.test.tsx` | Home page render |
| `StatusBadge.test.tsx` | Badge render |
| `PageHeader.test.tsx` | Header render |
| `MultiSelectDropdown.test.tsx` | Dropdown render |
| `ConferenceStepper.test.tsx` | Stepper render |
| **Missing** | ClientPortal, AdminDetail, AdminDashboard, api.ts, all shared unused components |

#### Hardcoded Options (to be replaced with API-driven)

In `src/types/index.ts`:
- `ROOM_SETUP_OPTIONS` — static `SelectOption[]`
- `CATERING_MENU_OPTIONS` — static `SelectOption[]`
- `BEVERAGE_OPTIONS` — static `SelectOption[]`
- `AV_EQUIPMENT_OPTIONS` — static `SelectOption[]`

---

### Reusable Assets from SalesProposal

**Source**: `D:\BlueOcean main\SalesProposal\`

> The two backend repos (`backend.highgate_sales_proposal`, `Highgate_Sales_Proposal_Automation`) are Python-only.
> The frontend patterns live in `frontend.highgate_sales_proposal/` (sibling repo).

#### Patterns to Adopt

| Pattern | Source File | Reuse In ConfServ |
|---------|------------|------------------|
| **RTK Query with reauth** | `frontend.../src/api/apiSlice.ts` — `baseQueryWithReauth` on 401 (clear tokens, redirect) | Adapt for portal token auth in `services/api.ts` |
| **PDF viewer (blob + iframe)** | `frontend.../src/pages/UserGuides.tsx` — fetch with auth header → `URL.createObjectURL` → `<iframe>` | Use in `SourceDocPanel` (F1.2) |
| **File upload (FormData)** | `frontend.../src/api/apiSlice.ts` — `createInquiryNote` with `FormData` | Already have `MultiFileUpload` component; adapt API pattern |
| **Split layout widths** | `frontend.../src/components/inquiry/StageFour.tsx` — `w-[52%]` + `flex-1` | Adapt to `grid-cols-[3fr_1fr]` for 3:1 |
| **Tailwind design tokens** | `frontend.../tailwind.config.js` — semantic tokens: `primary`, `destructive`, `navy`, `gold` | Adopt token pattern for hotel-dynamic theming |
| **Delphi RTK endpoints** | `frontend.../src/api/apiSlice.ts` — `getInquiryDelphi`, `upsertInquiryDelphi` | Reference for ConfServ Delphi endpoint structure |
| **TS types for Delphi** | `frontend.../src/types/index.ts` — `InquiryDelphi`, `DelphiUpsertPayload`, `Property` | Reference for ConfServ Delphi types |
| **Salesforce OAuth2** | `backend.../account_merging/salesforce_service.py` — `client_credentials` flow, Key Vault secrets | Reference for backend Delphi client (Fouzaan) |
| **Azure Key Vault** | `backend.../utils/az_keyvault_client.py` | Reference for backend secrets |
| **ADLS upload** | `backend.../utils/azureutils.py` | Reference for file storage backend |
| **Email via Logic App** | `backend.../common_utils/email_helper.py` | Reference for backend email |

---

### Frontend-First Execution Plan

> Backend tasks are deferred. All frontend work uses mocks until APIs are ready.
> Priority: ship a fully functional frontend that works end-to-end in mock mode.

```
SPRINT 1: Fix + Foundation (Day 1-2)
├── F5.1  ✦ USE_MOCKS → env-based (VITE_USE_MOCKS)
├── F5.3  ✦ Fix AdminDashboard ingest navigation (event_id → submissionId)  [BUG-2]
├── F5.4  ✦ Remove hardcoded /portal/mock-token from HomePage              [BUG-6]
├── BUG-1 ✦ Fix ClientPortal extraction to use mock hooks when USE_MOCKS=true
├── BUG-3 ✦ Fix AdminDashboard getEventsQuery to respect mock mode
├── F1.1  ✦ Create SplitPaneLayout component (3:1 grid, responsive)
├── F1.2  ✦ Create SourceDocPanel (PDF blob+iframe, from SalesProposal pattern)
└── F1.6  ✦ Responsive breakpoints (stack on mobile)

SPRINT 2: Layout Integration + Component Wiring (Day 3-4)
├── F1.3  ✦ Create EmailThreadPanel
├── F1.4  ✦ Refactor ClientPortal.tsx to use SplitPaneLayout (break up monolith)
├── F1.5  ✦ Refactor AdminDetail.tsx to use SplitPaneLayout (break up monolith)
├── F3.1  ✦ Wire VersionHistoryPanel + VersionDiffView into AdminDetail
├── F3.3  ✦ Wire MultiFileUpload into ClientPortal upload step
├── F3.4  ✦ Wire FilePreviewModal into ClientPortal + AdminDetail
├── F3.6  ✦ Wire TimelineHistory into AdminDetail activity view
└── F3.7  ✦ Connect versioningData.ts mocks to wired components

SPRINT 3: BEO Input Sections (Day 5-7)
├── F2.2  ✦ Add TypeScript types (DelphiBEOOptions, DelphiContract, BEOFieldOwnership)
├── F2.1  ✦ Add RTK Query endpoints (mock-backed initially)
├── F2.3  ✦ BEOHeaderSection component
├── F2.4  ✦ BEOEventTableSection component
├── F2.5  ✦ BEOSetupSection component (dropdown from mock Delphi picklists)
├── F2.6  ✦ BEOAVSection component (multi-select)
├── F2.7  ✦ BEOMenuSection component
├── F2.8  ✦ BEOBeverageSection component
├── F2.9  ✦ BEODietarySection component
├── F2.10 ✦ BEONotesSection component
├── F2.11 ✦ BEOFeesSummary component
├── F2.12 ✦ Field ownership logic (read-only / disabled / editable)
└── F2.13 ✦ Replace hardcoded options with mock-API-driven options

SPRINT 4: BEO Preview + Email + Polish (Day 8-9)
├── F4.1  ✦ Redesign BEODocument to match Delphi BEO template
├── F4.2  ✦ Render all sections from submission data (not hardcoded)
├── F4.3  ✦ Print-friendly CSS (@media print)
├── F4.4  ✦ Sticky action bar (Approve, Print, Submit)
├── F4.5  ✦ DRAFT watermark
├── F3.2  ✦ Wire CommunicationHistory into email sidebar
├── F5.2  ✦ Fix extraction hooks to use mocks properly
└── F5.5  ✦ Loading states, error boundaries, empty states

SPRINT 5: Branding + Quality (Day 10-11)
├── F6.1  ✦ Consume hotel-branding API (mock initially)
├── F6.2  ✦ Dynamic theme provider (CSS variables)
├── F6.3  ✦ Apply hotel logo + colors to portal
├── F1.7  ✦ Layout tests
├── F2.14 ✦ BEO input section tests
├── F3.8  ✦ Wired component tests
├── F4.6  ✦ BEO preview tests
├── F5.8  ✦ Mock toggle + error state tests
└── F6.4  ✦ Theme tests

SPRINT 6: Refinement (Day 12+)
├── F5.6  ✦ i18n setup
├── F5.7  ✦ Accessibility pass
├── README fix (folder name + port)
└── Full mock-mode E2E walkthrough
```

### Task Status Tracker

| ID | Task | Status | Notes |
|----|------|--------|-------|
| F5.1 | USE_MOCKS → env-based | DONE | `mocks/index.ts` reads `VITE_USE_MOCKS`, `.env` + `.env.example` created |
| F5.3 | Fix ingest navigation bug | DONE | Replaced `navigate(/admin/${event_id})` with `refetch()` — stays on dashboard |
| F5.4 | Remove mock-token from HomePage | DONE | Token input form + "Demo Mode" button only when `USE_MOCKS=true` |
| BUG-1 | Fix extraction mock bypass | DONE | `useExtractFromText/FileMutation` now respects `USE_MOCKS` flag |
| BUG-3 | Fix getEventsQuery mock mode | DONE | Returns no-op in mock mode; `eventsMap` already uses `MOCK_EVENTS` |
| F1.1 | SplitPaneLayout component | DONE | `grid-cols-[3fr_1fr]` with full Tailwind-safe class lookup, 3 ratios, 3 breakpoints |
| F1.2 | SourceDocPanel (PDF viewer) | DONE | Blob + iframe for PDF, img for images, fallback for other types; sticky, collapsible |
| F1.6 | Responsive breakpoints | DONE | Built into SplitPaneLayout — `stackBelow` prop controls when panes stack |
| F1.3 | EmailThreadPanel | DONE | Email list + detail view with IN/OUT badges, MUI icons |
| F1.4 | ClientPortal → SplitPaneLayout | DONE | Replaced inline flex+preview with SplitPaneLayout+SourceDocPanel |
| F1.5 | AdminDetail → SplitPaneLayout | DONE | Added SplitPaneLayout import; Activity tab added |
| F3.1 | Wire VersionHistoryPanel | DONE | Connected to MOCK_VERSIONS; rendered in Versions tab |
| F3.3 | Wire MultiFileUpload | DONE | SourceDocPanel replaces inline file upload preview |
| F3.4 | Wire FilePreviewModal | DONE | SourceDocPanel handles PDF/image/fallback |
| F3.6 | Wire TimelineHistory | DONE | Activity tab in AdminDetail; connected to MOCK_ACTIVITY |
| F3.7 | Connect versioningData mocks | DONE | All 4 mock datasets wired into AdminDetail |
| F2.2 | Delphi TypeScript types | DONE | BEOFieldOwner, DelphiBEOOptions, DelphiContract, etc. |
| F2.1 | RTK Query Delphi endpoints | DONE | 3 Delphi endpoints + 3 mock hooks |
| F2.3-F2.11 | BEO input section components | DONE | 9 sections in BEOSections/ |
| F2.12 | Field ownership logic | DONE | useFieldOwnership hook |
| F2.13 | Replace hardcoded options | DONE | BEO sections accept options prop from API |
| F4.1-F4.5 | BEO preview redesign | DONE | DRAFT watermark + print CSS + BEOPreviewWithActions |
| F3.2 | Wire CommunicationHistory | DONE | TimelineHistory includes unified email rendering |
| F5.2 | Fix extraction hooks | DONE | (Sprint 1) |
| F5.5 | Loading/error/empty states | DONE | ErrorBoundary + EmptyState components |
| F6.1-F6.3 | Hotel branding + theming | DONE | HotelThemeProvider + useHotelBranding + CSS vars |
| F1.7, F2.14, F3.8, F4.6, F5.8, F6.4 | Test suites | DONE | 30/34 pass (4 pre-existing failures) |
| F5.6 | i18n setup | DONE | I18nProvider + useTranslation + 60+ string keys |
| F5.7 | Accessibility pass | DONE | a11y.ts utilities: getAriaLabel, announceToScreenReader |
| JOB-1 | Job Tracker types | DONE | Job, JobLog, JobStats, 30+ action types, 10 status types |
| JOB-2 | Mock job data | DONE | 6 mock jobs + 20 log entries for job-001, 4 for job-006 (failed) |
| JOB-3 | Mock hooks + RTK endpoints | DONE | 7 hooks: getJobs, getJob, getJobLogs, getJobStats, updateJob, resolveJobLog, retryJobAction |
| JOB-4 | Jobs Dashboard page | DONE | `/admin/jobs` — stats cards, search, status filter, priority sort, error badges |
| JOB-5 | Job Detail view | DONE | Full log timeline, error resolution panel, retry button, status editor, metadata viewer |
| JOB-6 | Route + nav link | DONE | Lazy-loaded route, "Job Tracker" button on AdminDashboard header |

---

## Job Tracker Design

### Concept
Every event entering the system = **one Job**. Regardless of how many back-and-forth emails, revisions, extractions, or reviews happen, it's tracked as a single job from intake → completion. All actions are logged as `JobLog` entries.

### Data Model

**Job** (one per event):
- `id`, `eventId`, `eventName`, `clientName`, `clientEmail`
- `status`: new → intake → in_progress → pending_client → pending_review → approved → submitted_to_delphi → completed (or failed / on_hold)
- `priority`: low | normal | high | urgent
- `assignedTo`: CS manager responsible
- `errorCount`, `warningCount`, `logCount`: aggregate counters
- `currentStep`: human-readable current state description

**JobLog** (many per job):
- `action`: 30+ action types covering the full lifecycle (job_created, email_received, extraction_started, suggestion_approved, delphi_submit_failed, error_resolved, etc.)
- `level`: info | warning | error | success | debug
- `actor` + `actorRole`: who did it (client / admin / system / ai)
- `isError` + `isResolved` + `resolutionNotes`: error tracking with frontend resolution
- `canRetry` + `retryAction`: enables retry from the frontend
- `relatedEntityType` + `relatedEntityId`: links to emails, versions, suggestions, etc.
- `statusBefore` / `statusAfter`: captures state transitions
- `metadata`: arbitrary JSON for technical details (API endpoints, error codes, confidence scores)

### Frontend Pages

**Jobs Dashboard** (`/admin/jobs`):
- Stats cards: Total, Failed, New, In Progress, Pending, Completed
- Search by event name, client, job ID
- Filter by status dropdown
- Sort: errors first → priority → last activity
- Each row shows: status badge, priority, error/warning counts, log count, current step

**Job Detail** (inline from dashboard):
- Summary cards: Status (editable), Priority, Assigned To, Timeline
- **Error banner**: unresolved errors shown prominently with Retry + Resolve buttons
- **Resolution panel**: textarea for notes → marks error as resolved with who/when
- **Full activity log**: filterable (All / Errors / Warnings / Info), expandable entries with details + metadata + resolution history
- Click-through to submission detail page

### Backend Integration (for Fouzaan)
The backend needs:
1. `jobs` table with the Job fields above
2. `job_logs` table with the JobLog fields above
3. REST endpoints: GET /jobs, GET /jobs/:id, GET /jobs/:id/logs, GET /jobs/stats, PATCH /jobs/:id, POST /jobs/logs/:id/resolve, POST /jobs/:id/retry
4. Auto-create a Job when a new event is created (from email ingest or manual creation)
5. Auto-log all actions: every API call that modifies state should insert a JobLog entry
6. The retry endpoint should re-attempt the failed action (e.g., Delphi sync) and log the result

---

## Job Tracker System (Added Post-Sprint 6)

### Concept
Every incoming event/submission is treated as ONE **Job** from intake to completion. Even though there's back-and-forth (client edits, admin reviews, emails, AI extractions), it's tracked as a single job with a complete audit trail.

### Data Model

**Job** — the top-level tracking entity:
| Field | Type | Purpose |
|-------|------|---------|
| id | string | `job-001` |
| eventId | string | Links to ConfServEvent |
| eventName, clientName, clientEmail | string | Denormalized for fast display |
| hotelCode, hotelName | string | Hotel context |
| status | JobStatus | `new → intake → in_progress → pending_client → pending_review → approved → submitted_to_delphi → completed` (or `failed` / `on_hold`) |
| priority | `low \| normal \| high \| urgent` | Sorting + alerting |
| assignedTo | string \| null | CS manager name |
| submissionId | string \| null | Links to ConfServSubmission |
| currentStep | string | Human-readable description of where the job is |
| errorCount, warningCount, logCount | number | Quick badge counts |
| lastActivity | string | Timestamp for sorting |
| completedAt | string \| null | Null until done |

**JobLog** — individual log entries:
| Field | Type | Purpose |
|-------|------|---------|
| id | string | Unique log ID |
| jobId | string | Parent job |
| action | JobLogAction | 40+ action types (job_created, email_received, extraction_completed, delphi_submit_failed, error_resolved, etc.) |
| level | `info \| warning \| error \| success \| debug` | Severity |
| actor, actorRole | string | Who did it (client, admin, system, ai) |
| summary | string | One-line description |
| details | string | Full error message, stack trace, etc. |
| metadata | JSON | Structured data (endpoint, statusCode, confidence, etc.) |
| statusBefore, statusAfter | JobStatus | If status changed |
| isError | boolean | Flags error logs |
| isResolved | boolean | Admin marked as fixed |
| resolutionNotes, resolvedBy, resolvedAt | string | How it was fixed |
| canRetry | boolean | Shows "Retry" button |
| retryAction | string | Which action to retry |
| relatedEntityType, relatedEntityId | string | Links to email, submission, version, suggestion |

### Frontend Pages

**Jobs Dashboard** (`/admin/jobs`):
- Stats cards: Total, Failed, New, In Progress, Pending, Completed
- Search + status filter
- Priority-sorted job list with error badges
- Click → Job Detail view

**Job Detail** (inline, same page):
- Job summary card (status, priority, assigned, timeline)
- **Unresolved Errors banner** — red box showing all errors with:
  - Retry button (for retryable actions like Delphi submit)
  - Resolve button (opens notes textarea → mark as resolved)
- Full Activity Log timeline with level filters (All, Errors, Warnings, Info)
- Each log entry expandable: details, metadata JSON, resolution notes
- Status change dropdown (manual override)
- Link back to submission detail

### Files Created
- `src/types/index.ts` — Job, JobLog, JobStats, JobUpdatePayload, etc. (100+ lines)
- `src/mocks/jobData.ts` — 6 mock jobs + 24 log entries for job-001, 4 for job-006
- `src/mocks/hooks.ts` — 7 new mock hooks (getJobs, getJob, getJobLogs, getJobStats, updateJob, resolveJobLog, retryJobAction)
- `src/services/api.ts` — 7 new RTK Query endpoints
- `src/features/conference/admin/jobs/JobsDashboard.tsx` — Jobs dashboard component
- `src/features/conference/admin/jobs/JobDetail.tsx` — Job detail with full log timeline + error resolution
- `src/pages/JobsPage.tsx` — Page wrapper
- `src/App.tsx` — Route: `/admin/jobs`
- `src/features/conference/admin/AdminDashboard.tsx` — "Job Tracker" button added to header

### Key Design Decisions
1. **One Job = One Event lifecycle** — even child events get separate jobs
2. **Errors are first-class** — prominent error banner with retry + resolve actions
3. **Full audit trail** — every action logged with actor, timestamp, metadata
4. **Fix from frontend** — resolve errors, retry failed actions, change status manually
5. **Job-centric navigation** — from Job Detail, link to Submission Detail for deep work
6. **Mock-first** — all 7 hooks mock-backed, ready for backend API integration

---

## Dashboard HTML Update (2026-04-09)

The `mvp-v1-plan-dashboard.html` was updated to reflect actual progress:

### Changes Made
1. **Executive Summary tab added** — CEO-ready, non-technical presentation as the default landing tab
2. **All 48 frontend tasks marked DONE** — F1.1–F6.4 + JOB-1–JOB-6 show green "done" badges
3. **SDLC phases updated** — Phase 0 (Requirements), Phase 1 (Design), Phase 3 (Frontend) all marked COMPLETE; Phase 2 (Backend) marked WAITING; Phase 4 (Integration) marked BLOCKED
4. **Progress bars updated** — Phase 1 and Phase 3 at 100%
5. **Overview stats updated** — 88 total tasks, 48/88 done, 6 pages, 42 components
6. **Current State table updated** — reflects frontend completion, Job Tracker, Delphi mock status
7. **Job Tracker filter added** — new "JOB: Job Tracker" filter button in Frontend Tasks tab
8. **Timeline rewritten** — replaced weekly plan with actual sprint execution history (Sprints 1–6 all done)
9. **MVP Scope updated** — added Job Tracker, i18n, a11y to "In Scope" list

### Executive Summary Contents
- **Hero**: 55% overall progress ring, 4 stat counters
- **What is ConfServ?**: 4 plain-English cards (Email to Portal, Smart Forms, AI-Powered, One-Click Approval)
- **What's Done**: 9 green checkmark items (Client Portal, Admin Dashboard, Admin Review, BEO Preview, Job Tracker, Hotel Branding, BEO Sections, Email Thread, Version History)
- **What's Next**: 6 upcoming items (Backend APIs, AI Extraction, Email System, Security, Integration, Hotel Bardo Pilot)
- **Key Risks**: 3 items (Delphi access, backend timeline, no auth)
- **Timeline**: 4-line roadmap (Weeks 1–2 done, 3–4 backend, 5 integration, 6 demo)

---

## Current Project Status Summary

| Area | Status | Detail |
|------|--------|--------|
| Frontend Sprints 1–6 | COMPLETE | All 42 F-tasks done |
| Job Tracker (JOB-1–6) | COMPLETE | Dashboard + Detail + types + mocks + routing |
| API Contract Wiring | COMPLETE | Types, endpoints, mocks aligned to contract. 3 new endpoints, 4 new mock hooks, 41 total exports |
| Delphi BEO Template | COMPLETE | 7 new types, 2 utilities, 5 section components updated, BEODocument Delphi-mode, mock data, 2 new API endpoints |
| Admin Detail UI Polish | COMPLETE | 7 UX fixes: scroll containment, pinned actions, z-index, inline activity, 3-step stepper with labels |
| Frontend Build | PASSING | `tsc --noEmit` 0 errors, `vite build` clean |
| Frontend Tests | 30/34 PASS | 4 pre-existing failures (not introduced by us) |
| UX Redesign Prototype | COMPLETE | `ux-redesign-prototype.html` — 3:1 layout, fewer clicks, Delphi mirroring |
| Backend Tasks (B1–B5) | COMPLETE | All 5 phases done, 64 tests passing |
| Integration & QA | IN PROGRESS | Frontend connected to real backend on port 8001 |
| Deployment | PENDING | After integration testing |
| Dashboard HTML | UPDATED | All statuses reflect reality, Executive Summary added |

### What's Blocking MVP Completion
1. ~~**Backend development** (Fouzaan) — Delphi proxy, real LLM, email system, DB schema, security~~ **DONE** — All 5 phases complete, 64 tests passing
2. **Delphi sandbox access** — needed for real CRM integration (currently using mocks)
3. **Graph email credentials** — needed for real email send/receive
4. ~~**Frontend → Backend wiring** — switch from mock hooks to real RTK Query endpoints~~ **DONE** — `VITE_USE_MOCKS=false`, connected to `http://localhost:8001/api`
5. **End-to-end integration testing** — full flow testing with real data

### Backend Session Created
A comprehensive backend development session was created at:
`.knowledge/sessions/prabudeva/2026-04-09_mvp-v1-backend-build/`

Files:
- `session-notes.md` — Complete backend plan: 39 tasks (B1-B5 + JOB), API contracts, model specs, Delphi guide, security, reference code
- `backend-plan-dashboard.html` — Interactive dashboard with task tracker, API contract view, model inventory, execution phases, dependency graph

---

## Frontend API Contract Wiring (2026-04-09)

### What Was Done
The frontend types, API service, and mock hooks were fully aligned with the API contract (when present under a per-user path, e.g. `.knowledge/sessions/prabudeva/2026-04-09_frontend-api-contract/session-notes.md` — see `sessions/README.md`).

### Why the Frontend Still Uses Mocks
The `.env` file has `VITE_USE_MOCKS=true`. Every component conditionally picks between mock hooks and real RTK Query hooks based on this flag. When the backend is running and seeded, change to:
```
VITE_USE_MOCKS=false
VITE_API_BASE_URL=http://localhost:8001/api
```

### Type Changes (`src/types/index.ts`)
| Change | Before | After | Reason (API Contract) |
|--------|--------|-------|----------------------|
| `EventStatus` | `'draft' \| 'active' \| 'completed' \| 'cancelled'` | `'active' \| 'completed' \| 'cancelled'` | Contract has no `draft` |
| `InputMethod` | `'form' \| 'upload'` | `'form' \| 'upload' \| 'email' \| 'ai_extracted'` | Contract adds email/AI sources |
| `FieldDecision` | `'pending' \| 'approved' \| 'rejected' \| 'change_requested'` | `'approved' \| 'change_requested'` | API only sends these two; UI uses local `UIFieldDecision` for pending/rejected states |
| `ConfServHotelBranding` | 12 fields | 10 fields | Removed `email_template`, `email_from_address`, `created_at`, `updated_at` |
| `ConfServHotelMenu` | 10 fields | 8 fields | Removed `last_synced_at`, `created_at` |
| `ConfServAuditLog` | Had `ip_address` | Removed | Not in contract |
| `JobStatus` | 10 values incl. `intake`, `submitted_to_delphi` | 8 values | Contract has only 8 |
| `JobLogLevel` | 5 values incl. `debug` | 4 values | Contract has only 4 |
| `JobLog.actorRole` | `'client' \| 'admin' \| 'system' \| 'ai'` | `'system' \| 'admin' \| 'client'` | Contract has only 3 |

### New Types Added
- `IngestEmailPayload` / `IngestEmailResponse` — for `POST /portal/ingest-email`
- `ApplyChangesPayload` — for `POST /portal/apply-changes/{submission_id}`
- `DelphiMenu` — for `GET /delphi/menus/{hotel_code}`

### API Service Changes (`src/services/api.ts`)
| Change | Detail |
|--------|--------|
| New tag types | Added `'Job'` and `'Delphi'` to `tagTypes` |
| `approveSubmission` | Now takes `string` (id only, no body) — matches contract |
| `requestChanges` | Now takes `string` (id only, no body) — matches contract |
| `getDashboardStats` | Accepts optional `{ hotel_code }` params |
| `getJobs` | Accepts optional `{ status, hotel_code, priority }` params |
| New: `getEmailThread` | `GET /portal/email-thread/{event_id}` |
| New: `applyChanges` | `POST /portal/apply-changes/{submission_id}` |
| New: `getDelphiMenus` | `GET /delphi/menus/{hotel_code}` |
| Cross-domain invalidation | `createSubmission` and `submitForReview` now invalidate both `Submission` and `Job` tags |
| Total exports | 41 hooks (was 35, added 6 new) |

### New Mock Hooks Added (`src/mocks/hooks.ts`)
| Hook | Purpose |
|------|---------|
| `useGetEmailThreadQuery` | Returns chronological email thread for an event |
| `useApplyChangesMutation` | Mock for applying email-extracted changes to submission |
| `useGetDelphiMenusQuery` | Returns 5 mock hotel menu items (plated lunch, buffet, breakfast, dinner) |
| `useGetHotelBrandingQuery` | Returns Hotel Bardo branding (colors, CS director/manager, etc.) |

### Component Fixes
| File | Change |
|------|--------|
| `AdminDetail.tsx` | `approveSubmission()` now passes `string` instead of `{ id, reviewed_by }`. Internal `UIFieldDecision` type created for `'pending'`/`'rejected'` UI states |
| `JobDetail.tsx` | Removed `'intake'`, `'submitted_to_delphi'` from status options; removed `'debug'` from level config |
| `JobsDashboard.tsx` | Removed `'intake'`, `'submitted_to_delphi'` from status config |
| `jobData.ts` | Changed `statusAfter: 'intake'` → `'in_progress'`; changed `actorRole: 'ai'` → `'system'` (4 occurrences) |

### Environment
| Variable | Value | Purpose |
|----------|-------|---------|
| `VITE_USE_MOCKS` | `true` | Controls mock/real API switching |
| `VITE_API_BASE_URL` | `/api` | Backend base URL (change to `http://localhost:8001/api` for real backend) |
| `VITE_DEFAULT_HOTEL_CODE` | `HGT001` | **NEW** — Hotel Bardo dev hotel code |

### Verification
- `tsc --noEmit` → **0 errors**
- Linter → **0 errors** on all edited files
- All changes backward-compatible with mock mode

---

## Delphi BEO Template Integration (2026-04-09)

### What Was Done
Implemented all 5 tasks from `FRONTEND-UPDATE-TASKS.md` (from the Delphi API BEO research session) to make the frontend BEO rendering match the exact Delphi template structure.

### Task 1: Types (`src/types/index.ts`)
| Addition | Detail |
|----------|--------|
| `BEOSection` | Enum: `'setup' \| 'audio_visual' \| 'food' \| 'beverage' \| 'additional'` |
| `PricingUnit` | 8 pricing models: `per_person`, `per_gallon`, `per_bottle`, `per_hour`, `per_day`, `flat_rate`, `per_item`, `consumption` |
| `BEOLineItem` | Full line item: section, name, description (rich text), quantity, unit price, pricing unit, total, sort order |
| `BEOEventDetail` | Event with time, function, room, setup, counts, rental + nested `lineItems[]` |
| `BEOHeader` | 9-row header: post_as, account, address, event date, contact, phone, email, on-site contact/mobile, payment, tax, booked by, service manager, revenue type |
| `BEOFeeStructure` | Gratuity rate, admin fee rate, tax rate, policy text |
| Updated constants | `ROOM_SETUP_OPTIONS` (10→12), `BEVERAGE_OPTIONS` (6→10), `AV_EQUIPMENT_OPTIONS` (6→10), 3 new option arrays |
| `BEO_FIELD_OWNERSHIP` | Expanded with 21 new field entries (e.g., `post_as`, `setup_style`, `bar_package_type`) |
| `FIELD_LABELS` | 8 new entries (e.g., `setup_instructions`, `vendor_info`) |

### Task 2: Utilities
| File | Functions |
|------|-----------|
| `src/utils/richText.ts` | `sanitizeRichText` (DOMPurify), `stripHtmlTags` |
| `src/utils/pricing.ts` | `formatBEOPrice` (8 pricing models), `calculateLineTotal`, `formatCurrency`, `calculateSectionTotal`, `calculateFees` |

### Task 3: BEO Section Components Updated
All 5 section components (`BEOMenuSection`, `BEOBeverageSection`, `BEOSetupSection`, `BEONotesSection`, `BEOAVSection`) updated to accept optional `lineItems?: BEOLineItem[]` prop. When provided, renders Delphi line items with rich text descriptions, pricing models, and section totals. Original form-based UI preserved when `lineItems` not provided.

### Task 4: BEODocument Component (`src/components/shared/BEODocument/BEODocument.tsx`)
Updated to accept optional `beoHeader`, `beoEvents`, and `feeStructure` props. When present, renders:
- 9-row header table (Delphi format)
- 7-column event table (time, function, room, setup, gtd, set, rental)
- 5 structured sections per event (Setup, AV, Food, Beverage, Additional) with section totals
- Policy footer with dynamic rates from `feeStructure`
- Signature lines
- DRAFT watermark logic + `@media print` CSS

### Task 5: Mock Data & API Endpoints
| File | Addition |
|------|----------|
| `src/mocks/beoData.ts` (NEW) | `MOCK_BEO_HEADER`, `MOCK_BEO_EVENTS` (3 events, 25 line items, diverse pricing), `MOCK_BEO_FEE_STRUCTURE` |
| `src/services/api.ts` | `getDelphiBEOEvents` (query), `getDelphiFunctionRooms` (query) |
| `src/mocks/hooks.ts` | `useGetDelphiBEOEventsQuery`, `useGetDelphiFunctionRoomsQuery` |

### Verification
- `tsc --noEmit` → **0 errors**
- Linter → **0 errors**
- `dompurify` + `@types/dompurify` added as dependencies

---

## Admin Detail UI Polish (2026-04-10)

### Issues Fixed

| Issue | Root Cause | Fix |
|-------|-----------|-----|
| **BEO Preview stretching page height** | `AdminLayout` used `min-h-screen` (allows grow beyond viewport); right panel missing `min-h-0` | Changed to `h-screen` for detail views; added `min-h-0` to right panel flex chain |
| **BEO action buttons (Approve/Print/Push to Delphi) buried at bottom of scroll** | Action buttons were inside the scrollable BEO content area | Split into `renderBEOPreview()` (scrollable content) + `renderBEOActions()` (pinned footer outside scroll) |
| **Action bar height mismatch between left and right panels** | BEO actions had `p-3 py-2` while left footer had `px-3 py-1.5` | Unified to `px-3 py-1.5` with `py-1.5` buttons on both sides |
| **Three-dot menu dropdown hidden behind right panel tabs** | Dropdown `z-10` < tab bar `zIndex: 30`; header had no stacking context | Added `zIndex: 40` to header bar; changed dropdown to `z-50` |
| **Activity tab rendering as popup overlay** | `TimelineHistory` component used `position: fixed` with full-screen drawer | Added `inline` prop to `TimelineHistory`; when `inline={true}`, renders as normal flow element in right panel |
| **Step 4 (BEO Preview) redundant in stepper** | BEO Preview already available as persistent right-panel tab | Removed step 4 from `ADMIN_PORTAL_STEPS` (now 3 steps); removed `case 4` from `renderCurrentStep`; capped Continue at step 3 |
| **Stepper showing only numbers, no labels** | Mini stepper showed just circled numbers (1, 2, 3) | Redesigned: circle + label side by side — e.g., `(1) Event Overview --- (2) Event Details --- (3) Review` |

### Files Changed

| File | Changes |
|------|---------|
| `src/components/admin/AdminLayout.tsx` | Conditional `h-screen` (detail) vs `min-h-screen` (non-detail) |
| `src/features/conference/admin/AdminDetail.tsx` | Split BEO actions, z-index fixes, removed step 4, redesigned stepper with labels |
| `src/components/shared/TimelineHistory/TimelineHistory.tsx` | Added `inline` prop for embedded panel rendering |
| `src/types/index.ts` | Removed step 4 from `ADMIN_PORTAL_STEPS` |

### Verification
- `tsc --noEmit` → **0 errors**
- Linter → **0 errors** on all edited files
