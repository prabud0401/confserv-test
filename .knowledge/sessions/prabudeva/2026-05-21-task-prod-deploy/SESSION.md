# Session — PROD-1 production deployment

**Date started:** 2026-05-21  
**Date completed:** 2026-05-21  
**Owner:** prabudeva (+ Kasun — K8s deploy)  
**Task:** PROD-1 — stable prod URL for Larissa (Hotel Bardo) pilot  
**Repos:** `frontend.highgate_conference_services`, `backend.highgate_conference_services`  
**Status:** **Closed** (2026-05-21) — prod live at `.ai`, SSO works, DB greenfield done

---

## Outcome

| Item | Result |
|------|--------|
| **Prod URL** | `https://highgate-conference-services.blueoceansp.ai` |
| **Prod DB** | Fresh greenfield — **41 tables**, seed applied |
| **SSO** | Login + auth callback working after K8s env fix |
| **T4** | Unblocked — use `.ai` URL in Larissa pack (after Barath + portal access row) |

**Follow-up (P1, not PROD-1):** Delphi pull for Hotel Bardo on prod; add Larissa to `cs_portal_user_access`; T1 Barath sign-off → T4 email.

---

## Log

### 2026-05-21 — Post-prod fixes (same day) ✅

| PR | Repo | Fix |
|----|------|-----|
| **5369** | BE | `POST /properties/sync-workbook` 405 — route registered before `/properties/{id}` |
| **5370** | BE | Workbook sync on `/manage/properties` also runs full per-property catalog pull (fields, templates, items, sections) |
| **5371** | FE | Sync alert shows `properties_catalog_pulled`; wider bookings filter popover |
| **5372** | FE | CS nav: Dashboard, Clients, Calendar, Reports → **Coming soon** panel |

Redeploy **BE + FE** from `main` after these merges for prod.

---

### 2026-05-21 — Deploy complete ✅

**Platform fixes (Kasun / Prabudeva):**

| Issue | Fix |
|-------|-----|
| SSO callback `Login failed for hgconfserv_dbadmin` | Secret `DB_PASSWORD` pointed to wrong KV name (`crt-highgate-conf-serv-prod-db-password` typo). Use `scrt-highgate-conf-serv-dbadmin-password`. |
| Wrong SQL server | ConfigMap `DB_HOST` was `sqlsrvr-blueocn-highgate-prod…` → `sqlsrvr-bluocn-highgate-conf-serv-prod.database.windows.net` |
| Docs used `.dev` URL | Prod is **`.ai`** only |

**K8s prod env (reference — no passwords in docs):**

- **ConfigMap** `highgate-conf-serv-prod-configmap`: `DB_HOST`, `DB_NAME`, `.ai` URLs, `AZURE_KEY_VAULT_URL`, Delphi fields — see repo `highgate-conf-serv/prod/be-prod-configmap.yml`
- **Secret** `highgate-conf-serv-prod-secret`: `DB_USER` = `scrt-highgate-conf-serv-dbadmin-username`, `DB_PASSWORD` = `scrt-highgate-conf-serv-dbadmin-password` (base64-encoded KV names)

**Local `.env` reorganized:** Common → Dev (active) → Prod (commented block) in `backend.highgate_conference_services/.env`.

**Smoke:** User confirmed deploy success; SSO on `.ai` working.

---

### 2026-05-21 — Prod DB greenfield ✅

Fresh `sqldb-highgate-conf-serv-prod` (0 tables). Login `hgconfserv_dbadmin`.

| Step | Result |
|------|--------|
| `confserv_create_tables.sql` (116 batches) | ✅ |
| `python manage.py migrate` | ✅ (DDL before migrate) |
| `confserv_seed_data.sql` (19 batches) | ✅ |
| **Total tables** | **41** |
| `python manage.py check` | ✅ |

**Greenfield order:** `confserv_create_tables.sql` → `migrate` → `confserv_seed_data.sql` — documented in [`database/README.md`](../../database/README.md).

**Helper:** `backend.highgate_conference_services/scripts/run_sql_file.py`

---

### 2026-05-21 — Branch sync ✅

| Repo | `main` commit | PR |
|------|---------------|-----|
| FE | `0a6a3ea` | 5352 |
| BE | `8050235` | 5353 |

`main` and `dev` aligned on origin.

---

### 2026-05-21 — Frontend prod readiness ✅

Same-host ingress: `/` → FE, `/api/*` → BE. No `VITE_API_ORIGIN` needed on prod.

---

### 2026-05-21 — Early blocker (resolved)

Initial prod login failed for `hgconfservadmin` / old KV secrets. Resolved with new login `hgconfserv_dbadmin` + Kasun KV secrets + K8s Secret/ConfigMap corrections.

---

## Reference

- [README.md](./README.md) — task summary
- [PROJECT_REFERENCE.md](../../PROJECT_REFERENCE.md) — prod URLs, DB, K8s
- [database/confserv_create_tables.sql](../../database/confserv_create_tables.sql)
- [../2026-05-21-parent-p1-larissa-delivery/README.md](../2026-05-21-parent-p1-larissa-delivery/README.md) — next: T1 → T4
