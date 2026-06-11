# Task — Property bookings full pull (arrival date filter)

| Field | Value |
|-------|-------|
| **Slug** | `2026-05-26-task-property-bookings-full-pull` |
| **Priority** | **P0 — before Larissa session** |
| **Owner** | Prabudeva |
| **Status** | **Done** (shipped 2026-05-26; prod follow-ups 2026-05-27) |
| **Parent** | [**P1** Larissa delivery](../2026-05-21-parent-p1-larissa-delivery/README.md) · [**T10**](../2026-05-23-task-t10-delphi-sync-management/README.md) · [**T1**](../2026-05-19-task-01-admin-booking-list/README.md) |
| **Plan** | [**PLAN.md**](./PLAN.md) |
| **Triggered by** | [Tue 26 internal](../../meetings/2026-05-26_conf-serv-internal-daily/MEETING.md) — Barath: wrong pull params, only 1 booking on prod |
| **Prod URL** | https://highgate-conference-services.blueoceansp.ai/cs/property/sync (Bookings tab) |
| **Branches** | `feature/2026-05-26-property-bookings-full-pull` · `fix/booking-pull-sql-in-batch` · `fix/booking-pull-property-scope-timeout` (FE: `fix/booking-pull-property-scope`) |

---

## Problem (was)

Hotel Bardo **Delphi sync → Bookings → Pull now** returned **Fetched 17 · Bookings 1** while the hotel has many more meetings. Root cause:

1. Pull filtered on parent booking **`CreatedDate`** (when logged in Delphi) — wrong
2. Should filter on **`nihrm__ArrivalDate__c`** (arrival / function date)
3. UI labels said “Created Start/End” — misleading for CS
4. Needed a one-click preset to pull **all prospect + definite** from today onward

---

## What shipped (2026-05-26)

### Backend
- SOQL in `booking_pull_sync.py` filters on `{br}.nihrm__ArrivalDate__c` (Date field — plain `YYYY-MM-DD`, no `T00:00:00Z`)
- API renamed: `created_start` / `created_end` → **`arrival_start`** / **`arrival_end`**
- **`arrival_end` optional** — omit for unbounded future pull (no 366-day cap)
- Route: only `arrival_start` required in date mode

### Frontend
- Master preset **`all_property_bookings`** (default): prospect + definite, **arrival from today, no end limit**
- Form labels: **Arrival from** / **Arrival to** (empty = no limit)
- `bookingsParamsSummary` uses US date format (`formatUSDate`)
- localStorage migration: `createdStart`/`createdEnd` → `arrivalStart`/`arrivalEnd`
- Bookings table filter popover: arrival range + 30d / 90d / **All** shortcuts

### Azure DevOps PRs — arrival-date fix

| Repo | Feature → dev | dev → main |
|------|---------------|------------|
| **Backend** | [PR 5503](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5503) | [PR 5504](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5504) |
| **Frontend** | [PR 5502](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/frontend.highgate_conference_services/pullrequest/5502) | [PR 5505](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/frontend.highgate_conference_services/pullrequest/5505) |

---

## Prod follow-ups (2026-05-27)

After deploy of 5502–5505, **Pull now** on prod failed again:

### 1. SQL ODBC 07002

**Error:** `Delphi booking+event pull failed: ('07002', '[07002] [Microsoft][ODBC Driver 17 for SQL Server]COUNT field incorrect or syntax error')`

**Cause:** Large portfolio pull built `WHERE salesforce_id IN (%s, …)` / `mirror_booking_id IN (...)` with **>2100** parameters (SQL Server hard limit).

**Fix:** `conference_services/booking_mirror/persistence/sql_batches.py` — batch IN clauses at 2000; use in `booking_pull_sync.py` and `mirror_writes.py` (delete event items, BEO docs, events). Chunk Salesforce item/BEO SOQL IN lists (150 ids).

| Repo | PR |
|------|-----|
| Backend | [5513](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5513) → dev · [5514](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5514) dev → main |

### 2. Timeout / stuck “Pulling…”

**Symptom:** Button stays **Pulling…** for minutes; network **502** after ~65–75s (or no completion).

**Cause:** Property sync page still called `sync-today` **portfolio-wide** (all hotels, unbounded future arrivals) — too heavy after 07002 was fixed.

**Fix:**
- **BE:** Optional `property_salesforce_ids` on `BookingTodaySyncIn` → SOQL `{br}.nihrm__Location__c IN (...)` when provided
- **FE:** `PropertyDelphiBookingsPull` sends Salesforce Ids from sidebar property filter
- **BE:** Gunicorn `--timeout` **120 → 300** in `Dockerfile`

| Repo | Feature → dev | dev → main |
|------|---------------|------------|
| **Backend** | [PR 5519](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5519) | [PR 5520](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5520) |
| **Frontend** | [PR 5518](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/frontend.highgate_conference_services/pullrequest/5518) | [PR 5521](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/frontend.highgate_conference_services/pullrequest/5521) |

**Scope note:** Property sync `/cs/property/sync` → Bookings is **hotel-scoped**. Settings → Delphi sync, `/cs/bookings` header, and PullButton remain **portfolio-wide** unless `property_salesforce_ids` is added later.

---

## Acceptance criteria

- [x] SOQL filters on **`nihrm__ArrivalDate__c`**, not `CreatedDate`
- [x] Default preset: **all_property_bookings** — prospect + definite, arrival from **today**, **no end limit**
- [x] SQL IN-list batching under ODBC 2100-param limit
- [x] Property sync page scopes pull to selected hotel(s) via `property_salesforce_ids`
- [ ] Hotel Bardo pull succeeds on prod after deploy of **5514** + **5520**/**5521** (smoke pending)
- [x] UI labels: “Arrival date range” / “Arrival from” / “Arrival to”
- [ ] `/cs/bookings` shows pulled rows after prod smoke
- [x] Shared settings hook (`useDelphiBookingsPull` / `sync_bookings_today_with_events`)

---

## Files changed

| Layer | Path |
|-------|------|
| BE | `booking_pull_sync.py`, `schemas.py`, `routes.py`, `config/env.py`, `persistence/sql_batches.py`, `persistence/mirror_writes.py`, `Dockerfile` |
| FE | `presets.ts`, `DelphiSyncBookingsParamsForm.tsx`, `settingsStorage.ts`, `bookingEventsApi.ts`, `BookingsTableView.tsx`, `catalog.ts`, `PropertyDelphiBookingsPull.tsx`, `PropertySyncPage.tsx`, `useDelphiBookingsPull.ts` |
| Docs | `docs/delphi-sync-catalogue.md`, `docs/cs-property-admin.md` |

---

## Post-deploy smoke

1. Hard refresh `/cs/property/sync` → Bookings → preset **All bookings (from today)** → **Pull now**
2. Parameter summary should include **Property: Hotel Bardo Savannah** (or current filter)
3. Expect success toast with fetch/upsert counts in ~30–60s (not 07002 / not endless Pulling…)
4. `/cs/bookings` — prospect + definite tabs show Bardo rows with US-formatted arrival dates

---

## Out of scope (unchanged)

- Nightly cron scheduler (separate)
- Portfolio-wide pull from property page (now scoped; other entry points still portfolio-wide)

---

*Initial ship 2026-05-26 (PRs 5502–5505). Prod fixes 2026-05-27 (PRs 5513–5521).*
