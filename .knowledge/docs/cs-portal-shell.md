# CS portal shell — header & sidebar

**Layout:** `StaffLayout` → `AppShell` → `AppSidebar` + `AppHeader`  
**Applies to:** all `/:prefix/*` staff routes (e.g. `/cs`, `/super-user`). See **`docs/cs-staff-portal-routes.md`** for full route model.

---

## Themes (2026-05-22)

Three staff themes via `ThemeContext` — cycle with sidebar footer icon (Sun → SunMoon → Moon):

| `data-theme` | Sidebar | Content |
|--------------|---------|---------|
| `light` | Light | Light |
| `mixed` | Dark | Light (**default**) |
| `dark` | Dark | Dark |

**Sizing:** Themes swap CSS color variables only. Shared layout tokens in `index.css` (`--ui-control-h`, `--ui-header-h`, `--ui-row-h`, sidebar metrics) stay **fixed px** across all themes. `.staff-shell { color-scheme: light }` prevents dark-mode control scaling.

---

## Header (`AppHeader.tsx`)

| Zone | Behavior |
|------|----------|
| **Left title** | **Breadcrumb** — `{property} / Bookings / …` via `propertyHeaderLabel` + `withPropertyBreadcrumb` |
| **Single property** | Property name in breadcrumb |
| **Multi-property** | `N properties` (not a comma-separated list) |
| **All in scope** | `All properties` |
| **Booking detail** | `Property / Bookings → {booking}` |
| **Event detail** | `Property / Bookings → {booking} → {event}` |
| **Settings** | In-page breadcrumb; property prefix on staff pages |
| **Bookings list toolbar** | Bucket tabs, **compact date-range pill**, assignee filter, row count, search |
| **Delphi sync pill** | Bookings list only — icon + compact age (`0.3h`, `1h`, `2d`); full detail on hover; triggers `POST /bookings/sync-today` |
| **Profile avatar** | Moved to **sidebar footer** (before Online status + theme toggle); menu opens upward |

Typography: header height **48px**; controls **28px**; search **11px**, width **148px**.

---

## Sidebar (`AppSidebar.tsx`)

| Setting | Value |
|---------|-------|
| Expanded width | **200px** (`STAFF_NAV_PANEL_WIDTH`) |
| Collapsed width | **56px** |
| Property filter | Footer via `SidebarPropertyFilter` — drives header title + data scoping |
| Profile + Online | Footer: `UserAvatarMenu` → Online indicator → theme toggle |
| Sections | MAIN · INSIGHTS · MANAGE · ADMIN (see `portalPermissionCatalog.ts`) |
| Theme toggle | Footer — cycles light / mixed / dark |

### Nested staff panels (`staffPanelLayout.ts`)

Use for Settings sidebar, User Access lists, RoleAccessDiagram bars:

| Token | Value |
|-------|-------|
| `STAFF_NAV_PANEL_WIDTH` | 200px |
| `STAFF_PANEL_BAR_HEIGHT` | 48px |
| Settings nav row | 32px |
| `staffNavPanelStyle` | Fixed-width left column |
| `staffPanelBarStyle` / `staffPanelFooterBarStyle` | Top/bottom action bars |

---

## Related

| Doc | Topic |
|-----|-------|
| `docs/cs-settings-property.md` | Settings → Property |
| `docs/cs-add-line-item-drawer.md` | Add line item on event detail |
| `sessions/prabudeva/2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md` | Sprint 1 UX fixes + theme sizing |
| `rules/confserv-portal-ui-ux.md` | Full UI/UX standards |

---

## Git

| Repo | Branch | Notes |
|------|--------|-------|
| `frontend.highgate_conference_services` | **`main`** | Sprint 1+3 merged 2026-05-22 (PR **#5403**): filters, workflow actions, table pin/gap, header/sidebar polish |
| `backend.highgate_conference_services` | **`main`** | PR **#5404**: `manage.jobs` removed + `GET /extraction-jobs/by-booking` |
