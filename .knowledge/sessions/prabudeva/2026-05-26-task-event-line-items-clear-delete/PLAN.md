# Plan — Clear / delete event line items

**Owner:** Prabudeva  
**Session:** [`README.md`](./README.md) · [**SESSION.md**](./SESSION.md) (shipped log)  
**Status:** **Complete** — merged `dev` → `main` 2026-05-26 (PR **5500** FE / **5501** BE)  
**Branch:** shipped on `dev` / `main` (no feature branch used)

---

## Completion note (2026-05-26)

Original sketch below was implemented and extended with full workspace UI overhaul (BEO download, history versions, catalog/sidebar fixes). See [**SESSION.md**](./SESSION.md) for authoritative ship record.

---


## Implementation sketch

### 1. Backend (admin)

Add helper in `mirror_writes.py`:

```python
def delete_event_items_for_event(
    cs,
    mirror_event_id: int,
    *,
    section_name: str | None = None,
    exclude_delphi: bool = True,
) -> tuple[int, int]:  # deleted, skipped_delphi
```

- Join or filter items by `mirror_event_id`
- If `section_name`: match item’s document section (same logic as FE `matchItemsToSections` or store section on item if column exists — **verify schema**)
- If `exclude_delphi`: skip rows where `source = 'delphi'`
- Delete changelog rows first (FK), then items

New route in `routes.py` (pick one shape):

```
DELETE /events/{mirror_event_id}/event-items?section_name=Setup
DELETE /events/{mirror_event_id}/event-items/clear-extracted   # optional alias
```

Response: `{ ok: true, deleted_count, skipped_delphi_count }`

Auth: same as single delete (`Auth()` JWT).

### 2. Backend (portal) — optional v1

```
DELETE /portal/{session_token}/events/{mirror_event_id}/event-items
```

Same rules; token auth like existing portal item delete.

### 3. Frontend (staff)

**`EventDetailLineItemsPanel.tsx`**

- Toolbar button: **Clear all lines** (when `items.some(deletable)`)
- Per section header: **Clear section** (kebab or text button)
- Modal confirm with counts from a **preflight GET** or optimistic count from loaded `items` (filter `source !== 'delphi'` client-side; server is source of truth)

**`bookingEventsApi.ts`**

```ts
clearEventItems: builder.mutation<
  { ok: boolean; deleted_count: number; skipped_delphi_count: number },
  { mirrorEventId: number; sectionName?: string; mirrorBookingId?: number }
>(...)
```

Invalidate tags like single `deleteEventItem`.

### 4. Tests

- BE unit/integration: event with mix of `delphi` + `manual` → only manual deleted
- Section-scoped clear leaves other sections intact

---

## New chat prompt

Copy everything below into a **new Cursor chat** (ConfServ workspace roots: `D:\BlueOcean main\ConfServ\`):

---

**ConfServ — clear / delete event line items (bulk)**

Read the session first:

`C:\Users\prabu\OneDrive - Blue Ocean Strategic Partners\Prabudeva .Knowledge\.knowledge-BlueoceanSP\projects\.knowledge_confserv\sessions\prabudeva\2026-05-26-task-event-line-items-clear-delete\README.md`

`...\PLAN.md`

**Goal:** Add **bulk clear/delete** for event line items in the CS event workspace so staff can reset wrong extraction applies. **Single-item delete already exists** — extend, don’t rewrite.

**Requirements**

1. **Backend** (`backend.highgate_conference_services`):
   - Bulk delete by `mirror_event_id`, optional `section_name`
   - **Never delete** rows where `source === 'delphi'` (same rule as `DELETE /event-items/{item_id}`)
   - Delete related `confserv_event_item_changelog` rows first
   - Return `deleted_count` + `skipped_delphi_count`

2. **Frontend** (`frontend.highgate_conference_services`):
   - `EventDetailLineItemsPanel`: **Clear all lines** (event) + **Clear section** (section header)
   - Confirm dialog with counts; toast on success/error
   - RTK mutation + cache invalidation matching existing `deleteEventItem`

3. **Branch:** `feature/2026-05-26-event-line-items-clear-delete` from `dev`

**Start by reading**

- `booking_mirror/api/routes.py` — `delete_event_item`
- `booking_mirror/persistence/mirror_writes.py` — `delete_event_items_for_bookings`
- `features/internal/bookings/EventDetailLineItemsPanel.tsx`
- `features/internal/bookings/EventDetailItemRow.tsx`
- `services/bookingEventsApi.ts` — `deleteEventItem`

**Out of scope:** deleting Delphi-synced items; booking-wide clear across all events; soft-delete.

Implement minimal diff, match existing patterns, smoke-test on one Hotel Bardo event.

---
