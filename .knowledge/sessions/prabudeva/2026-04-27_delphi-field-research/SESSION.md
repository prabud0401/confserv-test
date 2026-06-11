# Session: Delphi (Salesforce) — field & API research

| Field | Value |
|--------|--------|
| **Session folder** | `sessions/prabudeva/2026-04-27_delphi-field-research/` |
| **Primary doc** | `SESSION.md` (this file) |
| **Owner** | Prabudeva Udayasooriya |
| **Git branch** | `knowledge/2026-04-27-delphi-field-research` (from `dev`) |
| **Started** | 2026-04-27 |

## Purpose

Research and document **which Salesforce (Amadeus Delphi / NIHRM) fields and objects** the Conf Serv backend uses today, which are **candidates for BEO/portal sync**, and **gaps** (missing describe coverage, wrong field API names, stub-only behavior when Delphi is not configured).

**Out of scope for this log** (track separately): production credential management; any schema change in Salesforce itself unless coordinated with the Delphi org admins.

## Baseline in repo (read first)

| Area | Path / notes |
|------|----------------|
| HTTP client, SOQL, org URL | `conf_serv/services/integrations/delphi/client.py` — `DelphiClient` (multi-org via `ORG_DOMAIN_MAPPING`, API `v65.0`) |
| Public integration API + cache + stub fallback | `conf_serv/services/integrations/delphi/__init__.py` |
| Stub data | `conf_serv/services/integrations/delphi/stubs.py` |
| REST routes | `conf_serv/api/delphi.py` (BEO business routes), `conf_serv/api/delphi_catalog.py` (field catalog) |
| Pydantic shapes | `conf_serv/schemas/delphi_schemas.py`, `conf_serv/schemas/delphi_catalog_schemas.py` |
| Key Vault (when not using env) | Secrets: `scrt-highgate-sales-proposal-delphi-api-id-{org}`, `scrt-highgate-sales-proposal-delphi-api-secret-{org}` |
| Env fallback | `DELPHI_CLIENT_ID`, `DELPHI_CLIENT_SECRET` in `.env` / `.env.example` |

## Objects & queries already referenced in code

- **`nihrm__Booking__c`** — contracts by hotel, booking header, BEO header, single-booking fetch.
- **`nihrm__BookingEvent__c`** — event rows per booking; line items link here. Describe used for BEO picklists.
- **`nihrm__EventItem__c`** — BEO line items (sections, revenue class, quantities, Beo section).
- **`nihrm__FunctionRoom__c`** — rooms by property / hotel code.
- **`nihrm__MenuItem__c`** — menu catalogue (`get_menu_catalogue`).
- **`nihrm__Location__c`** — property/hotel discovery (new: `get_locations()`).
- **`Account`** — client accounts (used in Sales Proposal, included for cross-reference).

## Implementation (2026-04-27)

### Backend changes

| File | Change |
|------|--------|
| `conf_serv/services/integrations/delphi/client.py` | Added `ORG_DOMAIN_MAPPING` (highgate/viceroy/hilton), `DelphiClient(org=)` param, `get_locations()`, `describe_all_objects()`, `CATALOG_TARGET_SOBJECTS` |
| `conf_serv/services/integrations/delphi/__init__.py` | Updated `_get_client()` to accept `org` param |
| `conf_serv/models/delphi_catalog.py` | **New** — 5 models: `ConfServDelphiOrg`, `ConfServDelphiProperty`, `ConfServDelphiObject`, `ConfServDelphiField`, `ConfServDelphiPicklistValue` |
| `conf_serv/models/__init__.py` | Registered new catalog models |
| `conf_serv/migrations/0011_delphi_catalog.py` | Migration for catalog tables |
| `conf_serv/management/commands/extract_delphi_fields.py` | **New** — management command: auth, describe, DB upsert, Excel export |
| `conf_serv/schemas/delphi_catalog_schemas.py` | **New** — Ninja schemas for catalog API |
| `conf_serv/api/delphi_catalog.py` | **New** — REST endpoints: orgs, properties, objects, fields, sync, export |
| `config/urls.py` | Mounted `/api/delphi-catalog/` router |

### Frontend changes

| File | Change |
|------|--------|
| `src/types/delphiCatalog.ts` | **New** — TS types for catalog entities |
| `src/types/index.ts` | Re-exports `delphiCatalog` |
| `src/services/api.ts` | Added 5 RTK Query endpoints (`DelphiCatalog` tag) |
| `src/features/internal/DelphiCatalog.tsx` | **New** — Delphi Catalog page with sObject browser, field table, filters, properties tab |
| `src/pages/InternalDelphiCatalogPage.tsx` | **New** — page wrapper |
| `src/components/internal/InternalSidebar.tsx` | Added "Delphi Catalog" nav item |
| `src/App.tsx` | Added `/internal/delphi-catalog` route |

### SQL tables created (migration 0011)

| Table | Purpose |
|-------|---------|
| `conf_serv_delphi_org` | Salesforce orgs (1 row for Highgate) |
| `conf_serv_delphi_property` | Properties from `nihrm__Location__c` |
| `conf_serv_delphi_object` | sObject metadata from describe |
| `conf_serv_delphi_field` | Field definitions per sObject |
| `conf_serv_delphi_picklist_value` | Picklist options per field |

### How to run

```bash
az login
python manage.py migrate
python manage.py extract_delphi_fields --org highgate
# Or export Excel only from existing DB data:
python manage.py extract_delphi_fields --org highgate --excel-only
```

Excel output: `.knowledge/sessions/prabudeva/2026-04-27_delphi-field-research/delphi_field_catalog.xlsx`

## Research log

| Date | Topic | Finding | Follow-up |
|------|--------|---------|-----------|
| 2026-04-27 | Session opened | Branch + this folder created from `dev` | Run describe/SOQL against org when creds available |
| 2026-04-27 | Implementation | Full catalog pipeline built (backend + frontend) | Run `az login` then `extract_delphi_fields` to populate data |

## Next steps

1. Run `az login` and `python manage.py extract_delphi_fields` to populate real data.
2. Review the Excel output and verify field names match existing SOQL in `client.py`.
3. Map portal DB fields (`conf_serv_event`, submissions) to Delphi fields for sync.
4. If any endpoint should stay stub-only for local dev, document here.

## Related

- `PROJECT_REFERENCE.md` — high-level product context.
- `reference/conf_serv_schema_current.sql` — app DB (compare to Delphi field mapping when syncing).
