# ConfServ — Complete Project Reference

**Maintained by:** Prabudeva Udayasooriya  
> Consolidated from `.knowledge`, session notes (under `.knowledge/sessions/<username>/` — see `sessions/README.md`), and architecture docs. **Do not put live passwords or client secrets in this file** — use Azure Key Vault (`kv-bluocn-cstmr-prod`) or a local `.env` (gitignored).

---

## 1. Repository

| Field | Value |
|-------|-------|
| Backend API | `backend.highgate_conference_services` |
| Frontend SPA | `frontend.highgate_conference_services` |
| Umbrella / legacy | `highgate_conference_services` |
| Remote | `https://BlueOceanSP@dev.azure.com/BlueOceanSP/BlueOcean/_git/` + repo name |
| Typical working branch | Feature branches → **`main`**; P4 session used `feat/staff-nav-layout-cleanup` (FE), `feat/remove-manage-jobs-permission` (BE) |

### Latest shipped (2026-05-22)

| Area | Summary |
|------|---------|
| **P4 Email identities** | EM-1…EM-6 complete — see `docs/cs-external-users-and-email.md` |
| **CS / Clients UI** | Main nav MANAGE; review breadcrumb with user name; role/property scoping |
| **Initiate email** | DB template + Logic App; OTP optional; transactional job update |
| **Prod ops** | P4 migrations applied; `apply_confserv_table_view_ddl` fixed column editor on prod |

### Azure DevOps — updating `dev` (permissions)

| Situation | Notes |
|-----------|--------|
| **Normal push** | Works when your local commits are **ahead** of `origin/dev` on a **fast-forward** or when you merge/rebase first. |
| **Force-push (`git push --force` / `--force-with-lease`)** | Azure DevOps may return **TF401027** if you lack **Force push** on the branch. You cannot replace remote `dev` entirely without an admin granting that permission or using a **PR** from another branch instead. |
| **Diverged branches** | If local and remote `dev` both moved, **merge** or **rebase** before push, or push a **topic branch** and use a PR. Abandon half-finished merges with `git merge --abort` before committing other work. |

---

## 2. Connection Details (reference only — secrets via Key Vault / `.env`)

### Dev Database (Azure SQL — MSSQL)

| Field | Value |
|-------|-------|
| Server | `sqlsrvr-bluocn-highgate-conf-serv-dev.database.windows.net` |
| Database | `sqldb-highgate-conf-serv-dev` |
| Username | `hgconfservadmin` (also in KV `scrt-highgate-conf-serv-db-username`) |
| Password | *Retrieve from KV `scrt-highgate-conf-serv-dev-db-password` or local `.env` — never commit* |
| Django engine | `mssql` (via `mssql-django`, ODBC Driver 17) |

### Prod Database (Azure SQL)

| Field | Value |
|-------|-------|
| Server | `sqlsrvr-bluocn-highgate-conf-serv-prod.database.windows.net` |
| Database | `sqldb-highgate-conf-serv-prod` |
| Username | `hgconfserv_dbadmin` |
| KV (username) | `scrt-highgate-conf-serv-dbadmin-username` |
| KV (password) | `scrt-highgate-conf-serv-dbadmin-password` |
| Greenfield (2026-05-21) | 41 tables — DDL + migrate + seed; see `database/README.md` |

**Legacy (do not use on prod):** `hgconfservadmin`, `scrt-highgate-conf-serv-prod-db-password`

### Prod K8s (`ns-highgate-conf-serv`)

| Resource | Name |
|----------|------|
| ConfigMap | `highgate-conf-serv-prod-configmap` — `DB_HOST` must be `sqlsrvr-bluocn-highgate-conf-serv-prod.database.windows.net` (not `sqlsrvr-blueocn-highgate-prod`) |
| Secret | `highgate-conf-serv-prod-secret` — `DB_USER` / `DB_PASSWORD` = KV names `scrt-highgate-conf-serv-dbadmin-username` / `scrt-highgate-conf-serv-dbadmin-password` (not `crt-…` typo, not old `prod-db-password`) |
| URL | `https://highgate-conference-services.blueoceansp.ai` (not `.dev`) |

### SSO / MSAL (bo-app-reg-general-sso-login)

| Field | Value |
|-------|-------|
| Client ID | `c5aa8f74-5da5-46d9-9c71-99799a4ca126` |
| Tenant ID | `eb8172ed-a7a8-432c-b262-0327e4eb2097` |
| Client Secret | *KV `scrt-bluocn-bo-app-reg-general-sso-login-client-secret` — never commit plaintext* |
| KV (client-id) | `scrt-bluocn-bo-app-reg-general-sso-login-client-id` |
| KV (client-secret) | `scrt-bluocn-bo-app-reg-general-sso-login-client-secret` |

### Azure Blob Storage

| Field | Value |
|-------|-------|
| Account | `hgconfserv` |
| Container | `confserv-uploads` |
| KV (key) | `scrt-highgate-conf-serv-storage-accnt-key` |

### Microsoft Graph (email)

| Field | Value |
|-------|-------|
| Default / doc reference | `highgateautomation@highgate.com` (may be wrong for your tenant) |
| **Runtime sender** | Set **`GRAPH_MAIL_FROM`** in `.env` to a **mail-enabled** user permitted for **`Mail.Send`** in the same Entra tenant as the app registration. |
| KV (tenant) | `scrt-blueocean-tenant-id` |
| KV (client-id) | `scrt-blueocean-general-app-reg-client-id` |
| KV (client-secret) | `scrt-blueocean-general-app-reg-client-secret` |

### Azure SQL — developer firewall

From a home or roaming network, allow your **current public IP** on the **dev** logical server in Azure Portal (**error `40615`** if missing). Allow a few minutes after save.

### Key Vault

| Field | Value |
|-------|-------|
| URL | `https://kv-bluocn-cstmr-prod.vault.azure.net/` |
| Auth (dev) | `AzureCliCredential` (`az login`) |
| Auth (prod) | `DefaultAzureCredential` (Managed Identity) |

### OpenAI

| Field | Value |
|-------|-------|
| KV | `scrt-highgate-conf-serv-openai-api-key` |

### Delphi (Salesforce CRM)

| Field | Value |
|-------|-------|
| KV (id) | `scrt-highgate-sales-proposal-delphi-api-id-highgate` |
| KV (secret) | `scrt-highgate-sales-proposal-delphi-api-secret-highgate` |

### URLs

| Purpose | URL |
|---------|-----|
| Frontend (prod) | `https://highgate-conference-services.blueoceansp.ai` |
| Backend API | `https://highgate-conference-services.blueoceansp.ai/api` |
| Backend redirect (SSO) | `https://highgate-conference-services.blueoceansp.ai/api/auth/callback/` |
| Azure Portal (storage) | Storage account `hgconfserv` in Azure Portal |

---

## 3. Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite 6 |
| UI | MUI 7 + Tailwind CSS 3 |
| State | Redux Toolkit + RTK Query |
| Backend | Django 5 + Django Ninja (Pydantic schemas) |
| Database | Azure SQL (MSSQL) via `mssql-django` |
| AI | OpenAI GPT-4o-mini |
| Email | Microsoft Graph API |
| CRM | Amadeus Delphi (Salesforce) |
| Storage | Azure Blob (`hgconfserv`) |
| Secrets | Azure Key Vault |
| CI/CD | Azure Pipelines + ACR (`blueoceanregistry`) |

---

## 4. Architecture

```
Frontend (React 19 + Vite)
  RTK Query -> /api/*
  Mock mode (VITE_USE_MOCKS=true)
        |
        | HTTP
        v
Backend (Django 5 + Ninja)
  api/ (thin HTTP) -> services/ (logic) -> models/
  Routers include: events, submissions, portal, extraction, **beo-orders**, delphi, delphi-catalog, internal (+ user/auth)
        |
   +---------+---------+
   v         v         v
Azure SQL  Delphi    Graph Email
```

Key rule: `api/` files are thin HTTP handlers. All logic in `services/`. Models are data only.

---

## 5. Database Schema (ConfServ tables)

Order hub uses **`conf_serv_beo_order`** and **`conf_serv_order_log`**; legacy job tables removed with migration **`0015_beo_order`**.

See **`reference/conf_serv_schema_current.sql`** (regenerate when schemas drift) and **`reference/CONF_SERV_TASKS_AND_CHANGELOG.md`** for task IDs and changelog.

Diagram-oriented narrative: **`.knowledge/diagram-sources/`** (`INDEX.txt`).

---

## 6. Migrations

Apply Django migrations **in sequence** through **`conf_serv`** — including **`0015_beo_order`** — on each environment. If **`django_migrations`** shows applied migrations but tables are missing (schema drift), repair before re-applying (see **`DATABASE_TECHNICAL.txt`** under **`diagram-sources/`**).

Detailed history: **`reference/CONF_SERV_TASKS_AND_CHANGELOG.md`**.

---

## 7. MVP Task IDs

Summarized in **`reference/CONF_SERV_TASKS_AND_CHANGELOG.md`** (B1–B5, F1–F6, ~~JOB~~ superseded by BEO hub, I1–I2).

---

## 8. Team

| Person | Role |
|--------|------|
| Prabudeva | Frontend Lead; demo/roadmap/reference docs |
| Fouzaan | Backend Lead (Django/Ninja) — transitioned |
| Abdullah | Delphi API expert — advisory |
| Barath | Product direction |
| Kasun / Sasindu | Tech leads, architecture |
| Ileana Gaskill, Yen Lai | Client stakeholders (Highgate) |

---

## 9. The Product (what ConfServ does)

1. Contract signed in Delphi → system pulls signed contracts (automation target)  
2. Intro email to client with portal link (Graph)  
3. Client fills multi-step form OR uploads agenda → AI extracts  
4. Client previews BEO → submits for review  
5. Admin reviews field-by-field → approve/reject  
6. Approved → push to Delphi via API  
7. BEO PDF → Azure Blob  

---

## Related

| Document | Path |
|----------|------|
| Barath demo + roadmap | `.knowledge/DEMO_AND_ROADMAP.md` |
| Diagram source texts | `.knowledge/diagram-sources/INDEX.txt` |
| Tasks + migration changelog | `.knowledge/reference/CONF_SERV_TASKS_AND_CHANGELOG.md` |
| CS Property settings | `docs/cs-settings-property.md` |
| CS portal shell (header/sidebar) | `docs/cs-portal-shell.md` |
| Add line item drawer | `docs/cs-add-line-item-drawer.md` |
| Delphi sync catalogue | `docs/delphi-sync-catalogue.md` |
| Portal access routes | `docs/portal-access-catalogue.md` |
| CS external users + email (P4) | `docs/cs-external-users-and-email.md` |
| Session log (2026-05-22 P4) | `sessions/prabudeva/2026-05-22-p4-email-identities-shipped/SESSION.md` |

### Release PRs (dev → main)

| Date | Repo | Notes |
|------|------|-------|
| 2026-05-20 | FE [5352](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/frontend.highgate_conference_services/pullrequest/5352) · BE [5353](https://dev.azure.com/BlueOceanSP/BlueOcean/_git/backend.highgate_conference_services/pullrequest/5353) | Property settings + Delphi sync |
| 2026-05-21 | `frontend.highgate_conference_services` | Portal streamline (`feat/cs-coming-soon-nav` → **dev** → **main**) — role `url_prefix`, unified bookings table, Settings nav, blank-page fix |

**Policy:** Feature branches merge into **`dev`** first; production releases use PR **`dev` → `main`** only.
