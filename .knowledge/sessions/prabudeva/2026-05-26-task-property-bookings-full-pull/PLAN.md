# Plan — Property bookings full pull

**Owner:** Prabudeva  
**Urgent:** Before / during Larissa session 2026-05-26  
**Branch:** `feature/2026-05-26-property-bookings-full-pull` from `dev`  
**Status:** **Done** — merged to `dev` and `main` 2026-05-26 (Azure PRs 5502–5505)

## Shipped summary

- **Option A** taken: API fields renamed to `arrival_start` / `arrival_end` (breaking; FE + BE deployed together).
- Master preset **`all_property_bookings`**: prospect + definite, arrival **from today**, **no `arrival_end`** (unbounded future).
- SOQL: `nihrm__ArrivalDate__c >= {date}`; optional `<` only when `arrival_end` sent.
- Removed 366-day max on arrival range parser.

---

## Technical notes

### Current behavior (`booking_pull_sync.py`)

```python
# Lines ~184-185 — WRONG per Barath
where_parts.append(f"{br}.CreatedDate >= {created_start.isoformat()}T00:00:00Z")
where_parts.append(f"{br}.CreatedDate < {end_exclusive}T00:00:00Z")
```

Bookings created in Delphi months ago but with **arrival this weekend** are **excluded** when Created range is narrow.

### Target behavior

Filter on booking arrival:

```python
# Example — verify exact SF API name on nihrm__Booking__r
where_parts.append(f"{br}.nihrm__ArrivalDate__c >= {arrival_start.isoformat()}")
where_parts.append(f"{br}.nihrm__ArrivalDate__c < {arrival_end_exclusive.isoformat()}")
```

**API body options:**

- **Option A:** Rename `created_start`/`created_end` → `arrival_start`/`arrival_end` (breaking — update FE + docs)
- **Option B:** Keep JSON keys for compat but change SOQL semantics + fix UI labels (faster, document in changelog)
- **Prefer A** if time allows — less confusion

### FE preset suggestion

Add `all_property_bookings` preset:

- status: prospect + definite  
- arrival_start: today − 90 days  
- arrival_end: today + 18 months  

Update `future_definites` to use **arrival** window: today → today + 365d (not CreatedDate −365).

### Verify after fix

1. `POST /api/booking-events/bookings/sync-today` with new body  
2. Property sync UI → Pull now → result counts ↑  
3. `/cs/bookings` Definite + Prospect tabs for Hotel Bardo  

---

## New chat prompt

Copy into a **new Cursor chat** (ConfServ repos on `D:\BlueOcean main\ConfServ\`):

---

**ConfServ P0 — Fix property booking pull (arrival date, full property data)**

Read session first:

`C:\Users\prabu\OneDrive - Blue Ocean Strategic Partners\Prabudeva .Knowledge\.knowledge-BlueoceanSP\projects\.knowledge_confserv\sessions\prabudeva\2026-05-26-task-property-bookings-full-pull\README.md`

`...\PLAN.md`

Meeting context:

`...\meetings\2026-05-26_conf-serv-internal-daily\MEETING.md`

**Problem:** Prod `https://highgate-conference-services.blueoceansp.ai/cs/property/sync` → Bookings tab → Pull now returns only **1 booking** for Hotel Bardo. Barath says wrong filter: we use **CreatedDate** but must use **arrival date** (`nihrm__ArrivalDate__c`). Need to pull **all available bookings** for the property (prospect + definite) over a wide arrival window.

**Implement:**

1. **Backend** `booking_pull_sync.py` — change SOQL date filter from `{br}.CreatedDate` to `{br}.nihrm__ArrivalDate__c` (confirm field on booking relationship in existing specs/env).

2. **API** `schemas.py` + `routes.py` `POST /bookings/sync-today` — arrival_start/arrival_end (rename from created_* or document semantic change).

3. **Frontend** `delphiSync/presets.ts`, `DelphiSyncBookingsParamsForm.tsx`, `PropertyDelphiBookingsPull.tsx`, `DelphiSyncBookingsPanel.tsx` — labels "Arrival date range"; new/wider preset for full property pull (prospect + definite, past + future arrivals).

4. **Smoke:** After pull, Hotel Bardo should show many bookings in `/cs/bookings`.

**Branch:** `feature/2026-05-26-property-bookings-full-pull` from `dev`

**Do not** change catalog/property workbook pulls in this task — Bookings tab only unless shared code requires it.

Ship fast — Larissa session today.

---
