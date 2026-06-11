# Task P0 — ConfServ production deployment

| Field | Value |
|-------|-------|
| **Task ID** | **PROD-1** (2026-05-20 action item) |
| **Priority** | P0 |
| **Owner** | Kasun / Prabudeva |
| **Status** | **Closed** (2026-05-21) |
| **Parent** | [**P1** Larissa delivery](../2026-05-21-parent-p1-larissa-delivery/README.md) |
| **Source** | [`meetings/2026-05-20_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-05-20_conf-serv-internal-daily/MEETING.md) |

## Goal

Deploy **Conference Services** to a **stable production URL** so **Larissa (Hotel Bardo)** can use the portal without dev redeploys breaking her session.

**Not acceptable:** shared dev host where engineering deploys frequently during client testing (Kasun, Wed call).

## Background

- **2026-05-20 internal:** Code merged to **main**; prod deploy pending. Kasun: deploy before sending Larissa link; customer should not hit unstable dev.
- **Barath:** Larissa gets **initiation-stage** access only — prod must be reliable.
- **Prod URL:** `https://highgate-conference-services.blueoceansp.ai` — see [`PROJECT_REFERENCE.md`](../../PROJECT_REFERENCE.md). (Older notes used `.dev` — incorrect.)

## Dependencies

| Type | Item |
|------|------|
| **Unblocked** | **T4** Larissa onboarding pack (use `.ai` URL in email) |
| **Related** | **T1** admin booking list (what Larissa/CS sees after login) |
| **Prerequisite** | Main branch includes admin booking list + recent merges ✅ |

## Repos

| Repo | Path | Branch deployed |
|------|------|-----------------|
| Frontend | `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services` | **`main`** (see PRs below) |
| Backend | `D:\BlueOcean main\ConfServ\backend.highgate_conference_services` | **`main`** (see PRs below) |

## Reference (infra)

| Item | Value |
|------|-------|
| Frontend (prod) | `https://highgate-conference-services.blueoceansp.ai` |
| Backend API | `https://highgate-conference-services.blueoceansp.ai/api` |
| Azure SQL (prod) | `sqlsrvr-bluocn-highgate-conf-serv-prod.database.windows.net` / `sqldb-highgate-conf-serv-prod` |
| DB user (prod) | `hgconfserv_dbadmin` |
| KV (prod DB) | `scrt-highgate-conf-serv-dbadmin-username`, `scrt-highgate-conf-serv-dbadmin-password` |
| K8s namespace | `ns-highgate-conf-serv` |
| ConfigMap | `highgate-conf-serv-prod-configmap` |
| Secret | `highgate-conf-serv-prod-secret` |
| ACR images | `blueoceanregistry` — tag **`prod`** from `main` |

Full K8s env notes: [SESSION.md](./SESSION.md) § Deploy complete.

## Progress (2026-05-21)

| Done | Item |
|------|------|
| ✅ | `dev` → `main` aligned (PR 5352 FE, PR 5353 BE) |
| ✅ | Prod DB greenfield — 41 tables + seed |
| ✅ | K8s ConfigMap + Secret fixed; pods restarted |
| ✅ | Prod deploy + SSO smoke on `.ai` |
| ✅ | Post-deploy fixes merged (PRs 5369–5372) — see SESSION.md |
| ⏳ | Delphi pull / Hotel Bardo data on prod (P1 follow-up, not PROD-1) |
| ⏳ | Add Larissa to `cs_portal_user_access` before T4 send (P1) |

## Acceptance criteria

- [x] **Main branch** includes admin booking list + recent merges.
- [x] **Prod DB** reachable; schema present (**41 tables**).
- [x] **Prod deploy** completed from **`main`** (FE + BE, ACR tag `prod`).
- [x] **Public URL** `https://highgate-conference-services.blueoceansp.ai`.
- [x] **Login / SSO** works on prod.
- [ ] **Delphi sync / booking list** on prod with real Bardo data (DB empty until pull).
- [x] **T4 unblocked** — prod URL ready; pending Barath sign-off + Larissa RBAC row.

## Smoke test

1. Open `https://highgate-conference-services.blueoceansp.ai` → SSO login ✅
2. `/cs/` → bookings list (empty until Delphi pull)
3. Pull Hotel Bardo bookings on prod when ready for client demo
4. Dev deploys must not take down `.ai` during Larissa pilot

## Use in a new chat

```
PROD-1 CLOSED. Prod: https://highgate-conference-services.blueoceansp.ai

Continue on P1: T1 → Larissa RBAC → T4.
Post-prod PRs (merged): 5369 sync-workbook 405, 5370 full catalog pull (BE),
5371 catalog UI (FE), 5372 CS Coming soon nav (FE).
```

## Notes

| Field | Value |
|-------|-------|
| Session closed | 2026-05-21 |
| Deployed by | Kasun / Prabudeva |
| Initial deploy PRs | FE 5352, BE 5353 |
| Post-prod PRs | BE **5369** (sync-workbook 405), **5370** (full catalog pull); FE **5371**, **5372** (Coming soon nav) |
| Prod URL | `https://highgate-conference-services.blueoceansp.ai` |
| Blockers resolved | K8s `DB_HOST` + Secret `DB_PASSWORD` KV name (`scrt-highgate-conf-serv-dbadmin-*`) |

**Session log:** [SESSION.md](./SESSION.md)
