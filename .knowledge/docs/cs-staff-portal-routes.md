# CS staff portal — role routes & shell (2026-05-21)

**Repos:** `frontend.highgate_conference_services` · `backend.highgate_conference_services` — **`main`** as of 2026-05-25 (PRs **5453** FE, **5454** BE; prior **5403** / **5404**)  
**Prod:** https://highgate-conference-services.blueoceansp.ai

---

## Route model

| Pattern | Audience | Layout |
|---------|----------|--------|
| `/:prefix/*` | Staff (CS, super-user, future roles) | `StaffLayout` → `AppShell` |
| `/client/:token/*` | Magic-link customers | `ClientLayout` (unchanged) |
| `/confserv` | Post-login hub | Standalone |
| `/settings/*` | Legacy | Redirect via `StaffSettingsRedirect` → `/:prefix/settings/...` |

- **`url_prefix`** comes from login (`cs_portal_role.url_prefix`). Example: `cs`, `super-user`.
- Visiting `/{wrong-prefix}/...` redirects to `/{profile.url_prefix}` (after hooks — see `StaffLayout.tsx`).
- **Deprecated browser paths:** `/admin`, `/internal`, `/manage` as top-level staff prefixes (API paths `/api/internal/*` unchanged).

---

## Sidebar & settings

- Nav built from `portalPermissionCatalog.ts` + user `permission_keys`; duplicate **Bookings** entries deduped (cs + manage → one item).
- **Sidebar sections (2026-05-22):** MAIN (Bookings, Inbox, Calendar) · INSIGHTS (Dashboard, Reports) · **MANAGE (Clients, CS)** · ADMIN (**Property**, Settings).
- **Property admin (2026-05-25):** `/:prefix/property` — Overview, **Catalog** (sections + items + merge), **Delphi sync**. Permission `cs.settings.property`. Doc: **`docs/cs-property-admin.md`**.
- **CS (user approvals):** `/:prefix/user-approvals` — main nav, not Settings tab. Legacy `/settings/user-approvals` redirects.
- **Clients:** `/:prefix/clients` — client contacts (`cs.clients`).
- **Settings** sidebar (CS): Main tables, Property, Delphi sync, **Notifications** (in-app), **Outbound emails**, Profile (+ manage tabs when permitted).
- **Settings** top tabs (manage perms): Properties, Delphi Mapping, User Access, DB Tables — `SettingsManageTabs.tsx`.
- **User Access layout:** shared `staffPanelLayout.ts` — 200px nav panels, 48px header/footer bars; RoleAccessDiagram Available column 200px.

---

## Bookings table (`CsBookingsTable`)

- Shared by **Bookings** and **Inbox** (`variant`: `bookings` | `inbox`).
- **`/:prefix/jobs`** redirects to **`bookings`** (removed duplicate CS Jobs page, 2026-05-21).
- **Header toolbar:** Definite / Prospect / Archive bucket tabs (default **Prospect**); **compact arrival date-range pill** (`CsBookingsDateRangeFilter`); assignee filter; row count; search; Delphi sync age pill (right).
- **Archive bucket:** past departure **or** status not Prospect/Definite; icon-only archive control in `CsBookingsBucketFilter`.
- **Archive bucket:** past departure **or** latest `confserv_extraction_job` status `COMPLETE` / `FAILED` — BE **`GET /extraction-jobs/by-booking`** (PR #5404).
- **Inbox variant:** job-status filter tabs + Job column; active-workflow rows only.
- **Property column:** shown when all properties or 2+ selected; hidden when exactly 1 property (name in breadcrumb). Logic: `lib/propertyColumnVisibility.ts`.
- **Owner column:** assign icon + name (`BookingOwnerAssignCell`); removed from Action column.
- **Action column:** Initiate + Defer icon buttons only — **`CS_ACTION_COL_WIDTH` 60px**; no gap before Booking column.
- **Column pin:** pin icon on header → column moves left after `#` + Action; **`position: sticky`** with cumulative `left` offsets on horizontal scroll.
- **Defer:** hides row from main list via `deferredBookings.ts` (localStorage).
- **Breadcrumbs:** `Hotel Bardo Savannah / Bookings / {booking}` via `withPropertyBreadcrumb` + unified `Breadcrumb` (12px).

---

## Property filter

- Multi-select in sidebar (`SidebarPropertyFilter`); empty selection = all in scope.
- Header property label: `propertyHeaderLabel()` — single name, `N properties`, or `All properties` (`lib/propertyScopeFilter.ts`).

---

## Themes (2026-05-22)

Staff UI supports **light**, **mixed** (default), and **dark** via `ThemeContext`. Layout sizes are fixed px tokens in `index.css`; themes change colors only. See **`docs/cs-portal-shell.md`** and **`sessions/prabudeva/2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md`**.

---

## Bug fix (2026-05-21) — blank `/cs/bookings`

**Symptom:** White screen after load.

**Cause:** `const { data: rows = [] }` from RTK Query creates a **new `[]` every render** while loading → `setListFilters` effect loop → “Maximum update depth exceeded”. Secondary: `StaffLayout` early `return <Navigate>` **before** `useMemo` hooks → “Rendered fewer hooks than expected”.

**Fix:** Stable `EMPTY_*` constants in `CsBookingsTable.tsx`; move prefix redirect after all hooks in `StaffLayout.tsx`.

---

## DB / migrations (knowledge)

| Migration | Purpose |
|-----------|---------|
| `2026-05-21_cs_portal_role_url_prefix.sql` | `url_prefix` column + seeds |
| `2026-05-22_em6_otp_on_booking_job.sql` | OTP columns on booking job |
| P4 batch (2026-05-22) | See `docs/cs-external-users-and-email.md` |

Apply on dev/prod per `database/README.md`.

---

## External users & email (P4 — 2026-05-22)

| Route | Purpose |
|-------|---------|
| `/:prefix/user-approvals` | Delphi staff pending approve (**CS**) |
| `/:prefix/clients` | Client contacts list |
| `/:prefix/settings/outbound-emails` | Email template admin |

Detail breadcrumb: `{Property} / CS / {User display name}`.

Full reference: **`docs/cs-external-users-and-email.md`**.

---

## Backend APIs (bookings workflow)

| Endpoint | Purpose |
|----------|---------|
| `GET /jobs/` | Booking job queue / enriched jobs |
| `POST /jobs/{id}/initiate` | Send initiate portal email (template + OTP) |
| `GET /extraction-jobs/by-booking` | Latest extraction job status per mirror booking (Archive tab) |
| `POST /bookings/sync-today` | Delphi sync trigger (header pill) |
| `GET/POST /user/external-users/*` | CS + Clients approve flow |

---

## Release flow

1. Feature branch → PR → **`main`** (2026-05-22: direct feature→main PRs #5403 FE, #5404 BE).
2. Smoke: login → role prefix → `/bookings` loads; bucket tabs + date filter; pin column on scroll; Settings tabs; no blank screen.
3. Prod: https://highgate-conference-services.blueoceansp.ai

---

## Related

| Doc | Topic |
|-----|-------|
| `docs/cs-portal-shell.md` | Header/sidebar typography + layout tokens |
| `docs/portal-access-catalogue.md` | Permission keys + sidebar sections |
| `sessions/prabudeva/2026-05-22-sprint-1-3-merge/SESSION.md` | Sprint 1+3 merge + PRs #5403 / #5404 |
| `sessions/prabudeva/2026-05-21-staff-nav-layout-cleanup/SESSION.md` | Layout + nav reorg + PRs 5394–5397 |
| `docs/cs-external-users-and-email.md` | P4: CS/Clients, outbound email, OTP, migrations |
| `sessions/prabudeva/2026-05-22-p4-email-identities-shipped/SESSION.md` | P4 ship log |
| `docs/cs-property-admin.md` | Property catalog, merge API, Delphi on Property (2026-05-25) |
| `sessions/prabudeva/2026-05-25-property-catalog-merge-shipped/SESSION.md` | Property catalog merge ship log |
