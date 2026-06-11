# Portal rework — dev baseline snapshot (2026-04-21)

**Purpose:** Preserve business conditions, architecture, and git history **before** replacing local `dev` with the feature-branch lines of work. The previous `dev` tip was **ahead** of both feature branches; this document records what that `dev` contained so nothing important is lost when `dev` is reset to match the features.

**Maintained by:** Prabudeva Udayasooriya

---

## 1. What changed (outcome)

| Repository | `dev` after rework matches | Remote feature branch |
|------------|---------------------------|------------------------|
| `frontend.highgate_conference_services` | `feature/beo-redesign-client-ux` | `origin/feature/beo-redesign-client-ux` |
| `backend.highgate_conference_services` | `feature/email-ingestion-portal-enhancements` | `origin/feature/email-ingestion-portal-enhancements` |

**Local `dev` was reset** with `git reset --hard` to the feature tips. **Backup branches** were created at the pre-rework `dev` tips so the old line is recoverable (see section 3).

**Updating `origin/dev` on Azure DevOps** is a separate step: it requires a coordinated `git push origin dev --force-with-lease` (or a PR) — do not force-push shared branches without team agreement.

---

## 2. Conditions & product (unchanged by branch switch)

These are the business rules the portal exists to support; they come from `PROJECT_REFERENCE.md` and product discussions.

1. **Contract in Delphi** → system targets pulling signed contracts (automation).  
2. **Intro email** to the client with a portal link (Microsoft Graph).  
3. **Client** completes the multi-step flow and/or uploads agenda → AI extraction where applicable.  
4. **Client** previews the BEO and submits for review.  
5. **Admin** approves or rejects at field level.  
6. **Approved** data is pushed to **Amadeus Delphi** (Salesforce).  
7. **BEO PDF** and related artifacts go to **Azure Blob** (`hgconfserv` / `confserv-uploads`).

**Non-functional expectations:** rate limiting on portal and extraction, portal tokens with expiry and max use, read-only after event date, secrets only via Key Vault in production, CORS aligned with Vite dev ports (e.g. 5173–5174).

---

## 3. Architecture (canonical summary)

Condensed from `.knowledge/PROJECT_REFERENCE.md` and backend `README` patterns.

| Layer | Stack |
|-------|--------|
| **Frontend** | React 19, TypeScript, Vite, MUI 7, Tailwind, Redux Toolkit / RTK Query |
| **Backend** | Django 5, Django Ninja (Pydantic), thin `api/` → `services/` → models |
| **DB** | Azure SQL (MSSQL) via `mssql-django`; local `.env` / Key Vault in prod |
| **Integrations** | OpenAI (extraction), Microsoft Graph (email), Delphi CRM, Azure Blob, Azure Key Vault |

**Request path:** browser → Vite (often port **5173**; proxy `/api` → backend, commonly **8000** in local defaults — confirm `vite.config.ts` and `config/settings.py` / `runserver`) → Django Ninja routers → services → ORM.

**Key rule:** keep HTTP layers thin; business logic in `services/`.

**Deeper detail:** ERD, migration changelog, and task IDs remain in `reference/CONF_SERV_TASKS_AND_CHANGELOG.md`, `reference/conf_serv_schema_current.sql`, and `PROJECT_REFERENCE.md`.

---

## 4. Pre-rework git pointers (for recovery)

### 4.1 Backup branch names (created before reset)

| Repo | Backup branch (points at old `dev` tip) |
|------|----------------------------------------|
| Frontend | `backup/dev-2026-04-21-pre-rework` |
| Backend | `backup/dev-2026-04-21-pre-rework` |

To restore the **old** `dev` locally:  
`git checkout dev && git reset --hard backup/dev-2026-04-21-pre-rework`

### 4.2 Pre-rework `dev` commit SHAs (as of 2026-04-21)

| Repo | `dev` tip (before rework) |
|------|---------------------------|
| Frontend | `8cb4c2707fd5e2eb1e9409e0186f3d048b377ffb` |
| Backend | `f42f5255d3a4206820bcff12b8eb4e9f43c88a8c` |

### 4.3 Commits that were on `dev` but not on the feature tip (dropped from `dev` by reset — still on backup branch)

**Frontend** (`dev` not in `origin/feature/beo-redesign-client-ux` history at feature tip `b2aaf05`):

- `8cb4c27` — docs: point demo/roadmap to backend `.knowledge`; credit Prabudeva  
- `9ea3e73` — feat: mock hooks for BEO workspace portal; demo docs  
- `ee35449` — fix: remove nginx proxy_pass to backend (ingress handles `/api`)  
- `bb6cc22` — Updated `azure-pipelines.yml`  
- `b0870ba` — Updated `Dockerfile`  
- `d9d78dd` — MVP v1 complete: 3-column BEO workspace, admin/internal portals, unified CS and customer UX  

**Backend** (`dev` not at feature tip `aa2ad5d`):

- `f42f525` — docs: move `DEMO_AND_ROADMAP` and `PROJECT_REFERENCE` to `.knowledge` root; credit Prabudeva  
- `29f8ab5` — docs: knowledge Barath demo roadmap; reference tasks/schema; SharePoint sync; settings env priority  
- `7dbbaea` — Add `.knowledge` project context layer (onboarding, transcripts, standards, BEO samples)  
- `f722f74` — fix: gunicorn in requirements; wsgi path `config.wsgi`  
- `765b778` — Updated `azure-pipelines.yml`  
- `48fd552` — Updated `Dockerfile`  
- `8ef58e3` — MVP v1 complete: BEO workspace, Key Vault, internal portal, multi-event extraction  

### 4.4 Feature tips after rework

| Repo | Commit | Message (short) |
|------|--------|-------------------|
| Frontend | `b2aaf05416ffbb9e2877e2527f6e12b1e55aee70` | BEO document redesign, AV checkboxes, file preview comparison |
| Backend | `aa2ad5df802cbe37ab48a50f3f37d7991d6b2c14` | Email ingestion, portal enhancements, audit logging |

---

## 5. Next: reference project architecture

A separate checklist lives in **`REFERENCE_PROJECT_ALIGNMENT.md`** in this folder. Add the path to the reference monorepo/repo there, then map folders, build, and API boundaries so ConfServ can adopt the same structure without losing the product rules in sections 2–3.

---

## Related files

| File | Role |
|------|------|
| `../../PROJECT_REFERENCE.md` | Repos, Key Vault *names*, URLs, stack, architecture diagram |
| `../../DEMO_AND_ROADMAP.md` | Demo and roadmap (Barath) |
| `../../reference/CONF_SERV_TASKS_AND_CHANGELOG.md` | Tasks, migrations, schema map |
