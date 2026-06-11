# Task — Clear / delete event line items + workspace UI overhaul

| Field | Value |
|-------|-------|
| **Slug** | `2026-05-26-task-event-line-items-clear-delete` |
| **Priority** | P1 (T5 workspace follow-up) |
| **Owner** | Prabudeva |
| **Status** | **Complete** |
| **Session log** | [**SESSION.md**](./SESSION.md) |
| **Parent** | [**P3** Extraction workspace](../2026-05-21-parent-p3-extraction-workspace/README.md) · [**T5**](../2026-05-19-task-05-side-by-side-preview/README.md) |
| **Plan (original sketch)** | [**PLAN.md**](./PLAN.md) |
| **Repos** | `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services` · `backend.highgate_conference_services` |
| **Shipped on** | `dev` → **main** via PR **5500** (FE) / **5501** (BE) |

---

## Goal

Let CS **clear or bulk-delete line items** on an event when extraction was wrong, a section was mis-applied, or they need to start over — without deleting **Delphi-synced** rows. Expanded in same release: workspace BEO/history/remind UX and catalog/sidebar fixes.

---

## Shipped summary

| Layer | Delivered |
|-------|-----------|
| **BE** | `DELETE .../events/{id}/event-items`, `DELETE .../bookings/{id}/event-items` |
| **FE** | Section trash, `ClearEventItemsMenu` (event + booking), RTK mutations |
| **FE+** | BEO grouped view/download, history Versions tab, initiate→remind, stage bar left, catalog scroll, logout popover |

See [**SESSION.md**](./SESSION.md) for commits, PR links, and smoke checklist.

---

## Acceptance criteria

- [x] **BE:** Bulk delete by `mirror_event_id` (+ optional section), skips Delphi, deletes changelog first
- [x] **BE:** Returns `{ ok, deleted_count, skipped_delphi_count }`
- [x] **FE staff:** Section clear + event/booking clear with confirm + toast
- [x] **FE:** RTK invalidates `MirrorEventItems` + changelog tags
- [ ] **Portal:** Bulk clear — deferred (staff-only v1)
- [x] **Smoke:** Clear path works; extraction jobs remain for re-upload

---

## Key files

| Area | Path |
|------|------|
| Clear menu | `frontend.../ClearEventItemsMenu.tsx` |
| Line items panel | `frontend.../EventDetailLineItemsPanel.tsx` |
| Workspace | `frontend.../BookingEventsWorkspaceView.tsx` |
| RTK API | `frontend.../bookingEventsApi.ts` |
| Bulk delete routes | `backend.../booking_mirror/api/routes.py` |

---

## Out of scope (v1)

- Deleting Delphi-synced items
- Portal bulk clear
- Version **restore** (re-apply extraction job) — Versions tab is view-only

---

*Completed 2026-05-26.*
