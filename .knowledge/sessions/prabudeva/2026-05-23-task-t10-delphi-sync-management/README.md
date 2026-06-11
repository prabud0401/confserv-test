# Task T10 — Delphi sync control plane (`/settings/delphi-sync`)

| Field | Value |
|-------|-------|
| **Task ID** | **T10** |
| **Priority** | **P0 — before T1 follow-up & T5** |
| **Owner** | Prabudeva |
| **Status** | **Partial ✅ (2026-05-25)** — Pull now on Settings + Property sync; merged **main**; Phase 2 (SQL last-run) optional |
| **Ship log** | [`SESSION.md`](./SESSION.md) · [`2026-05-25-property-catalog-merge-shipped`](../2026-05-25-property-catalog-merge-shipped/SESSION.md) |
| **Parent** | [**P1** Larissa delivery](../2026-05-21-parent-p1-larissa-delivery/README.md) (data for CS list) |
| **Blocks** | [**T1**](../2026-05-19-task-01-admin-booking-list/README.md) follow-up — wrong/missing pulls → wrong rows on `/cs/bookings` |
| **Related** | [**T2**](../2026-05-19-task-02-delphi-lifecycle/README.md) (status filters), [**T5**](../2026-05-19-task-05-side-by-side-preview/README.md) (after list data is trustworthy) |
| **Index** | [`../2026-05-19-internal-daily-tasks/README.md`](../2026-05-19-internal-daily-tasks/README.md) |
| **Plan** | [`PLAN.md`](./PLAN.md) |
| **Audit & E2E plan** | [`AUDIT_AND_IMPLEMENTATION_PLAN.md`](./AUDIT_AND_IMPLEMENTATION_PLAN.md) |
| **FE branch** | `feature/2026-05-23-task-t10-delphi-sync-management` (from `dev`) |
| **BE branch** | `feature/2026-05-23-task-t10-delphi-sync-management` (from `dev`; Phase 2) |

---

## Goal

Turn **Settings → Delphi sync** (`/:prefix/settings/delphi-sync`) from a **read-only catalogue** into an **end-to-end control plane**: what to pull, when to pull, what to skip, and **Pull now** — per property, with audit of last run and row counts.

Without this, **T1** (future definites, tabs, archive rules) cannot be validated — the list only shows what `sync-today` and catalog pulls bring in.

---

## Shipped with Property work (2026-05-25)

- **Property → Delphi sync** (`/:prefix/property/sync`) — Property / Catalog / Bookings pull tabs, property-scoped UI
- **Settings → Delphi sync** — same `features/delphiSync/` components; permission `cs.settings.delphi_sync`
- **Merged main:** FE PR **5453**, BE PR **5454** (feat→dev **5449** / **5450**)
- **Doc:** `docs/cs-property-admin.md` · session `sessions/prabudeva/2026-05-25-property-catalog-merge-shipped/SESSION.md`

**Still open for full T10:** persist last run to `confserv_delphi_sync_run` (migration `2026-05-25_delphi_sync_run.sql`); operations table with enable/disable + schedule (v1 was Pull now + session/local last run).

**Follow-up shipped 2026-05-26:** [Property bookings full pull](../2026-05-26-task-property-bookings-full-pull/README.md) — `sync-today` filters on `nihrm__ArrivalDate__c` (not `CreatedDate`); master preset **All bookings (from today)**; API `arrival_start` / optional `arrival_end`. Azure PRs 5502–5505 → `dev` + `main`.

**Follow-up shipped 2026-05-27:** Same session — ODBC **07002** fix (`sql_batches.py`, PRs **5513**/**5514**); property-scoped `property_salesforce_ids` on property sync page + gunicorn 300s timeout (PRs **5518**–**5521**).

---

## Current state (2026-05-23 baseline)

| Layer | What exists |
|-------|-------------|
| **UI route** | `/:prefix/settings/delphi-sync` — `DelphiSyncSettingsPage.tsx` |
| **Panel** | `src/features/delphiSync/` — modular components + thin `settings/DelphiSyncPanel` re-export |
| **Catalog data** | `features/delphiSync/catalog.ts` (re-exported from `settings/delphiSyncCatalog.ts`) |
| **APIs (BE)** | 4 POST pulls already implemented (workbook, pull-templates, sync-today, legacy `/sync`) |
| **UI triggers today** | Scattered: `/manage/properties`, property detail, `/cs/bookings` sync pill, `PullButton`, `/manage/bookings` toolbar |

**Gap:** No single table to **enable/disable**, **configure parameters** (date range, status filters, property scope), **run on demand**, or **see last sync result** for each operation.

---

## Target UX (management table)

One **operations table** (or table per tab) with rows = each pull operation from the catalogue.

| Column (proposed) | Purpose |
|-------------------|---------|
| **Operation** | e.g. Property workbook sync, Catalog pull, Booking sync-today |
| **Scope** | Portfolio / Property / Booking |
| **Enabled** | Include in scheduled / manual runs |
| **Property** | Which hotel (when scope = property) |
| **Parameters** | status_filters, created_start/end, booking_name_search, env limits |
| **Schedule** | Manual only (v1) or cron hint (later) |
| **Last run** | Timestamp, user |
| **Last result** | Counts, errors, duration |
| **Actions** | **Pull now**, View log |

**Tabs** (keep existing):

1. **Property** — workbook bulk + single property refresh  
2. **Catalog** — combined `pull-templates` (+ sub-steps: templates, items, sections)  
3. **Bookings** — `sync-today` (primary) vs legacy `/sync` (disabled by default)  
4. **Reference** — env vars, recommended order, SF objects / local tables (read-only help)

**v1 scope:** Wire **Pull now** to existing POST endpoints; persist **last run** in SQL or local job table; property selector from `confserv_property`.

**Out of v1:** Full cron scheduler, per-sub-step toggle inside catalog pull (unless BE already supports flags).

---

## Acceptance criteria

- [x] **Property tab:** Workbook + per-property pulls — Settings + `/:prefix/property/sync`
- [x] **Catalog tab:** `pull-templates` + counts — property-scoped panels
- [x] **Bookings tab:** `sync-today` with presets (future definites, prospect+definite) + result display
- [x] **Reference tab:** Docs + env vars + recommended order
- [ ] **Last run** persisted in SQL (`confserv_delphi_sync_run`) — DDL ready; session/local today
- [x] **Recommended order** in UI copy
- [x] Pulls usable before T1 list work — preset for future definites documented
- [x] Permissions: `cs.settings.delphi_sync` (+ `cs.settings.property` on Property nav)

---

## Code hints (start here)

| Repo | Path |
|------|------|
| **FE page** | `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services\src\pages\admin\DelphiSyncSettingsPage.tsx` |
| **FE panel** | `src/features/settings/DelphiSyncPanel.tsx` |
| **FE catalogue** | `src/features/settings/delphiSyncCatalog.ts` |
| **FE nav** | `src/features/settings/settingsNav.ts` |
| **BE pulls** | `backend.highgate_conference_services` — `booking_events` routes: `sync-workbook`, `pull-templates`, `bookings/sync-today` |
| **Docs** | `projects/.knowledge_confserv/docs/delphi-sync-catalogue.md` |
| **Prior session** | [`2026-05-20_cs-property-settings-delphi-sync`](../2026-05-20_cs-property-settings-delphi-sync/SESSION.md) (read-only tab) |

**Reuse:** Existing RTK/mutations for sync if present (`useSyncBookingsToday`, property pull hooks); extend `DelphiSyncPanel` with table + actions instead of greenfield page.

**Possible BE addition:** `confserv_delphi_sync_run` table (operation_key, property_id, params_json, started_at, finished_at, result_json) — check design doc `08_data-flow-and-integrations.md` (`ConfServDelphiSync`).

---

## Dependency on T1

| T1 need (Fri call) | T10 provides |
|--------------------|--------------|
| All **future definites** on list | Bookings pull: `status_filters: [definite]` + date range **from today forward** |
| Correct property scope | Property + catalog scoped to **one hotel** |
| Prospect / Archive tabs | Pull prospect + definite; archive rules stay in T1 UI |

**Order:** **T10 first** (trustworthy pulls) → **T1 follow-up** (list filters/flags) → **T5** (three panels).

---

## Use in a new chat

Copy the block from [`PLAN.md`](./PLAN.md) § **New chat prompt**.

---

*Created 2026-05-23 — prerequisite for T1 booking list data correctness.*
