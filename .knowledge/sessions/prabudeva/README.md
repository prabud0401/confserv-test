# ConfServ sessions — `prabudeva`

Work-in-progress notes for **Highgate Conference Services** (portal, Delphi mirror, Azure SQL).

**Convention:** `sessions/prabudeva/<YYYY-MM-DD-short-slug>/README.md` plus optional `PLAN.md` or deep-dive docs in the same folder.

| Session | Topic | Status |
|---------|-------|--------|
| [2026-05-28-task-beo-sections-catalog-flags](./2026-05-28-task-beo-sections-catalog-flags/README.md) | **P0/P1** BEO section order, Set field, property catalog admin (CAT-2), External/Internal flags (CAT-3) | **Shipped** 2026-05-28 |
| [2026-05-26-task-property-bookings-full-pull](./2026-05-26-task-property-bookings-full-pull/README.md) | **P0** Property booking pull — arrival date + SQL batching (07002) + property-scoped pull; PRs **5502**–**5521** → **main** | **Complete** |
| [2026-05-26-task-event-line-items-clear-delete](./2026-05-26-task-event-line-items-clear-delete/SESSION.md) | **Event workspace UI** + bulk line-item clear; PRs **5500**/**5501** → **main** | **Complete** |
| [2026-05-25-t5-extraction-source-dnd-shipped](./2026-05-25-t5-extraction-source-dnd-shipped/SESSION.md) | T5 extraction Phase 2, source line DnD, History Source tab; PRs **5486**/**5487** → **main**; DDL dev+prod | **Complete** |
| [2026-05-25-t5-event-workspace-shipped](./2026-05-25-t5-event-workspace-shipped/SESSION.md) | T5 booking events workspace, compose email; PRs **5467**–**5470** → **main** | **Complete** |
| [2026-05-25-property-catalog-merge-shipped](./2026-05-25-property-catalog-merge-shipped/SESSION.md) | Property catalog unify, merge API, Delphi on Property; PRs **5453**/**5454** → **main** | **Complete** |
| [2026-05-23-task-t10-delphi-sync-management](./2026-05-23-task-t10-delphi-sync-management/SESSION.md) | **T10** Delphi sync control plane | **Partial ✅** (main **5453**/**5454**; Phase 2 SQL optional) |
| [2026-05-22-p4-email-identities-shipped](./2026-05-22-p4-email-identities-shipped/SESSION.md) | **P4** EM-1…EM-6 shipped + CS/Clients UX + security hardening | **Complete** |
| [2026-05-22-task-bug-booking-table-columns](./2026-05-22-task-bug-booking-table-columns/README.md) | **BUG-1** — column editor 0 of 0 | **Fixed on prod** (`apply_confserv_table_view_ddl`) |
| [2026-05-22-sprint-1-3-merge](./2026-05-22-sprint-1-3-merge/SESSION.md) | Sprint 1+3 UX/workflow; table pin + action gap; PRs **#5403** / **#5404** → **main** | Complete |
| [2026-05-22-ux-audit-enhancement-plan](./2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md) | Full UX audit + Sprint 1/3 implementation log | Complete |
| [2026-05-21-staff-nav-layout-cleanup](./2026-05-21-staff-nav-layout-cleanup/SESSION.md) | User Access layout tokens, remove CS Jobs duplicate, sidebar MAIN/INSIGHTS/MANAGE/ADMIN; PRs #5394–#5397 → **main** | Complete |
| [2026-05-21-portal-streamline](./2026-05-21-portal-streamline/SESSION.md) | Dynamic `/:prefix` routes, bookings UX, blank page fix | Complete |
| [2026-05-21_initiate-modal-in-place](./2026-05-21_initiate-modal-in-place/SESSION.md) | Initiate portal link modal on current page (#5389) | Complete |
| [2026-05-20_cs-property-settings-delphi-sync](./2026-05-20_cs-property-settings-delphi-sync/SESSION.md) | Property settings, Delphi sync tab, CS shell, Add line item drawer, dev→main PRs !5352/!5353 | Complete |
| [2026-05-19-internal-daily-tasks](./2026-05-19-internal-daily-tasks/README.md) | **Task hierarchy** — 4 parents (P1–P4), EM-1…EM-6 | Active |
| [2026-05-22-parent-p4-email-identities](./2026-05-22-parent-p4-email-identities/README.md) | **P4** — Email registry, client contacts, welcome, initiate, OTP (EM-1…EM-6) | **Complete** |
| [2026-05-21-parent-p1-larissa-delivery](./2026-05-21-parent-p1-larissa-delivery/README.md) | **P1** — Larissa delivery (PROD-1, T1, T7, T4) | In progress |
| [2026-05-21-parent-p2-delphi-lifecycle](./2026-05-21-parent-p2-delphi-lifecycle/README.md) | **P2** — Delphi lifecycle (T2, T3, T9) | Open |
| [2026-05-21-parent-p3-extraction-workspace](./2026-05-21-parent-p3-extraction-workspace/README.md) | **P3** — Extraction workspace (T5, T6, T8) | In progress |
| [2026-05-21-task-prod-deploy](./2026-05-21-task-prod-deploy/README.md) | PROD-1 — Prod deployment → **P1** | **Closed** |
| [2026-05-19-task-01-admin-booking-list](./2026-05-19-task-01-admin-booking-list/README.md) | T1 — Admin booking list + Sales filters | In review |
| [2026-05-19-task-02-delphi-lifecycle](./2026-05-19-task-02-delphi-lifecycle/README.md) | T2 — Delphi lifecycle doc | Open |
| [2026-05-19-task-03-delphi-email-trigger](./2026-05-19-task-03-delphi-email-trigger/README.md) | T3 — Email trigger clarification | Open |
| [2026-05-19-task-04-larissa-onboarding-pack](./2026-05-19-task-04-larissa-onboarding-pack/README.md) | T4 — Larissa explore-only email (draft → Barath) | In progress |
| [2026-05-19-task-05-side-by-side-preview](./2026-05-19-task-05-side-by-side-preview/README.md) | T5 — Side-by-side preview | In progress |
| [2026-05-19-task-06-delphi-label-cleanup](./2026-05-19-task-06-delphi-label-cleanup/README.md) | T6 — Delphi catalog label cleanup | Deferred |
| [2026-05-19-task-08-booking-event-terms](./2026-05-19-task-08-booking-event-terms/README.md) | T7 — Booking/event terms | Open |
| [2026-05-19-task-09-multi-event-beo](./2026-05-19-task-09-multi-event-beo/README.md) | T8 — Multi-event BEO | Open |
| [2026-05-19-task-11-delphi-booking-walkthrough](./2026-05-19-task-11-delphi-booking-walkthrough/README.md) | T9 — Delphi walkthrough | Open |
| [2026-05-19-automation-repo-cleanup](./2026-05-19-automation-repo-cleanup/README.md) | Automation (`highgate_conference_services`) cleanup: remove root sample PDF, unused `adls_download` / empty `process` package; `pytest.ini` | Complete |
| [2026-05-19-backend-repo-cleanup](./2026-05-19-backend-repo-cleanup/README.md) | Backend cleanup: remove orphan data fixtures; shared `event_item_rows` + changelog accept/last-change helpers | Complete |
| [2026-05-19-frontend-repo-cleanup](./2026-05-19-frontend-repo-cleanup/README.md) | Frontend dead-code removal: orphan client/admin pages, unused jobs queue UI, mock assets; `Step1` → `EventsPage`; prototype admin URLs redirect to inbox | Complete |
| [2026-05-17-confserv-inbox-queue](./2026-05-17-confserv-inbox-queue/README.md) | Operational inbox/queue: enriched `GET /jobs/queue`, auto-create PENDING, shared `ConfServInbox` component, admin+internal layouts, property filter context, Delphi sync button | Code complete |
| [2026-05-17-booking-job-table](./2026-05-17-booking-job-table/README.md) | `confserv_booking_job` — 1:1 processing row per booking; statuses + session link; internal Jobs UI; DDL in `database/` | Code complete — **run DDL on dev DB** ([04-deployment](./2026-05-17-booking-job-table/04-deployment.md)) |
| [2026-05-17-domain-tables-and-connections](./2026-05-17-domain-tables-and-connections/README.md) | Domain mirror tables + connections (excl. auth/RBAC) | Complete |
| [2026-05-15-delphi-property-booking-events-sync](./2026-05-15-delphi-property-booking-events-sync/README.md) | Full Delphi → Azure SQL mirror: 9 tables (bookings, events, items, templates, sections, rev-class, property items), ADLS template upload, internal admin UI, BEO data model analysis | Complete |
| [2026-05-12_internal-enterprise-portal-ui-spec](./2026-05-12_internal-enterprise-portal-ui-spec/SESSION.md) | Internal enterprise portal UI spec | Complete |
| [2026-05-07_conf-serv-internal-daily](./2026-05-07_conf-serv-internal-daily/SESSION.md) | Internal daily — tasks, plan, BEO mapping alignment | Complete |
| [2026-05-05_confserv-design-analysis](./2026-05-05_confserv-design-analysis/SESSION.md) | Design analysis: gaps, improvements, admin/client/BEO solutions, roadmap | Complete |
| [2026-05-01_conf-serv-flow-redesign](./2026-05-01_conf-serv-flow-redesign/SESSION.md) | Conference services flow redesign | Complete |
| [2026-04-27_delphi-field-research](./2026-04-27_delphi-field-research/SESSION.md) | Delphi field research | Complete |
| [2026-04-23_azure-repos-git-sync](./2026-04-23_azure-repos-git-sync/SESSION.md) | Azure Repos git sync | Complete |
| [2026-04-22_knowledge-sessions-layout](./2026-04-22_knowledge-sessions-layout/SESSION.md) | Knowledge sessions layout convention | Complete |
| [2026-04-22_engineering-auth-parity](./2026-04-22_engineering-auth-parity/SESSION.md) | Engineering auth parity | Complete |
| [2026-04-21_portal-rework-baseline](./2026-04-21_portal-rework-baseline/PORTAL_REWORK_BASELINE.md) | Portal rework baseline | Complete |
