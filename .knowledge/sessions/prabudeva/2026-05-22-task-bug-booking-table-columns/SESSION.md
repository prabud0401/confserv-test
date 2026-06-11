# BUG-1 session — booking table columns empty

**Date:** 2026-05-22  
**Priority:** P0 #1 next

## Report

User confirmed on **deployed dev**: column pickers empty in two places:

- Bookings → Action header → **Booking table columns** modal
- Settings → **Main tables** → **Booking table** tab

Both show **0 of 0 columns visible**.

## Repro steps

1. Log in to deployed dev staff portal (e.g. `/cs/bookings` or `/super-user/bookings`)
2. Open column drawer from Action header **or** Settings → Main tables → Booking table
3. Observe empty editor

## Fix strategy (pick one or combine)

1. **Ops:** Run `apply_confserv_table_view_ddl` on dev Azure SQL if tables/seed missing
2. **BE:** Ensure table-views API returns column catalog for `admin.bookings`
3. **FE:** Fallback to client-side `registry.ts` column defs when API catalog is empty (defensive)

## Verify

- [ ] Dev deployed: column list populated
- [ ] Toggle visibility + reorder + Save
- [ ] Bookings table respects saved preferences

## Chat prompt

```
ConfServ BUG-1: Booking table columns show "0 of 0" on deployed dev.
Read: projects/.knowledge_confserv/sessions/prabudeva/2026-05-22-task-bug-booking-table-columns/README.md
Fix column catalog loading for admin.bookings (drawer + Settings Main tables).
```
