# Task T2 — Delphi lifecycle documentation

| Field | Value |
|-------|-------|
| **Task ID** | T2 |
| **Priority** | P0 |
| **Owner** | Prabudeva |
| **Status** | Open |
| **Parent** | [**P2** Delphi lifecycle](../2026-05-21-parent-p2-delphi-lifecycle/README.md) |

## Goal

Document **Delphi booking lifecycle** (tentative → prospect → definite → confirmed) and **when conference services should send the portal email** — fix wrong assumption of “pull definite only.”

## Background

- **2026-05-21 internal:** Barath — inbox/list UX: **definite** open rows for initiation; **prospect** separate tab; **archive** for past departure dates; filter by relevant date range (Sales pattern). Feeds **T1** implementation.
- **2026-05-01 internal:** Agenda ≠ BEO; CS initiation buckets (signed / initiated / engaged).
- Compare Abdullah original flow diagram (referenced on call).

## Dependencies

| Type | Tasks |
|------|-------|
| **Blocks** | inbox filter logic in code |
| **Related** | **T3** (clarification with hotel), T9 |
| **Blocked by** | None (T3 can refine doc) |

## Acceptance criteria

- [ ] Written doc in `.knowledge` or session: stages, who creates events, handoff sales → CS.
- [ ] Explicit rule: **when** portal invite email fires.
- [ ] Maps to portal buckets / `confserv_booking_job` statuses.
- [ ] Shared with Kasun, Hassan, Barath.

## Related

- [`meetings/2026-05-19_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-05-19_conf-serv-internal-daily/MEETING.md)
- [`2026-05-01_conf-serv-flow-redesign`](../2026-05-01_conf-serv-flow-redesign/SESSION.md)

## Use in a new chat

```
ConfServ only. Task T2 — document Delphi lifecycle and CS portal email trigger.
Read: projects/.knowledge_confserv/sessions/prabudeva/2026-05-19-task-02-delphi-lifecycle/README.md
```
