# Task T1 — Admin booking-by-hotel list

| Field | Value |
|-------|-------|
| **Task ID** | T1 |
| **Priority** | P0 |
| **Owner** | Prabudeva |
| **Status** | **Complete** — Fri follow-up + T10 pulls done (2026-05-25) |
| **Session** | [`SESSION.md`](./SESSION.md) |
| **Parent** | [**P1** Larissa delivery](../2026-05-21-parent-p1-larissa-delivery/README.md) |
| **Index** | [`../2026-05-19-internal-daily-tasks/README.md`](../2026-05-19-internal-daily-tasks/README.md) |

## Goal

Make the **booking-by-hotel list with per-booking action boxes** the **default admin (CS) landing screen** — not only on the internal dev view.

## Background

- **2026-05-21 internal:** Barath demo on prod — **too many** live rows. **Sales-style filters:** archive past (by departure date); **date range** (e.g. November+); **prospect tab** separate; show **definite** open rows for **initiate email**; hide historical junk.
- **2026-05-22 (Fri call):** Barath — list was showing “definite **today**”; must show **all future definites**. Single-property default (no all-properties). Per-column filters. **Initiate-sent flag**. Archive only for portal-used rows; consider **past definite** tab. See [`meetings/2026-05-22_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-05-22_conf-serv-internal-daily/MEETING.md) §4.
- **2026-05-22:** Base filters shipped — date-range, bucket tabs, Barath sign-off on initiation demo. Merged **main** PR #5403.
- **2026-05-18 internal:** Demo prep; Hotel Bardo only; tab-through demos.
- Existing work: [`2026-05-17-confserv-inbox-queue`](../2026-05-17-confserv-inbox-queue/README.md) — `ConfServInbox`, `GET /jobs/queue`, admin + internal layouts.

## Dependencies

| Type | Tasks |
|------|-------|
| **Blocks** | **T4** — Larissa email **only after** this task: portal streamlined on `/cs/bookings`, Barath sign-off, and ad-hoc bug fixes from demo pass |
| **Related** | [**T10**](../2026-05-23-task-t10-delphi-sync-management/README.md) ✅ partial — pulls at `/:prefix/property/sync` and `/:prefix/settings/delphi-sync` |
| **Related** | T7 (terminology on list) |
| **Blocked by** | PROD-1 ✅ |

## Acceptance criteria

**Gate for T4:** all checked + Barath sign-off before sending Larissa email.

- [x] Staff portal (`/:prefix`) lands on **bookings list** — role `url_prefix` (e.g. `/cs/bookings`, `/super-user/bookings`).
- [x] **Filters** for demo: status/stage, property multi-select, assignee; header toolbar + column filters.
- [x] **Sales-style archive** — past departure dates → archive section (not main list).
- [x] **Date-range filter** — CS sees relevant window only (e.g. November onward).
- [x] **Prospect tab** — separate from definite / active initiation list.
- [x] **Definite-only** rows eligible for **initiate email** action.
- [x] **Action boxes** — Initiate + Defer; owner assign in Owner column.
- [x] Real **booking names** on list (coordinate **T7** if labels still wrong).
- [x] **Bug-fix pass** on list → detail → events navigation (no broken empty states on prod after Delphi pull).
- [x] **Barath sign-off** on initiation-stage demo path (2026-05-22).

### Fri 2026-05-22 follow-up (reopened)

- [ ] **Definite tab:** all **future** definites for hotel (not “became definite today”).
- [ ] **Default property:** one hotel only — remove all-properties default for CS.
- [ ] **Scoped users:** hotel login sees **only their property** (no cross-hotel rows).
- [ ] **Initiate flag:** column/indicator when customer email **has been initiated**.
- [ ] **Archive vs past definite:** only portal-driven work archives; optional **past definite** tab — do not auto-archive unused Delphi rows.

## Code hints

| Repo | Path / notes |
|------|----------------|
| Frontend | `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services` — `ConfServInbox.tsx`, `AdminDashboardPage`, `App.tsx` routes |
| Backend | `GET /jobs/queue`, `confserv_booking_job` |

## Related

- Meeting: [`meetings/2026-05-19_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-05-19_conf-serv-internal-daily/MEETING.md)
- Client: [`meetings/2026-05-18_conf-serv-client-hotel-bardo/`](../../meetings/2026-05-18_conf-serv-client-hotel-bardo/)

## Use in a new chat

```
ConfServ only. Work on task T1 — admin booking-by-hotel list as default CS landing.
Read: projects/.knowledge_confserv/sessions/prabudeva/2026-05-19-task-01-admin-booking-list/README.md
Repos: D:\BlueOcean main\ConfServ\frontend.highgate_conference_services, backend.highgate_conference_services
```
