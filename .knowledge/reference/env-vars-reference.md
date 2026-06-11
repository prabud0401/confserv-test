# ConfServ — Environment Variables Reference

**Audience:** Developers
**Last updated:** 2026-06-02

All `.env` keys across all 3 repos. **Never commit real values to git.**
For production, secrets are stored in Azure Key Vault and injected by the CI/CD pipeline or `kv_bootstrap.py`.

---

## Repo 1 — Frontend (`frontend.highgate_conference_services`)

File: `.env` (copy from `.env.example`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_BASE_URL` | Yes | `/api` | Backend API base path. Use `/api` in local dev (Vite proxy handles it). In production set to the full URL e.g. `https://highgate-conference-services.blueoceansp.ai/api`. |
| `VITE_API_ORIGIN` | Yes | `http://localhost:8010` | Full origin of the backend server. Used for MSAL auth redirect URLs. In prod: public API URL with no port. |
| `VITE_FRONTEND_URL` | Yes | `http://localhost:5180` | Full URL of the frontend app. Used for CORS and redirect URLs in MSAL flow. |
| `VITE_USE_MOCKS` | No | `false` | Set `true` to run the app using mock data only (no backend needed). Use for demos or local dev without a DB connection. Legacy — only affects internal/lab pages. |
| `VITE_SHOW_PROTOTYPE_ROUTES` | No | `false` | Set `true` to show hidden dev/lab pages (ClientProgramPage, InternalComms, AdminProgram etc.). Keep `false` in production and client demos. |

---

## Repo 2 — Backend (`backend.highgate_conference_services`)

File: `.env` (copy from `.env.example`)

### Core Django

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SECRET_KEY` | Yes (prod) | None | Django secret key. Any random string for local dev. Must be set in production — app refuses to start if `DEBUG=False` and this is missing. |
| `DEBUG` | No | `True` | Set `False` in staging/prod. When `False`, Django shows generic error pages and requires `SECRET_KEY`. |
| `ALLOWED_HOSTS` | No | `localhost,127.0.0.1` | Comma-separated list of allowed hostnames. In prod add the Azure App Service domain and custom domain. |

### Database (Azure SQL)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DB_ENGINE` | Yes | `mssql` | Must be `mssql` or `sql_server`. SQLite is not supported in production. |
| `DB_HOST` | Yes | — | Azure SQL server hostname e.g. `server-name.database.windows.net`. |
| `DB_NAME` | Yes | `sqldb-highgate-conf-serv-dev` | Database name. Dev: `sqldb-highgate-conf-serv-dev`. Prod: ask Prabudeva. |
| `DB_USER` | Yes | — | SQL login username (also accepted as `DB_USERNAME`). |
| `DB_PASSWORD` | Yes | — | SQL login password. In prod this comes from Key Vault. |

> **Firewall note:** Your machine's IP must be whitelisted in Azure SQL Server → Networking. Error `40615` means your IP is blocked.

### URLs & CORS

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `FRONTEND_URL` | Yes | `http://localhost:5180` | Frontend origin. Used in CORS allowed origins and MSAL redirect config. |
| `BACKEND_BASE_URL` | Yes | `http://localhost:8000` | Backend public URL. Used for constructing MSAL callback redirect URIs. In prod: `https://highgate-conference-services.blueoceansp.ai`. |
| `BACKEND_REDIRECT_URI` | No | `{BACKEND_BASE_URL}/api/auth/callback/` | MSAL OAuth2 callback URL. Leave unset to use the default. |

### SSO / MSAL (Microsoft Azure AD)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SSO_CLIENT_ID` | Yes (SSO) | — | Azure AD app registration client ID. Can be a raw UUID or a Key Vault secret name (prefixed `kv://`). |
| `SSO_CLIENT_SECRET` | Yes (SSO) | — | Azure AD app registration client secret. Use Key Vault reference in production. |
| `MSAL_CLIENT_ID` | No | Same as `SSO_CLIENT_ID` | Alternative to `SSO_CLIENT_ID`. Use one or the other. |
| `MSAL_CLIENT_SECRET` | No | Same as `SSO_CLIENT_SECRET` | Alternative to `SSO_CLIENT_SECRET`. |
| `MSAL_AUTHORITY` | No | `https://login.microsoftonline.com/common` | Azure AD authority URL. For single-tenant deployments set to `https://login.microsoftonline.com/<tenant-id>`. |
| `MSAL_SCOPE` | No | `User.Read` | Space-separated MSAL scopes. Do not include `openid`, `profile`, `offline_access`, or `email` — Django handles these. |

### Key Vault

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `AZURE_KEY_VAULT_URL` | No | — | Azure Key Vault URL e.g. `https://kv-confserv-dev.vault.azure.net/`. When set, secrets prefixed `kv://` in other vars are resolved from Key Vault automatically. |
| `KEY_VAULT_URL` | No | — | Alias for `AZURE_KEY_VAULT_URL`. Either works. |

### Graph / Email

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GRAPH_MAIL_FROM` | Yes (email) | — | The Office 365 mailbox address the app sends emails from. Must be a valid mailbox in the tenant with the app registered as a sender. Error `ErrorInvalidUser` means this mailbox is invalid or the app lacks `Mail.Send` permission. |

### Delphi (Salesforce)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DELPHI_ORG` | Yes (Delphi live) | — | Delphi/Salesforce org identifier. Used for API routing. |
| `DELPHI_SF_ORG` | No | — | Alternative Salesforce org ID. Check which one the sync code uses. |

### Other

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ENVIRONMENT` | No | `development` | Runtime environment name. Used by Key Vault bootstrap and logging. Values: `development`, `staging`, `production`. |
| `ADLS_PATH_PREFIX` | No | — | Azure Data Lake Storage path prefix for uploaded documents. |

---

## Repo 3 — Automation (`highgate_conference_services`)

**No `.env` file.** Secrets are injected via shell environment variables or pulled from Azure Key Vault by `_utils/security/kv_bootstrap.py`.

### OpenAI

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | Yes (extraction) | — | OpenAI API key for GPT-4o-mini extraction. If unset, `kv_bootstrap.py` tries Key Vault secret names in `OPENAI_API_KEY_SECRET_NAMES`. |
| `OPENAI_API_KEY_SECRET_NAMES` | No | `scrt-confserv-openai-key,scrt-openai-api-key` | Comma-separated Key Vault secret names to try when `OPENAI_API_KEY` is not set. |

### Database (field catalog)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DB_HOST` | Yes (DB catalog) | — | Azure SQL host. Only needed if using database-backed field mappings (`dbo.rlm_delphi_field_mapping`). |
| `DB_NAME` | Yes (DB catalog) | — | Database name. |
| `DB_USER` | Yes (DB catalog) | — | SQL username. |
| `DB_PASSWORD` | Yes (DB catalog) | — | SQL password. |
| `DB_CONNECT_TIMEOUT` | No | `30` | SQL connection timeout in seconds. |
| `DB_ENCRYPT` | No | `yes` | SQL connection encryption. Keep `yes` for Azure SQL. |
| `DB_ODBC_DRIVER` | No | `ODBC Driver 18 for SQL Server` | ODBC driver name. Must match installed driver. |
| `DB_ODBC_EXTRA` | No | — | Additional ODBC connection string params. |

### Azure Storage (ADLS)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `AZURE_STORAGE_ACCOUNT_KEY` | Yes (ADLS) | — | Storage account access key for Azure Data Lake. If unset, Key Vault is tried using `KV_STORAGE_ACCOUNT_KEY_SECRET`. |
| `ADLS_STORAGE_ACCOUNT_KEY` | No | — | Alias for `AZURE_STORAGE_ACCOUNT_KEY`. |
| `KV_STORAGE_ACCOUNT_KEY_SECRET` | No | — | Key Vault secret name for the storage account key. |

### Azure Identity (Key Vault access)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `KEY_VAULT_URL` | Yes (KV mode) | — | Key Vault URL e.g. `https://kv-confserv.vault.azure.net/`. Required for Key Vault secret resolution. |
| `AZURE_CLIENT_ID` | No | — | Service principal client ID for non-interactive Key Vault auth (CI/CD, ADF). |
| `AZURE_CLIENT_SECRET` | No | — | Service principal secret. |
| `AZURE_TENANT_ID` | No | — | Azure AD tenant ID for service principal auth. |
| `ENVIRONMENT` | No | `development` | Set `production` in CI to disable dev fallbacks. |
| `RL_SKIP_KEYVAULT` | No | — | Set `1` to skip all Key Vault calls (useful for fully offline local runs with all vars set directly). |

### Extraction behaviour

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `RLM_DELPHI_MAPPING_TABLE` | No | `dbo.rlm_delphi_field_mapping` | Qualified table name for the field mapping catalog. Override if using a different schema or table name. |
| `RUN_WORD_PDF_TEST` | No | — | Set `1` to run Word→PDF conversion tests (requires Word installed on Windows). |

---

## Key Vault naming convention

In production, sensitive vars in the backend are stored as Key Vault secrets. Reference them with the `kv://` prefix:

```env
SSO_CLIENT_ID=kv://confserv-sso-client-id
SSO_CLIENT_SECRET=kv://confserv-sso-client-secret
```

The backend's `kv_bootstrap.py` resolves these at startup. Never put actual secret values in `.env` files committed to git.

---

## Related docs

- [Dev Setup Guide](./dev-setup-guide.md) — step-by-step local setup
- [Azure Deployment Guide](./deployment-guide.md) — CI/CD and production config *(to be created)*
