# ConfServ portal access catalogue

Maps every staff-facing section to a permission key. Seed with `python manage.py seed_portal_permissions`.

**Source of truth (code):** `frontend.highgate_conference_services/src/features/internal/users/portalPermissionCatalog.ts`

## Sidebar sections (2026-05-22)

Nav is built from permissions with `navIcon` + `navSection`. One sidebar item per route slug (e.g. `cs.bookings` + `manage.bookings` → single **Bookings**).

| Section | Items |
|---------|-------|
| **MAIN** | Bookings, Inbox, Calendar |
| **INSIGHTS** | Dashboard, Reports |
| **MANAGE** | Clients, **CS** |
| **ADMIN** | **Property**, Settings |

## Conference Services (any `/:prefix/`)

| Key | Label | Route | Sidebar | Status |
|-----|-------|-------|---------|--------|
| `cs.bookings` | Bookings | `/:prefix/bookings` | MAIN | Live |
| `cs.inbox` | Inbox | `/:prefix/inbox` | MAIN | Live |
| `cs.calendar` | Calendar | `/:prefix/calendar` | MAIN | Coming soon |
| `cs.dashboard` | Dashboard | `/:prefix/dashboard` | INSIGHTS | Coming soon |
| `cs.reports` | Reports | `/:prefix/reports` | INSIGHTS | Coming soon |
| `cs.clients` | Clients | `/:prefix/clients` | MANAGE | **Live** (2026-05-22) |
| `cs.user_approvals` | CS | `/:prefix/user-approvals` | MANAGE | **Live** (2026-05-22) |
| `cs.settings` | Settings | `/:prefix/settings/...` | ADMIN | Live |
| `cs.settings.property` | Property | `/:prefix/property` | ADMIN | **Live** (2026-05-25) |
| `cs.settings.delphi_sync` | Delphi sync (settings) | `/:prefix/settings/delphi-sync` | — | **Live** (2026-05-25) |
| `cs.notifications.view` | Notifications (in-app) | — | — | Live |
| `cs.notifications.act` | Act on notifications | — | — | Live |

**Legacy redirect:** `/:prefix/settings/user-approvals` → `/:prefix/user-approvals`.

## Management permissions (no separate `/manage` prefix)

| Key | Label | Route | Status |
|-----|-------|-------|--------|
| `manage.bookings` | Bookings (manage) | Same as `cs.bookings` | Live (deduped in sidebar) |
| `manage.properties` | Properties | `/:prefix/settings/properties` | Live |
| `manage.delphi_mapping` | Delphi Mapping | `/:prefix/settings/delphi-mapping` | Live |
| `manage.users` | User Access | `/:prefix/settings/users` | Live |
| `manage.tables` | DB Tables | `/:prefix/settings/tables` | Live |
| `manage.notifications` | Notification types | `/:prefix/settings/notifications`, **Outbound emails** | Live |
| `manage.user_approvals` | CS (alt) | Same as `cs.user_approvals` | Live |

**Removed 2026-05-21:** `manage.jobs` — duplicated Bookings; `/:prefix/jobs` redirects to `bookings`.

## Settings sidebar (2026-05-22)

| Item | Route | Permission |
|------|-------|------------|
| Main tables | `settings/table-columns` | `cs.settings` |
| Property | `settings/property` → redirects `property` | `cs.settings.property` |
| Delphi sync | `settings/delphi-sync` | `cs.settings.delphi_sync` |
| Notifications (in-app) | `settings/notifications` | `manage.notifications` |
| **Outbound emails** | `settings/outbound-emails` | `manage.notifications` |
| Profile | `settings/profile` | (all staff) |

User approvals **removed** from Settings nav — use main sidebar **CS**.

## Property scoping (separate from page permissions)

- **Portfolio-wide** (`portfolio_wide`): may assign any property (or sidebar-filtered subset) on approve; sees full Available list when approving users.
- **Assigned properties**: sidebar + external-user lists filter to assigned names/ids; Available list on approve = assigned properties only.
- **Single property**: sidebar shows property label only (no “All properties”).

Profile reload: `GET /user/get-logged-in-user` after changes on User Access.

## CS approve rules (2026-05-22)

- Without **`manage.users`**: approver can only assign **their own** `portal_role_id`.
- With **`manage.users`**: any portal role in dropdown.

See **`docs/cs-external-users-and-email.md`** for full API and smoke tests.
