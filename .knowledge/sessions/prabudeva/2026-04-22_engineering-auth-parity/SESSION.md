# Session: Engineering auth parity (ConfServ login + shared RBAC)

| Field | Value |
|--------|--------|
| **Session folder** | `sessions/prabudeva/2026-04-22_engineering-auth-parity/` |
| **Primary doc** | `SESSION.md` (this file) |
| **Status** | active — **append updates** when work continues (see [How to update this session](#how-to-update-this-session)) |
| **Owner / maintainer** | Prabudeva Udayasooriya |
| **Reference project** | `C:\Users\prabu\Desktop\engineering` (frontend: `frontend.highgate_engineering_contract`, backend: `backend.highgate_engineering_contract`) |

This session tracks the plan and delivered work to align **ConfServ** with the **Engineering** internal portal: same first-screen **login** (SSO + password), same **`users`** table and **`[highgate_portal].engineering_contract_*` access/role** tables, and a structure that can grow toward full module parity.

---

## 1. Goals (original plan)

1. **First page = login** — Unauthenticated users see the same Highgate + Microsoft + password experience as Engineering, not the conference home.
2. **Shared identity & RBAC** — Use the **same** SQL tables as Engineering: `users`, `engineering_contract_ec_user_access`, roles, permissions, property assignments, etc. (in schema `[highgate_portal]`), not a one-off ConfServ-only user model for that layer.
3. **Architecture alignment** — Mirror Engineering patterns: **Django Ninja** user routes, **MSAL** server-side flow, **SimpleJWT** for API `Authorization: Bearer`, thin auth wiring before deeper UI refactors.
4. **Phased delivery** — **Step 1** was “sign in and reach the app”; follow-ups are broader module/layout alignment and reference `REFERENCE_PROJECT_ALIGNMENT.md` in the portal-rework session.

Related prior session: **`sessions/prabudeva/2026-04-21_portal-rework-baseline/`** (dev branch reset, knowledge snapshot, future reference-project checklist).

---

## 2. What we implemented (delivered work)

### 2.1 Backend — `backend.highgate_conference_services`

| Item | Detail |
|------|--------|
| **New Django app** | `user/` — custom user model and shared portal RBAC models (unmanaged → existing tables). |
| **User model** | `user.models.Users` — `db_table = users`, `managed = False` (aligns with Engineering). |
| **Portal / EC models** | `user/portal_access.py` — `ECPermission`, `ECRole`, `ECRolePermission`, `ECUserAccess`, `ECUserAccessProperty`, `EngineeringContractProperty` with same `[highgate_portal].engineering_*` / `ec_*` table names as Engineering. |
| **MSAL** | `user/msal_views.py` — `GET` `/api/auth/login/`, `GET` `/api/auth/callback/`, `GET` `/auth/callback/`; checks **ECUserAccess** before issuing JWT; redirects to front `/post-auth` or `/login-failed`. |
| **JWT + Ninja** | `user/api.py` — `POST /api/user/login-password`, `GET /api/user/get-logged-in-user` (bearer), `POST /api/user/logout` (refresh blacklist). |
| **Auth class** | `conf_serv_project/auth.py` — `HttpBearer` + SimpleJWT `TokenBackend` (same pattern as Engineering). |
| **URL wiring** | `conf_serv_project/urls.py` — auth paths + `api.add_router("user", ...)`; existing `events`, `submissions`, `portal`, `extraction` unchanged. |
| **Settings** | `conf_serv_project/settings.py` — `AUTH_USER_MODEL`, `cors`, `CORS_ALLOW_HEADERS` + `authorization`, `SIMPLE_JWT`, `MSAL_CONFIG` (`SSO_CLIENT_ID` / `SSO_CLIENT_SECRET`, `BACKEND_REDIRECT_URI`, optional `MSAL_SCOPE` / `MSAL_AUTHORITY`), conditional **MSSQL** vs **SQLite** for local dev. |
| **Dependencies** | `requirements.txt` — e.g. `djangorestframework`, `djangorestframework-simplejwt`, `mssql-django`, `PyJWT`, `email-validator` (pulled in with Pydantic email fields). |
| **Migrations** | `token_blacklist` (and any existing `conf_serv` apps) as applicable; **no** migrations that create `users` / `[highgate_portal].*` (unmanaged). |

**Operational note:** For login to work against real data, the configured **default database** must be one that **already contains** `users` and the `[highgate_portal].engineering_contract_*` / `ec_*` objects (typically the **same** Azure SQL as Engineering). A ConfServ-only database without that schema will fail at **ECUserAccess** / user lookups. SQLite local mode does not create those tables.

### 2.2 Frontend — `frontend.highgate_conference_services`

| Item | Detail |
|------|--------|
| **Routes** | `/` = **Login**; `/post-auth` = token exchange + profile; `/login-failed` = denied; **`/home`**, `/portal/...`, `/admin/...`** behind** `PrivateRoute` (requires JWT). |
| **Pages / components** | `src/features/auth/LoginPage.tsx`, `PostAuthPage.tsx`, `LoginFailedPage.tsx`, `PrivateRoute.tsx` (Engineering-style layout: Highgate panel + Microsoft + password). |
| **Assets** | `src/assets/HighgateLogo.tsx` (Highgate mark). |
| **State** | `src/store/userSlice.ts` — `setUser` after `get-logged-in-user`. |
| **API** | `src/lib/constants.ts` — `getBackendOrigin`, `getApiBaseAbsolute` (MSAL full URL), `getApiRequestBase` (dev proxy: same-origin `/api` when `VITE_API_ORIGIN` unset). |
| **Auth helpers** | `src/lib/auth.ts` — `localStorage` access/refresh, `isAuthenticated` via `jwt-decode`, `logoutApi`. |
| **RTK Query** | `src/services/api.ts` — `prepareHeaders` adds `Authorization: Bearer` for conference APIs. |
| **Nav** | `Navbar` home/title link → **`/home`** (not `/`). |
| **Dependencies** | `axios`, `jwt-decode`. |

**Build:** `npm run build` (TypeScript + Vite) was verified after these changes.

### 2.3 Environment variables (no secrets in git)

| Area | Examples |
|------|-----------|
| **Backend** | `SSO_CLIENT_ID`, `SSO_CLIENT_SECRET`, `BACKEND_REDIRECT_URI` (e.g. `http://127.0.0.1:8000/auth/callback/`), `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, `DB_*` for MSSQL, `MSAL_AUTHORITY` / `MSAL_SCOPE` if not defaults. |
| **Frontend** | `VITE_API_BASE_URL` (default `/api`); `VITE_API_ORIGIN` (e.g. `http://127.0.0.1:8000`) when the API is not same-origin. |
| **Azure AD** | App registration must allow the **redirect URI** you use in `BACKEND_REDIRECT_URI`. |

### 2.4 ConfServ-native DDL (knowledge / DBA)

| Artifact | Description |
|----------|-------------|
| **`database/confserv_create_tables.sql`** | Filtered replica of Engineering login/access objects: Django `users`, `auth_*`, `users_*`, `token_blacklist_*`, `django_session`, `temporary_user`, plus **ConfServ** RBAC tables under schema **`[confserv]`** with prefix **`cs_`** / **`cs_portal_*`**. Optional seed: **`confserv_initial_data.sql`**. Does **not** copy full Engineering business schema. |
| **`database/README.md`** | How this file relates to the Engineering export and app `db_table` work. |

### 2.5 Out of scope / follow-ups (not done in this step)

- Full **ECLayout**-style app shell, sidebar, and all Engineering routes in ConfServ.
- **Dual database** (ConfServ data DB + read-only auth DB) if auth must stay on a different server — would need **database router** and product decision.
- **SSO** end-to-end verification in a deployed environment (depends on Azure app + secrets; not verified here beyond code alignment).

---

## 3. Changelog (update every time you touch this work)

> **Rule:** Add a new row (newest first) whenever you change code, config, or decisions for this initiative.

| Date (UTC) | Author | What changed |
|------------|--------|----------------|
| 2026-04-22 | Prabudeva | **Local backend port 8000:** `vite.config.ts` proxy, `config/settings.py` `BACKEND_BASE` / default CSRF hosts, `frontend` `lib/constants.ts`, README + `.knowledge` notes. Run: `python manage.py runserver 0.0.0.0:8000`. Set `VITE_API_ORIGIN=http://127.0.0.1:8000` if you use MSAL; ensure Azure AD local redirect is `...:8000/api/auth/callback/` (or match `BACKEND_REDIRECT_URI` in `.env`). |
| 2026-04-23 | Prabudeva | **Port:** canonical local API port is **8000** (Vite already proxied to `:8000`); removed **8001** from CSRF defaults and docs. |
| 2026-04-22 | Prabudeva | **`database/legacy/confserv_dev_wipe_user_objects.sql`**: full dev DB user-object drop (views → procs/funcs → FKs → tables → empty schemas) + runbook in `database/README.md` (wipe, then `confserv_create_tables.sql` for first-step minimal schema). |
| 2026-04-22 | Prabudeva | **`database/confserv_create_tables.sql`**: new DDL in `.knowledge/database/` (schema `[confserv]`, Django users/auth + JWT blacklist + `cs_*` access tables) filtered from Engineering `schema.sql`. See `database/README.md`. |
| 2026-04-21 | Prabudeva | **`database/` layout:** canonical **DDL** = `confserv_create_tables.sql`, **optional seed** = `confserv_initial_data.sql`; **dev wipe** and **`cs_ec`→`cs_portal` migration** moved to **`database/legacy/`**; all code/docs refer to new paths. |
| 2026-04-22 | Prabudeva | Initial session doc: plan, deliverables, env notes, update instructions. Engineering-auth parity (login, user app, shared EC tables, front routes + RTK auth header). |

---

## 4. How to update this session

1. **After each significant change** (PR, feature, fix, or decision):
   - Add a **row** to [§3 Changelog](#3-changelog-update-every-time-you-touch-this-work) with **date**, **name**, and **one-line** summary.
   - If the **plan** shifts, edit [§1 Goals](#1-goals-original-plan) or add a **“Revised plan (YYYY-MM-DD)”** subsection.
   - If **deliverables** change, update [§2](#2-what-we-implemented-delivered-work) (add subsections for new files, remove obsolete bullets if truly gone).
2. **Keep it factual** — file paths, env **names** (not secret values), and behavior; never paste passwords or client secrets.
3. **When the initiative is “done”** for a phase:
   - Set **Status** in the table at the top to `completed` or `superseded by <other session>`.
   - Optionally add a one-line “**Closure**” in the changelog.
4. **Cross-link** other sessions: e.g. `2026-04-21_portal-rework-baseline`, future `REFERENCE_PROJECT_ALIGNMENT` completion.

---

## 5. Quick links (repo)

| Resource | Path |
|----------|------|
| Backend user app | `user/` |
| MSAL + callbacks | `user/msal_views.py` |
| User API (Ninja) | `user/api.py` |
| EC / portal table models | `user/portal_access.py` |
| Project URLs | `conf_serv_project/urls.py` |
| Settings | `conf_serv_project/settings.py` |
| Auth bearer | `conf_serv_project/auth.py` |
| Front login & gates | `src/features/auth/`, `src/App.tsx` |
| API + bearer for RTK | `src/services/api.ts`, `src/lib/auth.ts` |

---

## 6. Related

| Document | Path |
|----------|------|
| Portal rework baseline (git + reference checklist) | `../2026-04-21_portal-rework-baseline/PORTAL_REWORK_BASELINE.md` |
| Reference project alignment (path TBD) | `../2026-04-21_portal-rework-baseline/REFERENCE_PROJECT_ALIGNMENT.md` |
| Project ref (Key Vault *names*, architecture) | `../../PROJECT_REFERENCE.md` |
