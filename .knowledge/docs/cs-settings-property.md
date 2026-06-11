# CS Settings — Property (legacy overview)

> **2026-05-25:** Property **catalog, merge, and Delphi pulls** moved to **ADMIN → Property** (`/:prefix/property`). See **`docs/cs-property-admin.md`** for the current reference.

**Settings overview (still live):** `/:prefix/settings/property` → redirects to `/:prefix/property`  
**Permission:** `cs.settings.property` (ADMIN nav) · `cs.settings` still gates Settings hub

---

## Settings sidebar nav (CS)

| Item | Route | Status |
|------|-------|--------|
| Main tables | `/:prefix/settings/table-columns` | Live |
| Property | `/:prefix/settings/property` | Redirect → `/:prefix/property` |
| **Delphi sync** | `/:prefix/settings/delphi-sync` | Live (`cs.settings.delphi_sync`) |
| User approvals | moved to `/:prefix/user-approvals` | Live |
| Profile | `/:prefix/settings/profile` | Live |
| Properties / Delphi Mapping / User Access / DB Tables / Notifications | manage permissions | Live |

**ADMIN sidebar (separate from Settings):** **Property** → Overview | Catalog | Delphi sync.

---

## Property overview (`/:prefix/property`)

**Breadcrumb:** `{scope} / Property` (e.g. `All properties / Property`)

### Linked tables (stat cards)

Counts for **active property scope** (single or aggregated):

| Card | Table | API |
|------|-------|-----|
| Bookings | `booking_mirror_booking` | `GET /bookings/full` |
| Booking Jobs | `confserv_booking_job` | `GET /jobs` |
| Document Templates | `booking_mirror_document_template` | `GET /properties/{id}/templates` |
| Property Items | `booking_mirror_property_item` | `GET /properties/{id}/items` |
| Document Sections | `booking_mirror_document_section` | `GET /properties/{id}/document-sections` |
| Section Revenue Classes | `booking_mirror_section_rev_class` | `GET /properties/{id}/section-rev-classes` |

### Property details

`PropertyDetailCard.tsx` — identity, address, integration fields from `useListConfservPropertiesFullQuery()`.

---

## Delphi sync

| Location | Route |
|----------|-------|
| Settings | `/:prefix/settings/delphi-sync` |
| Property admin | `/:prefix/property/sync` |

See **`docs/delphi-sync-catalogue.md`** and **`docs/cs-property-admin.md`**.

---

## History

| Date | Change |
|------|--------|
| 2026-05-20 | Settings Property + in-tab Delphi sync (PR !5352) |
| 2026-05-22 | Delphi sync → separate settings route |
| 2026-05-25 | Unified catalog + merge API; Property ADMIN nav; PRs 5449–5454 → **main** |
