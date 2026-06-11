# T5 — Implementation plan (admin first, then client)

**Owner:** Prabudeva  
**Updated:** 2026-05-25 (product plan from Prabudeva)  
**Prerequisites:** **T1 ✅** · **T10 partial ✅** (property catalog sections + Add line item drawer)

---

## Build order

```
Phase 1 — Admin (CS) event line items workspace   ← START HERE
Phase 2 — Client portal (same patterns, later)
Phase 3 — Three-panel extraction review (attachment | extracted | Delphi) — after Phase 1 stable
```

Barath’s original “three buckets” still applies for **customer upload review**; **Phase 1** is the **admin event workspace** under bookings (sections → line items → history).

---

## Phase 1 — Admin side (scope for next chat)

### Navigation (existing shell)

```
/:prefix/bookings
  └── booking (title)
        └── event list
              └── one event
                    └── line items (THIS PAGE)
```

**Route today:** `/cs/bookings/events/:bookingId/events/:eventId`  
**Component:** `EventDetailView.tsx` · line items table view key `admin.event_detail.items`

### What to build

| # | Requirement | Notes |
|---|-------------|--------|
| 1 | **Show all enabled sections for the property** | Use same rules as Property → Catalog + Add line item: `propertySectionCatalog.ts`, section visibility (`propertyCatalogOverrides.ts` / enabled sections only) |
| 2 | **Group line items by section** | One block per BEO document section (not flat table only) |
| 3 | **Add items per section** | Reuse **Add line item** drawer (`AddLineItemDrawer.tsx`) — section pre-selected when adding from a section block |
| 4 | **Persist item changes** | Edits to qty, price, name, etc. must **write changelog** (not silent UPDATE only) |
| 5 | **Display history** | UI to view change history per item (and optionally per event/booking) |

### Existing assets (reuse — do not greenfield)

| Asset | Location |
|-------|----------|
| Add line item | `src/features/tableViews/AddLineItemDrawer.tsx` · `POST /event-items` |
| Section grouping logic | `src/lib/propertySectionCatalog.ts` |
| Section enable/hide | Property catalog overrides (localStorage today); enabled sections from catalog UI |
| Catalog merge hidden IDs | `usePropertyCatalogMergeHiddenIds` |
| **Changelog table** | `[confserv].[confserv_event_item_changelog]` |
| Changelog BE | `changelog_persistence.py` — insert on create/update |
| Changelog API | `GET /event-items/{id}/changelog` · `GET /bookings/{id}/changelog` · `GET .../last-change` |
| Changelog FE types/hooks | `EventItemChangelogEntry` · `useGetItemChangelogQuery` · `useGetBookingChangelogQuery` in `bookingEventsApi.ts` |

**Gap (expected work):** Event detail UI does not yet **organize by enabled sections**, **surface changelog on edit**, or **show history panel/drawer**. Verify PATCH/update routes append changelog rows on every material change.

### Acceptance — Phase 1

- [ ] Event detail shows **enabled property sections** with line items nested under each section.
- [ ] User can **add line item** from each section (existing drawer; section context passed).
- [ ] **Editing** a line item creates a **changelog** row (who/when/field deltas).
- [ ] User can **view history** for an item (timeline or drawer from row action).
- [ ] Empty sections still visible (or configurable) so CS knows where to add items.
- [ ] Works for single-property scope (hotel user sees their property’s enabled sections only).

### Out of scope — Phase 1

- Client portal parity (Phase 2)
- Three-panel PDF | extraction | Delphi (Phase 3)
- DB persistence of section show/hide (still localStorage unless separate task)

---

## Phase 2 — Client side

Mirror admin patterns where the customer uploads/edits BEO line items:

- Same section grouping
- Same add/edit flows (portal auth / session token)
- Same changelog visibility (customer-facing subset TBD with Barath)

**Start only after Phase 1 sign-off.**

---

## Phase 3 — Three-panel extraction review

After initiate → upload path:

| Panel | Content |
|-------|---------|
| 1 | Source attachment / email |
| 2 | Extracted structured fields |
| 3 | Delphi / mirror mapping |

Deferred until Phase 1 event workspace is stable (Barath step-by-step).

---

## Related docs

- [`docs/cs-add-line-item-drawer.md`](../../../docs/cs-add-line-item-drawer.md)
- [`docs/cs-property-admin.md`](../../../docs/cs-property-admin.md) — enabled sections, catalog merge
- Design: [`../2026-05-05_confserv-design-analysis/07_beo-workspace-solution.md`](../2026-05-05_confserv-design-analysis/07_beo-workspace-solution.md)

---

## New chat prompt (Phase 1 — admin)

```
ConfServ T5 Phase 1 — Admin event line items workspace (sections + history).

Route: /cs/bookings/events/:bookingId/events/:eventId (EventDetailView).

Goal:
1. Display all ENABLED BEO document sections for the property on the event detail page.
2. Group line items under each section.
3. Add line items per section (reuse AddLineItemDrawer; pre-select section).
4. On item edit, append to confserv_event_item_changelog (table + APIs exist).
5. UI to display item change history (useGetItemChangelogQuery / booking changelog).

Read first:
- projects/.knowledge_confserv/sessions/prabudeva/2026-05-19-task-05-side-by-side-preview/README.md
- projects/.knowledge_confserv/sessions/prabudeva/2026-05-19-task-05-side-by-side-preview/PLAN.md
- projects/.knowledge_confserv/docs/cs-add-line-item-drawer.md
- projects/.knowledge_confserv/docs/cs-property-admin.md

Code:
- FE: D:\BlueOcean main\ConfServ\frontend.highgate_conference_services\src\features\internal\bookings\EventDetailView.tsx
- FE: src/features/tableViews/AddLineItemDrawer.tsx
- FE: src/lib/propertySectionCatalog.ts
- FE: src/services/bookingEventsApi.ts (changelog hooks)
- BE: conference_services/booking_mirror/persistence/changelog_persistence.py
- BE: conference_services/booking_mirror/api/routes.py (event-items, changelog GET)

Phase 1 admin only — no client portal, no three-panel extraction yet.
```
