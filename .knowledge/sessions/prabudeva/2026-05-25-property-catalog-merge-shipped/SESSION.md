# Session — Property catalog unify, merge API, Delphi on Property

**Date:** 2026-05-25  
**Owner:** prabudeva  
**Branch:** `feature/2026-05-23-task-t10-delphi-sync-management`  
**Repos:** `frontend.highgate_conference_services`, `backend.highgate_conference_services`

---

## Goal

1. **Property admin** respects sidebar All properties vs single hotel (aggregate vs scoped data + breadcrumbs).
2. **Unify** Catalog items + Document sections + Merge items into one **Catalog** flow (sections → items → merge + history).
3. **Delphi pulls** on Property page (Overview / Catalog / Bookings), not only Settings.
4. Fix **All properties** catalog UX (no wall of Pull catalog buttons).
5. Ship **dev** then **main**.

---

## Shipped

### Property scope & shell

- `usePropertySettingsScope`, `useMultiPropertyEndpointQuery`
- Routes: `/:prefix/property`, `/catalog`, `/sync`; legacy settings + old sub-routes redirect
- ADMIN nav: Overview | Catalog | Delphi sync
- Breadcrumbs + header toolbar (search, visible/hidden stats on catalog)

### Unified catalog

- `propertySectionCatalog.ts` shared with Add line item drawer
- Per-section visibility (localStorage), merge UI, merge history table
- Multi-property: collapsible rows, one pull per hotel

### Backend merge

- Tables: `confserv_property_catalog_merge_{group,member,history}`
- `apply_confserv_property_catalog_merge_ddl` on **dev + prod**
- API: GET/POST/DELETE catalog-merges, GET merge-history

### Delphi on Property

- `PropertySyncPage` + property-scoped pull components
- Settings `/:prefix/settings/delphi-sync` unchanged

### Bookings (same branch)

- Prospect-first default tab; archive past + non-Prospect/Definite
- Permissions: `cs.settings.property`, `cs.settings.delphi_sync`

---

## PRs (Azure DevOps)

| Step | Frontend | Backend |
|------|----------|---------|
| feat → dev | **5449** (squash) | **5450** (squash) |
| dev → main | **5453** (conflict resolve → squash) | **5454** (squash) |

---

## Knowledge updated (2026-05-25)

- `docs/cs-property-admin.md` (new master reference)
- `docs/cs-settings-property.md`, `cs-add-line-item-drawer.md`, `portal-access-catalogue.md`, `cs-staff-portal-routes.md`, `delphi-sync-catalogue.md`
- `database/migrations/2026-05-25_property_catalog_merge.sql`
- `highgate-confserv-portal/items.yaml`, `summary.md`
- `sessions/prabudeva/2026-05-23-task-t10-delphi-sync-management/README.md`
- `sessions/prabudeva/memory/2026-05-25.md`

---

## Follow-ups (not blockers)

- Grant `cs.settings.property` / `cs.settings.delphi_sync` to CS roles in User Access if missing
- Bookings `sync-today` has no `property_id` filter (portfolio-wide)
- Catalog show/hide overrides still localStorage (not DB)
- T10 `confserv_delphi_sync_run` BE audit table — migration exists; UI may still use session storage for last run
