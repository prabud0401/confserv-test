# ConfServ — Developer Setup Guide

**Audience:** Developers (Prabudeva, Kasun, Sasindu)
**Repos covered:** All 3 — frontend, backend, automation
**Last updated:** 2026-06-02

---

## Prerequisites

Install these before starting:

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 20+ | For the frontend |
| Python | 3.11+ | For backend and automation |
| Git | Any | Connect to Azure DevOps |
| ODBC Driver 18 for SQL Server | Latest | Required for Azure SQL connection |
| Azure CLI (`az`) | Latest | For Key Vault access in dev |
| Docker (optional) | Latest | For running the full stack locally |

---

## The 3 Repos

| Repo name | Azure DevOps path | Local clone suggestion |
|-----------|------------------|----------------------|
| `frontend.highgate_conference_services` | `BlueOcean/ConfServ` | `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services` |
| `backend.highgate_conference_services` | `BlueOcean/ConfServ` | `D:\BlueOcean main\ConfServ\backend.highgate_conference_services` |
| `highgate_conference_services` (automation) | `BlueOcean/ConfServ` | `D:\BlueOcean main\ConfServ\highgate_conference_services` |

Clone all three before starting. The repos are independent — there is no monorepo root.

---

## Repo 1 — Frontend (`frontend.highgate_conference_services`)

### Stack
React 19 · Vite 6 · MUI 7 · Tailwind · Redux / RTK Query

### Setup

```bash
cd frontend.highgate_conference_services

# Install dependencies
npm install

# Copy env file
cp .env.example .env
# Edit .env — see Env Vars Reference for all keys
```

### Key `.env` values for local dev

```env
VITE_API_BASE_URL=/api           # Uses Vite proxy → Django on :8010
VITE_API_ORIGIN=http://localhost:8010
VITE_FRONTEND_URL=http://localhost:5180
VITE_USE_MOCKS=false             # true = demo mode without backend
VITE_SHOW_PROTOTYPE_ROUTES=false # true = show dev/lab pages
```

### Run

```bash
npm run dev
# Opens at http://localhost:5180
```

The Vite dev server proxies `/api` calls to `http://localhost:8010`. Make sure the backend is running before using the frontend.

### Build for production

```bash
npm run build
# Output in dist/ — served by nginx in Docker
```

### Tests

```bash
npm run test
```

---

## Repo 2 — Backend (`backend.highgate_conference_services`)

### Stack
Python 3.11 · Django 5 · Django Ninja · Azure SQL (mssql-django) · MSAL

### Setup

```bash
cd backend.highgate_conference_services

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Copy env file
cp .env.example .env
# Edit .env — minimum required: DB_HOST, DB_NAME, DB_USER, DB_PASSWORD
```

### Minimum `.env` for local dev

```env
DEBUG=True
SECRET_KEY=any-random-string-for-local-dev
DB_ENGINE=mssql
DB_HOST=<your-azure-sql-server>.database.windows.net
DB_NAME=sqldb-highgate-conf-serv-dev
DB_USER=<your-db-username>
DB_PASSWORD=<your-db-password>
FRONTEND_URL=http://localhost:5180
BACKEND_BASE_URL=http://localhost:8010
ALLOWED_HOSTS=localhost,127.0.0.1
```

> **Azure SQL firewall:** Your dev machine IP must be whitelisted in the Azure SQL server firewall rules. If you get error `40615`, add your IP in the Azure portal → SQL Server → Networking.

### Run

```bash
python manage.py migrate
python manage.py runserver 0.0.0.0:8010
# API available at http://localhost:8010/api/
```

### Useful management commands

```bash
# Seed sample conference data for demos
python manage.py seed_conference_sample_data

# Check for configuration errors
python manage.py check

# Remove legacy conf_serv_* domain tables (if still present)
python manage.py prune_conf_serv_domain --dry-run   # preview
python manage.py prune_conf_serv_domain --yes        # apply
```

### SSO / MSAL in local dev

For local dev, you can bypass SSO by using the JWT password login endpoint (`/api/auth/token/`). Full SSO requires:

```env
SSO_CLIENT_ID=<azure-ad-app-client-id>
SSO_CLIENT_SECRET=<azure-ad-app-secret>
MSAL_AUTHORITY=https://login.microsoftonline.com/<tenant-id>
```

Ask Prabudeva for the dev Azure AD app credentials — do **not** commit these to git.

### Tests

```bash
python manage.py test
```

---

## Repo 3 — Automation (`highgate_conference_services`)

### Stack
Python 3.11 · OpenAI GPT-4o-mini · Azure Data Lake Storage · Azure Key Vault

### What this repo does
- **`confserv_rlm`** — AI extraction pipeline: reads a PDF/Word document, classifies content, extracts fields, maps to Delphi catalog
- **`confserv_beo`** — BEO PDF generation: merges extracted data into a Word template and optionally converts to PDF

### Setup

```bash
cd highgate_conference_services

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### No `.env` file — secrets are injected via environment or Key Vault

This repo follows a **no `.env` file** convention. Set secrets in your shell environment or use Azure Key Vault via `kv_bootstrap.py`.

#### For local dev (using a local file, no ADLS):

```bash
# Set required env vars in your shell
set OPENAI_API_KEY=sk-...
set DB_HOST=<azure-sql-host>
set DB_NAME=<db-name>
set DB_USER=<user>
set DB_PASSWORD=<password>

# Run extraction on a local PDF
python master.py --payload-file test_rlm_payload.json
```

The file `test_rlm_payload.json` in the repo root shows the full payload structure for local testing (it is gitignored — create your own copy).

#### For dev with Azure Key Vault:

```bash
az login                            # authenticate with Azure CLI
set KEY_VAULT_URL=https://<your-kv>.vault.azure.net/
set ENVIRONMENT=development

python master.py --payload-file payload_rlm_from_db.json
```

Key Vault will automatically provide `OPENAI_API_KEY` and the storage account key.

### Payload structure (RLM extraction)

```json
{
  "local_file_path": "path/to/document.pdf",
  "hotel_code": "BARDO",
  "output_dir": "output/"
}
```

Or using ADLS:

```json
{
  "file_path": "Highgate/Confserv/documents/my-beo.pdf",
  "hotel_code": "BARDO"
}
```

See `payload_rlm_from_db.json` and `payload_beo_generate.json` in the repo root for full examples.

### Updating the field catalog from Excel

When the Delphi AI workbook (`Lookup` sheet) is updated:

```bash
python scripts/import_rlm_fields_from_xlsx.py \
  --file path/to/delphi_ai_field_mapping_highgate.xlsx \
  --out resources/delphi_field_mappings.json
```

### BEO PDF generation

```bash
python master.py \
  --module flow.confserv_beo.beo_generate \
  --process BeoGenerate \
  --payload-file payload_beo_generate.json
```

Requires Microsoft Word installed (Windows) if `convert_to_pdf: true` is set in the payload.

---

## Running the Full Stack Locally

Start in this order:

1. **Backend** — `python manage.py runserver 0.0.0.0:8010`
2. **Frontend** — `npm run dev` (proxies to `:8010` automatically)
3. **Automation** — run on demand with a payload file (not a long-running server)

Then open `http://localhost:5180`. Log in with your Microsoft account (SSO) or use the JWT token endpoint for quick local testing.

---

## Common Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| `40615` DB error | Azure SQL firewall blocks your IP | Add your IP in Azure portal → SQL Server → Networking |
| `ErrorInvalidUser` on email | `GRAPH_MAIL_FROM` mailbox not valid in tenant | Check the mailbox exists and the app has Mail.Send permission |
| Frontend 404 on `/api/` | Vite proxy not set up correctly | Confirm `VITE_API_BASE_URL=/api` and backend is on `:8010` |
| Key Vault access denied | Not logged in to Azure CLI | Run `az login` then retry |
| `ImproperlyConfigured: Set DB_ENGINE=mssql` | `DB_ENGINE` not set or wrong value | Set `DB_ENGINE=mssql` in `.env` |
| OpenAI extraction empty results | API key not set | Set `OPENAI_API_KEY` in environment |

---

## Branch Conventions

| Branch pattern | Use |
|---------------|-----|
| `main` | Production — always deployable |
| `feature/YYYY-MM-DD-<slug>` | Feature or task work (matches session log date slug) |
| `fix/<slug>` | Bug fixes |
| `hotfix/<slug>` | Urgent production fixes |

Always create a PR to merge into `main`. Do not push directly to `main`.

---

## Related docs

- [Env Vars Reference](./env-vars-reference.md) — all `.env` keys explained
- [Azure Deployment Guide](./deployment-guide.md) — deploying to staging/prod *(to be created)*
- [Database Migration Runbook](./db-migration-runbook.md) — running migrations on Azure SQL *(to be created)*
- [Knowledge Handbook](../rules/knowledge-handbook.md) — rules for the `.knowledge/` folder
