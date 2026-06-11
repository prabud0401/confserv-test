# T10 — Implementation plan (Delphi sync management)

## Problem

`/settings/delphi-sync` shows **Property | Catalog | Bookings | Reference** as **read-only** operation cards. Pulls are triggered from **five different places** in the app. CS cannot see **what was pulled**, **when**, or **run the right pull** before fixing the booking list (T1).

## Phases

### Phase 1 — Operational table + Pull now (MVP)

1. Replace card-only layout with **DataTable** (or shared table component) per tab.
2. **Pull now** buttons call existing APIs:
   - Property: `POST /api/booking-events/properties/sync-workbook`
   - Catalog: `POST /api/booking-events/properties/{id}/pull-templates`
   - Bookings: `POST /api/booking-events/bookings/sync-today` with body from form
3. Property dropdown: active `confserv_property` rows (requires workbook sync first).
4. Bookings form: `status_filters[]`, `created_start`, `created_end` presets:
   - **Future definites** (T1 alignment): definite + start ≥ today
   - **Prospect + definite** (header pill parity)
5. Show API response inline (counts, warnings) as **last result**.

### Phase 2 — Persist last run

1. BE: insert row on each pull (operation_key, property_id, params, result, user_id).
2. FE: load last run on page open.
3. Optional: link to debug log blob if BE returns `debug_log`.

### Phase 3 — Enable / schedule (later)

1. `enabled` flag per operation (stored in DB).
2. Scheduled pulls via existing job infrastructure (`ConfServDelphiSync` model in design docs).

## Bookings pull parameters (T1 critical)

From `delphi-sync-catalogue.md` — `sync-today`:

```json
{
  "status_filters": ["definite"],
  "created_start": "2026-05-23",
  "created_end": "2027-05-23"
}
```

Or `booking_name_search` for ad-hoc (max 200 rows).

**Not** “created today only” — matches Barath Fri 2026-05-22: all future definites.

## Sub-pulls (Catalog tab)

`pull-templates` runs 4 steps sequentially — v1 treats as **one row** with **Pull now**. Phase 3+ can expand sub-rows for templates / items / sections if BE exposes split endpoints.

## Reference tab

Keep `DELPHI_SYNC_ENV_VARS`, recommended order, links to catalogue markdown — no actions.

## Testing

1. Run workbook → select Hotel Bardo → catalog pull → bookings pull (future definite preset).
2. Open `/cs/bookings` — verify definite rows match pull params.
3. Re-run with different date range — last run updates.

---

## New chat prompt

```
ConfServ T10 — Delphi sync control plane at /settings/delphi-sync.

Goal: Make Property | Catalog | Bookings | Reference tabs FUNCTIONAL — management table with Pull now, parameters, last run. This blocks T1 (booking list needs correct sync-today pulls for all future definites).

Read first:
- projects/.knowledge_confserv/sessions/prabudeva/2026-05-23-task-t10-delphi-sync-management/README.md
- projects/.knowledge_confserv/sessions/prabudeva/2026-05-23-task-t10-delphi-sync-management/PLAN.md
- projects/.knowledge_confserv/docs/delphi-sync-catalogue.md

Code:
- FE: D:\BlueOcean main\ConfServ\frontend.highgate_conference_services\src\features\settings\DelphiSyncPanel.tsx
- FE: src/features/settings/delphiSyncCatalog.ts
- FE: src/pages/admin/DelphiSyncSettingsPage.tsx
- BE: booking-events sync-workbook, pull-templates, bookings/sync-today

Phase 1 only: table + Pull now + property selector + bookings preset "future definites". Reuse existing API mutations. Minimal new SQL unless needed for last_run.
```
