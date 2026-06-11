# Task — Bookings table sort, default columns & filter options

| Field | Value |
|-------|-------|
| **Slug** | `2026-06-03-task-bookings-table-sort-columns-filters` |
| **Task ID** | **T1-POLISH** (extends [**T1**](../2026-05-19-task-01-admin-booking-list/README.md)) |
| **Priority** | **P0** — Barath ask before / around Tue **2026-06-03** client call |
| **Owner** | Prabudeva |
| **Status** | **Ready to start** |
| **Session** | [`SESSION.md`](./SESSION.md) |
| **Parent** | [**P1** Larissa delivery](../2026-05-21-parent-p1-larissa-delivery/README.md) |
| **Task board** | [`2026-05-19-internal-daily-tasks`](../2026-05-19-internal-daily-tasks/README.md) · row **#4** |
| **Source** | [2026-05-29 internal MEETING](../../meetings/2026-05-29_conf-serv-internal-daily/MEETING.md) · [2026-05-25 internal](../../meetings/2026-05-25_conf-serv-internal-daily/MEETING.md) (definite-first + arrival filter) |
| **Related** | [Ileana Delphi list view](../../meetings/2026-05-29_ileana-delphi-list-view/EMAIL-THREAD.md) — align filters/columns with Delphi **Bookings** tab (pending) |
| **Repos** | `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services` · `backend.highgate_conference_services` (if sort/filter API gaps) |
| **Prod URL** | https://highgate-conference-services.blueoceansp.ai/cs/bookings |

---

## Goal

Polish **`/cs/bookings`** (and shared `CsBookingsTable` admin variant):

1. **Default sort** — sensible order for CS (likely **arrival date ascending**, nearest event first).  
2. **Default column order** — reorder seed / registry so key columns appear in a demo-friendly sequence without manual column editor setup.  
3. **Filter options** — finish **Barath-requested** toolbar filters (initiation state, assignee, etc.) so CS can narrow the list without column-header-only filters.

---

## Current prod snapshot (2026-06-03)

Hotel Bardo · **Definite** tab · **Jun 1+** date pill · **All initiation** · **All assignees**

| # | ACTION | ARRIVAL | BOOKING | OWNER | ACCOUNT | DEPARTURE | STATUS | INITIATED |
|---|--------|---------|---------|-------|---------|-----------|--------|-----------|

**Issues observed:**

- Rows **not sorted by arrival** (e.g. Sep → Dec → Jun mixed).  
- Column order puts **Arrival before Booking** — may not match Barath demo preference.  
- **Initiated** column all **No** — verify filter wiring vs job queue.  
- Filter dropdowns present but options may be incomplete vs Barath ask.

Screenshot: user report 2026-06-03 (ConfServ `/cs/bookings`).

---

## Acceptance criteria

### Sort

- [ ] Default sort on load: **arrival date ascending** (or confirm Barath preference in SESSION log).  
- [ ] Sort persists per user/tab where table-view prefs allow.  
- [ ] Header click sort still works for arrival / booking / departure.

### Default column order

- [ ] Update **`admin.bookings`** seed + FE registry default order (not only per-user prefs).  
- [ ] Proposed default (confirm in chat): `#` · **Action** · **Booking** · **Arrival** · **Departure** · **Account** · **Owner** · **Status** · **Initiated** · *(optional cols hidden by default)*.  
- [ ] Column editor + Settings → Main tables still match catalog.  
- [ ] Existing user prefs: decide migrate vs reset-on-next-login (document choice).

### Filter options

- [ ] **Initiation** filter: Not initiated / Initiated / All (matches **Initiated** column + job queue).  
- [ ] **Assignee** filter: All / Me / Unassigned / specific owner.  
- [ ] **Definite** tab default (definite-first — already shipped; verify).  
- [ ] **Arrival date range** default remains forward-looking (e.g. today or Jun 1+ preset — verify preset label).  
- [ ] Filters compose with bucket tabs (Definite / Prospect / Archive).

### Smoke

- [ ] Bardo-only property scope — list loads, filters reduce row count correctly.  
- [ ] Barath sign-off on `/cs/bookings` demo path.

---

## Code pointers

| Area | Path (frontend repo) |
|------|----------------------|
| Main table | `src/features/bookings/CsBookingsTable.tsx` |
| Filter bar | `src/features/bookings/CsBookingsFiltersBar.tsx` (or co-located filters) |
| Date range pill | `CsBookingsDateRangeFilter.tsx` |
| Bucket tabs | `CsBookingsBucketFilter.tsx` |
| Initiation / assignee | `lib/bookingJobWorkflow.ts`, filter components in `features/bookings/` |
| Table view / columns | `useTableView('admin.bookings')`, `registry.ts`, `BookingTableColumnsDrawer.tsx` |
| Column seed DDL | BE `apply_confserv_table_view_ddl` · `confserv_table_view_column` |

**Docs:** [`docs/cs-staff-portal-routes.md`](../../docs/cs-staff-portal-routes.md) § Bookings table.

---

## Out of scope (this session)

- Ileana **Bookings** Delphi list view creation (Ileana) — only align portal columns/filters if needed.  
- New columns beyond existing catalog.  
- Inbox variant redesign.

---

## Use in a new chat

```
ConfServ only. Task T1-POLISH — /cs/bookings default sort, default column order, filter options (Barath ask).

Read first:
  projects/.knowledge_confserv/sessions/prabudeva/2026-06-03-task-bookings-table-sort-columns-filters/README.md
  projects/.knowledge_confserv/sessions/prabudeva/2026-06-03-task-bookings-table-sort-columns-filters/SESSION.md

Repos:
  D:\BlueOcean main\ConfServ\frontend.highgate_conference_services
  D:\BlueOcean main\ConfServ\backend.highgate_conference_services

Prod smoke: https://highgate-conference-services.blueoceansp.ai/cs/bookings (Hotel Bardo)
```
