# Reference project — architecture alignment (checklist)

**Status:** Awaiting the **path** (or git URL) to the reference project the team will mirror.

**Owner:** TBD (fill when starting)

---

## 1. Reference project

| Field | Value |
|-------|--------|
| Path on disk | *(add, e.g. `D:\BlueOcean main\...`)* |
| Repository URL | *(optional)* |
| Stack (from reference) | *(e.g. React + Vite, Django, folder layout)* |

---

## 2. What to map

- [ ] Monorepo vs multi-repo (match ConfServ: separate `frontend.highgate_conference_services` + `backend.highgate_conference_services`)
- [ ] **Frontend:** `src/` structure (features vs pages), state (RTK), routing, MUI theming, env (`VITE_*`)
- [ ] **Backend:** Django apps, `api/` vs `services/`, settings split, Celery/jobs (if any)
- [ ] **CI/CD:** `azure-pipelines.yml`, Dockerfiles — diff against ConfServ
- [ ] **Auth / SSO** — same MSAL flow as `PROJECT_REFERENCE.md` or document deltas
- [ ] **API contract** — base URL, versioning, OpenAPI or Ninja export

---

## 3. ConfServ invariants (do not break)

These come from `PORTAL_REWORK_BASELINE.md` and `PROJECT_REFERENCE.md`:

- Business flow: Delphi contract → Graph email → portal → extraction → BEO → admin approval → Delphi push → Blob
- Secrets: Key Vault in prod; no secrets in git
- Azure SQL + Blob naming and account references as documented

---

## 4. Suggested import order

1. Document reference tree (one page: tree + “owns what”).  
2. Diff ConfServ `dev` (now feature-aligned) against reference; list gaps.  
3. Adopt **structure** first (folders, naming), then **dependency** versions, then **behavior**.  
4. Re-run tests / smoke portal + admin after each step.

---

## 5. Completion

When alignment is done, add a one-line **“Completed YYYY-MM-DD”** note here and link any PRs or session folder under `sessions/<your-username>/` (see `sessions/README.md`).
