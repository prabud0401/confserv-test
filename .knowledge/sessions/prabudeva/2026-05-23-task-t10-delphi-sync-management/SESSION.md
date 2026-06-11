# Session — T10 Delphi sync control plane (partial ship)

**Date:** 2026-05-25  
**Owner:** prabudeva  
**Branch:** `feature/2026-05-23-task-t10-delphi-sync-management`  
**Related ship log:** [`2026-05-25-property-catalog-merge-shipped`](../2026-05-25-property-catalog-merge-shipped/SESSION.md)

---

## Shipped

### Delphi sync (functional pulls)

- **`src/features/delphiSync/`** — modular components (Pull now, property select, bookings params, last result, panels)
- **Settings:** `/:prefix/settings/delphi-sync` — Property | Catalog | Bookings | Reference tabs with **Pull now**
- **Property:** `/:prefix/property/sync` — same components, property-scoped
- Permission: `cs.settings.delphi_sync`

### Merged with Property catalog work (same branch)

- Property admin `/:prefix/property` (Overview, Catalog, Delphi sync)
- Catalog merge API + UI
- Bookings: prospect-first tab; archive rules tweak
- Permissions: `cs.settings.property`

### PRs → main

| Repo | feat→dev | dev→main |
|------|----------|----------|
| FE | **5449** | **5453** |
| BE | **5450** | **5454** |

---

## Not shipped (T10 Phase 2 — optional)

- Persist last run to `confserv_delphi_sync_run` — DDL: `database/migrations/2026-05-25_delphi_sync_run.sql` (apply + BE write + FE load)
- Operations table: enable/disable per operation, schedule
- Bookings `sync-today` **property_id** filter (still portfolio-wide)

---

## Docs updated

- `docs/cs-property-admin.md`
- `docs/delphi-sync-catalogue.md`
- `docs/cs-settings-property.md`, portal routes

---

## Unblocks

- **T1** follow-up — operators can run **future definites** preset from Delphi sync before fixing list UI

---

*See [`README.md`](./README.md) · [`AUDIT_AND_IMPLEMENTATION_PLAN.md`](./AUDIT_AND_IMPLEMENTATION_PLAN.md)*
