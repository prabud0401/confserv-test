# BUG-1 — Booking table columns empty on deployed dev

| Field | Value |
|-------|-------|
| **Task ID** | **BUG-1** |
| **Priority** | **P0 — #1 next** |
| **Type** | Frontend bug (likely FE + BE/DB) |
| **Owner** | Prabudeva |
| **Status** | **Fixed on prod** (2026-05-22 — `apply_confserv_table_view_ddl`) |
| **Reported** | 2026-05-22 |
| **Environment** | Deployed **dev** (not reproducing locally with full stack) |
| **Session** | [`SESSION.md`](./SESSION.md) |
| **Index** | [`../2026-05-19-internal-daily-tasks/README.md`](../2026-05-19-internal-daily-tasks/README.md) |

## Symptom

Both column editors show **“0 of 0 columns visible”** with an empty list — no toggles, no reorder handles:

1. **Bookings list** → Action column header → **Booking table columns** drawer (`BookingTableColumnsDrawer`)
2. **Settings → Main tables → Booking table** tab (`TableViewColumnEditor`)

Screenshots saved in session folder / user report 2026-05-22.

## Expected

- Column catalog loads for view key **`admin.bookings`**
- User can show/hide/reorder columns; footer shows e.g. **“12 of 18 columns visible”**
- Save / Reset persist via table-view preference API

## Likely cause (investigate first)

| Layer | Check |
|-------|--------|
| **DB seed** | Deployed dev missing `[confserv].[confserv_table_view]` + `confserv_table_view_column` rows for `admin.bookings`. Run `python manage.py apply_confserv_table_view_ddl` on dev DB. |
| **API** | `GET /api/.../table-views/admin.bookings` returns empty `columns[]` or 404/500 (check Network tab on deployed dev). |
| **Frontend** | `TableViewColumnEditor` uses `detail?.columns ?? []` — no fallback to `registry.ts` / `getAdminBookingColumnDefs()` when API catalog is empty. |

## Code pointers

| Repo | Path |
|------|------|
| FE drawer | `src/features/bookings/BookingTableColumnsDrawer.tsx` |
| FE editor | `src/features/tableViews/TableViewColumnEditor.tsx` |
| FE settings tab | `src/pages/admin/TableColumnsSettingsPage.tsx`, `mainTablesConfig.ts` |
| FE registry fallback | `src/features/tableViews/registry.ts`, `useTableView.ts` |
| BE DDL + seed | `conference_services/table_views/management/commands/apply_confserv_table_view_ddl.py` |
| BE API | `conference_services/table_views/api/routes.py` |

## Acceptance criteria

- [ ] Deployed dev: Booking table column editor lists all catalog columns (not 0 of 0)
- [ ] Bookings list drawer and Settings → Main tables → Booking table behave the same
- [ ] Save / Reset work; table reflects hidden/reordered columns after refresh
- [ ] Document fix in session log (seed run vs code fallback vs API fix)

## Blocks

- CS operators cannot customize bookings table on deployed dev until fixed
- Should be done **before** T7 / Sprint 2 polish
