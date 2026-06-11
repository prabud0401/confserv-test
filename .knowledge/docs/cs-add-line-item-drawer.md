# CS — Add line item drawer

**Route:** `/cs/bookings/events/:bookingId/events/:eventId`  
**Trigger:** blue **+** in Line items toolbar  
**Component:** `src/features/tableViews/AddLineItemDrawer.tsx`  
**API:** `POST /api/booking-events/event-items` (`useCreateEventItemMutation`)

---

## Flow

1. User picks **Section** (BEO document section for where the line appears on the event).
2. User picks **Item** from property catalog or types name manually.
3. Catalog fields auto-fill (price, description, units, admin %, gratuity, revenue class).
4. Submit creates row with `source=manual`; list refetches via RTK invalidation.

**Required:** section + item name.

---

## Data sources

| Field | Source |
|-------|--------|
| Section dropdown | `GET /properties/{id}/document-sections` + distinct `beo_section` on catalog items |
| Item dropdown | `GET /properties/{id}/items` (active only; excludes `** … **` note templates) |
| Revenue-class hint | `GET /properties/{id}/section-rev-classes` |

**Prerequisite:** run `POST /properties/{id}/pull-templates` if catalog or sections are empty.

---

## Important: two different “section” concepts

| Concept | Salesforce / DB | Used for |
|---------|-------------------|----------|
| **BEO document section** | `booking_mirror_document_section.section_name` | Where line item appears on BEO (user picks in drawer) |
| **Catalog item beo_section** | `booking_mirror_property_item.beo_section` (from `nihrm__BeoSection__r`) | NIHRM item grouping — often **different** from document section names |

Matching logic (shared module `src/lib/propertySectionCatalog.ts` — same as Property → Catalog page):

1. `buildSectionCatalogBuckets()` groups items under BEO document section names (`itemMatchesSection`, rev-class keys, `dedupeSectionNames`).
2. If no matches for selected section → show **full property catalog** with note: *“No items tagged for {section} — showing full property catalog.”*
3. On save, **`beo_section` = user-selected document section**, not catalog item’s `beo_section`.

**Catalog merge (2026-05-25):** Items merged into a non-canonical member are **hidden** in the item dropdown (`usePropertyCatalogMergeHiddenIds` + `propertyCatalogVisibility.ts`). Canonical item remains selectable. Configure merges on `/:prefix/property/catalog`. See **`docs/cs-property-admin.md`**.

---

## Add event (booking detail)

**Route:** `/cs/bookings/events/:id`  
**Component:** `MockAddRecordDrawer` — **mock only** (no create-event API; events come from Delphi sync).

---

## Table column settings (related)

View keys seeded in backend `apply_confserv_table_view_ddl`:

| View key | Section |
|----------|---------|
| `admin.event_detail.event` | Event details grid |
| `admin.event_detail.items` | Line items table |

Settings tab: **Event detail** on `/cs/settings/table-columns?table=event-detail`.

---

## Git

| Repo | Branch | Notes |
|------|--------|-------|
| Frontend | `dev` | `AddLineItemDrawer` wired in `EventDetailView.tsx` |
| Backend | `dev` | `POST /event-items`, table-view seeds |
