# CS — Property admin (catalog, merge, Delphi sync)

**Routes:** `/:prefix/property` (overview) · `/:prefix/property/catalog` · `/:prefix/property/sync`  
**Permissions:** `cs.settings.property` (Property nav) · `cs.settings.delphi_sync` (Delphi sync tab + pulls)  
**Layout:** `StaffLayout` → `AppShell` — property scope from sidebar `AdminPropertyFilterContext`  
**Shipped:** 2026-05-25 → **main** (FE PR **5453**, BE PR **5454**; feat→dev PRs **5449** / **5450**)  
**Portal config (section order + Ext/Int):** 2026-05-28 → **main** (FE `459f50a`, BE `5e8d27f`) — [`SESSION`](../sessions/prabudeva/2026-05-28-task-beo-sections-catalog-flags/SESSION.md)

Legacy `/:prefix/settings/property/*` redirects to `/:prefix/property/*`. Settings still has **Settings → Delphi sync** (`/:prefix/settings/delphi-sync`) for the same pull UX in settings context.

---

## Sidebar property filter

| Selection | Scope | Breadcrumb (catalog) |
|-----------|--------|----------------------|
| All properties (empty multi-select) | Aggregate all hotels in user scope | `All properties / Property / Catalog` |
| One hotel | Single `mirror_property_id` | `{Hotel} / Property / Catalog` |
| N hotels | Batch per property (collapsible rows) | `N properties / Property / Catalog` |

**Hooks:** `usePropertySettingsScope.ts` · `useMultiPropertyEndpointQuery.ts` (RTK `dispatch(endpoint.initiate(id)).unwrap()` per property).

**Header toolbar (catalog only):** search + visible/hidden stats via `PropertySettingsToolbarContext` → `AppHeader` (not repeated in page body).

---

## Nav (ADMIN section)

| Tab | Route | Page |
|-----|-------|------|
| Overview | `/:prefix/property` | Linked tables + `PropertyDetailCard` |
| **Catalog** | `/:prefix/property/catalog` | Unified sections → items → merge |
| **Delphi sync** | `/:prefix/property/sync` | Property / Catalog / Bookings pull tabs |

**Removed** (redirect to catalog): `property/catalog-items`, `property/sections`, `property/merge-items`.

---

## Catalog page (unified)

**Component:** `PropertyCatalogPage.tsx` · `PropertyCatalogPropertyPanel.tsx`  
**Grouping:** `src/lib/propertySectionCatalog.ts` — same logic as **Add line item** (`itemMatchesSection`, rev-class keys).  
**Order + visibility:** `[confserv].[property_catalog_section_config]` / `property_catalog_item_config` via `GET .../catalog-config` (`src/lib/catalogPortalConfig.ts`).

**UX (2026-05-28):** Master–detail — left **Sections** nav (`staffNavPanelStyle`, up/down reorder) + right **AdminTable** for active section. Search jumps to matching section.

Per section / item:

- **Ext / Int** flags (customer vs staff visibility) — server-backed; `PUT .../catalog-config/items/bulk`
- **Section order** — `sort_order` per property; `PUT .../catalog-config/sections/reorder` (staff-editable, not hardcoded)
- Merge: select items → pick canonical → merge; unmerge; **merge history** table
- Single property: **Pull catalog** → `POST .../pull-templates` (auto-upserts new section config rows)
- Multi-property: read-only browse per hotel row

**Event workspace / client portal** use the same section order and flags (`getEnabledSectionBuckets` + portal config).

**Merged items in Add line item:** non-canonical members hidden in picker (`usePropertyCatalogMergeHiddenIds`).

**DDL:** `python scripts/run_manage.py apply_confserv_property_catalog_portal_config_ddl --target dev|prod` · SQL: `database/migrations/2026-05-28_property_catalog_portal_config.sql` (applied dev + prod 2026-05-28)

---

## Catalog merge (backend)

**DDL:** `python manage.py apply_confserv_property_catalog_merge_ddl` (dev + prod applied 2026-05-25). Knowledge SQL: `database/migrations/2026-05-25_property_catalog_merge.sql`.

| Table | Purpose |
|-------|---------|
| `confserv_property_catalog_merge_group` | Per property + `section_name` + `canonical_item_id` |
| `confserv_property_catalog_merge_member` | Member `property_item_id`s; one canonical per group |
| `confserv_property_catalog_merge_history` | Audit: merge / unmerge actions |

**API** (`catalog_merge_routes.py`):

| Method | Path |
|--------|------|
| GET/POST | `/api/booking-events/properties/{id}/catalog-merges` |
| DELETE | `.../catalog-merges/{group_id}` |
| GET | `.../catalog-merge-history` |

**FE:** RTK in `bookingEventsApi.ts`.

---

## Delphi sync on Property

**Page:** `PropertySyncPage.tsx` — reuses `src/features/delphiSync/` panels.

| Tab | Component | Scope notes |
|-----|-----------|-------------|
| Property | `PropertyDelphiPropertyPull.tsx` | Workbook when all properties; per-hotel when filtered |
| Catalog | `PropertyDelphiCatalogPull.tsx` | Per-hotel cards |
| Bookings | `PropertyDelphiBookingsPull.tsx` | `sync-today` scoped via **`property_salesforce_ids`** (hotels in sidebar filter); Settings/header pull remains portfolio-wide |

Settings route `/:prefix/settings/delphi-sync` remains; Property tab duplicates pulls in property context (T10).

---

## Key frontend files

| Path | Purpose |
|------|---------|
| `src/features/settings/property/PropertySettingsPage.tsx` | Route shell + sub-routes |
| `src/features/settings/property/PropertyCatalogPage.tsx` | Unified catalog |
| `src/features/settings/property/PropertySyncPage.tsx` | Delphi sync tabs |
| `src/lib/propertySectionCatalog.ts` | Section ↔ item matching (shared with drawer) |
| `src/contexts/PropertySettingsToolbarContext.tsx` | Header search/stats |
| `src/layouts/StaffLayout.tsx` | Breadcrumbs: Property / Catalog / Delphi sync |
| `src/features/internal/users/portalPermissionCatalog.ts` | `cs.settings.property`, `cs.settings.delphi_sync` |

---

## Related docs

| Doc | Topic |
|-----|-------|
| `docs/cs-add-line-item-drawer.md` | Line item picker + shared section logic |
| `docs/delphi-sync-catalogue.md` | Pull endpoints reference |
| `docs/cs-settings-property.md` | Historical Settings-only overview (superseded for catalog/merge) |
| `sessions/prabudeva/2026-05-25-property-catalog-merge-shipped/SESSION.md` | Merge ship log |
| `sessions/prabudeva/2026-05-28-task-beo-sections-catalog-flags/SESSION.md` | Portal section order + Ext/Int ship log |
