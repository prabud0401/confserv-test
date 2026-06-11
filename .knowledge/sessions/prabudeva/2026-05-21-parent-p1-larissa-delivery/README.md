# P1 — Larissa / Hotel Bardo delivery (initiation stage)

| Field | Value |
|-------|-------|
| **Parent ID** | **P1** |
| **Priority** | P0 |
| **Owner** | Prabudeva (+ Kasun for deploy) |
| **Status** | **In progress** — **2026-05-26 client session ✅**; portal section/Set/catalog flags **shipped 2026-05-28**; customer journey next |
| **Goal** | Ship **initiation stage** to Larissa: stable **prod portal**, **admin booking list** Barath approves, **weekly working sessions** with catalog + journey alignment. |
| **Latest client call** | [`../../meetings/2026-05-26_conf-serv-client-hotel-bardo/MEETING.md`](../../meetings/2026-05-26_conf-serv-client-hotel-bardo/MEETING.md) · [`EMAIL-THREAD`](../../meetings/2026-05-26_conf-serv-client-hotel-bardo/EMAIL-THREAD.md) |
| **Next client session** | **Tue 2026-06-03 · 11:30** — [`../../meetings/2026-06-03_conf-serv-client-hotel-bardo/`](../../meetings/2026-06-03_conf-serv-client-hotel-bardo/) |

**Index:** [`../2026-05-19-internal-daily-tasks/README.md`](../2026-05-19-internal-daily-tasks/README.md)

---

## Subtasks

| Order | ID | Subtask | Owner | Session |
|-------|-----|---------|-------|---------|
| 0 | **T10** | Delphi sync control plane — **partial ✅** | Prabudeva | [`../2026-05-23-task-t10-delphi-sync-management`](../2026-05-23-task-t10-delphi-sync-management/README.md) |
| 1 | **PROD-1** | Production deployment — stable URL ✅ **closed** | Kasun / Prabudeva | [`../2026-05-21-task-prod-deploy`](../2026-05-21-task-prod-deploy/README.md) |
| 2 | **T1** | Booking list + filters — **follow-up** (after T10) | Prabudeva | [`../2026-05-19-task-01-admin-booking-list`](../2026-05-19-task-01-admin-booking-list/README.md) |
| 3 | **T7** | Booking vs event labels on list | Kasun / Sasindu | [`../2026-05-19-task-08-booking-event-terms`](../2026-05-19-task-08-booking-event-terms/README.md) |
| 4 | **T4** | Larissa **explore-only** email ✅ **sent** | Prabudeva / Barath | [`../2026-05-19-task-04-larissa-onboarding-pack`](../2026-05-19-task-04-larissa-onboarding-pack/README.md) |

---

## Order of work

```
PROD-1 ✅ ──► T1 ✅ (filters + Barath sign-off) ──► T4 ✅ (explore-only email sent)
              └── T7 labels (parallel, still open)
```

---

## Done when

- [x] Prod URL live; SSO smoke passes ([PROD-1](../2026-05-21-task-prod-deploy/README.md) — 2026-05-21)
- [x] Admin list + filters + role-prefix routes ([T1](../2026-05-19-task-01-admin-booking-list/README.md) — merged **main** PR #5403, 2026-05-22)
- [x] Barath signed off on **initiation demo** path (2026-05-22)
- [x] Larissa **2026-05-26 working session** — journey, catalog, section order ([MEETING](../../meetings/2026-05-26_conf-serv-client-hotel-bardo/MEETING.md))
- [x] **Section order** Food → Beverage → Setup → AV → Notes — [`2026-05-28`](../2026-05-28-task-beo-sections-catalog-flags/SESSION.md) (QA + Bardo pull before 6/3)
- [x] **Set field** on event header from Delphi — same ship
- [x] **Show External / Show Internal** catalog flags — portal admin (Delphi mirror follow-up)
- [ ] **Turnover email** — Larissa template
- [ ] **Delphi Event access** — Barath / Ileana (≠ Amadeus permission)
- [ ] **Next session Tue 2026-06-03 11:30** — Setup Excel + live BEO
- [ ] **T1 follow-up:** future definites, single-property scope, initiate flag, archive rules ([Fri MEETING](../../meetings/2026-05-22_conf-serv-internal-daily/MEETING.md))
- [ ] Prod smoke — booking pull on `.ai` + initiate email
- [ ] T7 booking/event terminology on list (optional polish)

---

## Use in a new chat (whole parent)

```
ConfServ only. Parent P1 — Larissa / Hotel Bardo delivery (initiation stage).
Read: projects/.knowledge_confserv/sessions/prabudeva/2026-05-21-parent-p1-larissa-delivery/README.md
PROD-1 done. T1 + T4 done (main PR #5403). Remaining: T7 terminology polish.
```
