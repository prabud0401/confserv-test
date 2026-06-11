# Session — BEO sections, Set field, property catalog config

| Field | Value |
|-------|-------|
| **Branch** | `feature/2026-05-28-task-beo-sections-catalog-flags` → **dev** → **main** |
| **Shipped** | **2026-05-28** |
| **FE commit** | `459f50a` — `frontend.highgate_conference_services` |
| **BE commit** | `5e8d27f` — `backend.highgate_conference_services` |
| **Prod** | https://highgate-conference-services.blueoceansp.ai/ |

## Shipped

### Backend
- DDL: `[confserv].[property_catalog_section_config]`, `[confserv].[property_catalog_item_config]`
- Migration: `database/migrations/2026-05-28_property_catalog_portal_config.sql`
- Command: `python scripts/run_manage.py apply_confserv_property_catalog_portal_config_ddl --target dev|prod`
- API: `GET/PUT/PATCH .../catalog-config/*` (`catalog_portal_config_routes.py`)
- `ensure_section_config_rows()` on GET + after `POST .../pull-templates`
- Seed `sort_order` via `section_keys.py` (Barath order)
- Table view: `event_set` `default_visible=1` in `apply_confserv_table_view_ddl`

### Frontend
- Section order from DB: event workspace, client portal, extraction, property catalog
- **Set** in `EVENT_DETAIL_CS_HEADER_KEYS` + fallbacks
- Property catalog **master–detail** (section nav + `AdminTable`); up/down reorder
- **Ext / Int** flags per section and item; bulk item PATCH
- RTK: `CatalogPortalConfig` tag; pull-templates invalidates config

### Ops (2026-05-28)
- DDL applied **dev** and **prod** (portal config + table view)
- Git: feature pushed; fast-forward **dev** and **main** (both repos)

## Pre–6/3 call checklist

| Step | Owner | Status |
|------|-------|--------|
| Pull catalog templates for **Bardo** (seed section rows) | Prabudeva | ⏳ |
| Prod smoke: section order, Set, Ext/Int on one booking | Prabudeva | ⏳ |
| Barath sign-off on catalog UX | Barath | ⏳ |

## QA

See [README.md](./README.md) acceptance criteria · [AUDIT.md](./AUDIT.md) · plan test checklist: Bardo seeded order, Set in header, reorder persists, Ext/Int client vs staff.

## Follow-up (not this session)

- **CAT-1** — Larissa Setup Excel → inactive in Delphi
- Delphi mirror for Ext/Int flags (field names TBD)
- Optional: migrate legacy localStorage visibility overrides
