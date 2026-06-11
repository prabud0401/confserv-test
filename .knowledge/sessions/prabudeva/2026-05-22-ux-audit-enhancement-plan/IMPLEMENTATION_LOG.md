# UX Audit — Implementation Log (May 22, 2026)

**Session:** [`2026-05-22-ux-audit-enhancement-plan`](./README.md)  
**Repo:** `D:\BlueOcean main\ConfServ\frontend.highgate_conference_services`  
**Local dev:** Vite `:5180` → Django `:8010`  
**Build:** `npm run build` passes after all changes below.

---

## Sprint 1 — Completed (FT-1 through FT-7, partial FT-8)

| ID | Task | Status | Notes |
|----|------|--------|-------|
| FT-1 | Styled confirm/alert modals | ✅ | `ConfirmContext.tsx` + `ConfirmProvider`; wired in `UserManager`, `RoleManager` |
| FT-2 | Total row count in bookings footer | ✅ | `Showing X–Y of Z bookings` in `CsBookingsTable.tsx` |
| FT-3 | Error states on data fetch | ✅ | Bookings table retry UI; pattern exists on workspace/detail too |
| FT-4 | US date format violations | ✅ | `ESign.tsx`, `PostSign.tsx`, `PortalBeoPreview.tsx`, `BeoDocumentView.tsx` → `@/lib/dateFormat` |
| FT-5 | Property name overflow in header | ✅ | `propertyHeaderLabel()` — single name, `N properties`, or `All properties` (no comma list) |
| FT-6 | Save confirmation on User Access toggles | ⏸ | Not implemented — audit suggested undo toast; deferred |
| FT-7 | Hide Coming Soon nav items | ✅ | Via permission catalog / role assignment (planned pages not granted by default) |
| FT-8 | Differentiate Inbox from Bookings | 🔶 | Definite / Prospect / Archive bucket tabs on bookings list (T1); inbox still same component |

**Security (audit risk):** Password login stores tokens in `localStorage` via `setAuthTokens` and navigates to `/post-auth` without URL params. SSO still briefly receives `?access=` on redirect; `PostAuthPage` strips query after storing tokens.

---

## Staff portal — themes (3 modes)

| Mode | Sidebar | Content | Default |
|------|---------|---------|---------|
| `light` | Light | Light | |
| `mixed` | Dark | Light | ✅ |
| `dark` | Dark | Dark | |

- **Cycle:** Sun → SunMoon → Moon via sidebar footer icon (`ThemeContext.cycleTheme`).
- **Storage:** `localStorage` key `cs-proto-theme`; migration `cs-proto-theme-migrated-v2` maps legacy `light` → `mixed`.
- **DOM:** `document.documentElement[data-theme]` = `light` | `mixed` | `dark`.

**Sizing rule (UX audit standard):** Themes change **colors only** via CSS variables. Layout metrics are fixed px tokens in `index.css` and must not shift between themes.

| Token | Value | Use |
|-------|-------|-----|
| `--ui-control-h` | 28px | Buttons, inputs |
| `--ui-header-h` | 48px | App header |
| `--ui-row-h` | 34px | Table body rows |
| `--ui-th-h` | 36px | Table headers |
| `--sb-nav-h` | 38px | Sidebar nav items |
| `--sb-header-h` | 52px | Sidebar logo block |
| `--sb-footer-h` | 36px | Sidebar footer |
| Settings nav row | 32px | `SettingsSidebar.tsx` |

- `.staff-shell { color-scheme: light }` — staff UI always uses light color-scheme for form controls; dark themes do not enlarge native widgets.
- `html { font-size: 16px }` — Tailwind rem classes stay consistent.
- `AdminTable` cell padding uses absolute px (`px-[12px] py-[8px]`), not rem-only Tailwind defaults.

**Key files:** `ThemeContext.tsx`, `index.css`, `AppSidebar.tsx`, `staffPanelLayout.ts`, `csBookingsTableStyles.ts`, `AdminTable`.

---

## Settings nav — Delphi sync standalone

**Before:** Property settings had Overview + Delphi sync tabs (`?tab=delphi-sync`).

**After:**

| Order | Item | Route |
|-------|------|-------|
| 1 | Main tables | `/:prefix/settings/table-columns` |
| 2 | Property | `/:prefix/settings/property` |
| 3 | **Delphi sync** | `/:prefix/settings/delphi-sync` |
| 4+ | User approvals, Profile, Properties, Delphi Mapping, User Access, DB Tables, Notifications | (permission-gated) |

- Old `?tab=delphi-sync` redirects to `/settings/delphi-sync`.
- Property page is overview-only (linked tables + property detail card).

**Key files:** `settingsNav.ts`, `DelphiSyncSettingsPage.tsx`, `PropertySettingsPage.tsx`, `App.tsx`, breadcrumbs in `StaffLayout.tsx` / `AdminLayout.tsx`.

---

## Bookings table — property column visibility

Show **Property** column when user sees multiple properties; hide when context is already single-property.

| Selection | Property column |
|-----------|-----------------|
| All properties (empty selection) | Show |
| 2+ properties selected | Show |
| Exactly 1 property selected | Hide (name in breadcrumb) |
| RBAC single-property user | Hide |

- Column placed immediately after **Booking** via `placePropertyColumnAfterBooking()`.
- Column editor respects same rule for `admin.bookings` view key.

**Key files:** `propertyColumnVisibility.ts`, `AdminPropertyFilterContext.tsx`, `CsBookingsTable.tsx`, `TableViewColumnEditor.tsx`.

---

## T1 — Booking list buckets (same session)

Definite / Prospect / Archive tabs on CS bookings list (`CsBookingsBucketFilter`):

- **Archive:** past departure **or** extraction job status `COMPLETE` / `FAILED`.
- **Prospect / Definite:** stage slug filter.
- Default bucket: **Definite**.

**T1 completed (2026-05-22, Barath sign-off):** definite-only initiate, real booking names on list, list → detail → events bug pass.

**T1 completed (2026-05-22):** all acceptance criteria + Barath sign-off. **T4 unblocked.**

---

## Sprint 1 completed (2026-05-22)

| ID | Item |
|----|------|
| FT-6 | User Access toggles → `notifySuccess('User updated')` on save |
| FT-8 | Inbox: job-status filter tabs, Job column, active-workflow rows only |
| T1 | Arrival date-range filter (default from Nov 1 current year) |
| — | Defer hides booking from main list (`localStorage` + filter) |

---

## Sprint 3 completed (2026-05-22)

| ID | Item | Implementation |
|----|------|----------------|
| FT-12 | Workspace field actions | Accept/Reject/Flag/Approve Remaining wired to event-item API |
| FT-13 | Defer + Assign | Defer → `deferredBookings.ts`; Assign → `BookingAssignUserPopover` |
| FT-14 | WorkflowStepper | `workflowStepIndex()` from `confserv_booking_job.status` |

**Key files:** `BookingWorkspace.tsx`, `lib/bookingJobWorkflow.ts`, `lib/deferredBookings.ts`, `CsBookingsTable.tsx`, filter components.

---

## Table UX polish (2026-05-22, post-merge)

| Item | Implementation |
|------|----------------|
| Action column gap | `CS_ACTION_COL_WIDTH` 60px; `getColumnWidthPx(ACTION_KEY)` uses constant (was 96px); padding `0 2px` |
| Column pin | Locked columns reorder to left after `#` + Action; `position: sticky` + `computeStickyLeftMap` offsets |
| Compact date filter | `CsBookingsDateRangeFilter` — pill button + popover (replaces inline ARRIVAL fields in header) |
| Delphi sync header | Icon + compact age (`0.3h`, `1h`, `2d`); full text on hover |
| Profile | `UserAvatarMenu` in sidebar footer (before Online + theme toggle) |

**Merged to main:** FE PR **#5403**, BE PR **#5404** — see [`../2026-05-22-sprint-1-3-merge/SESSION.md`](../2026-05-22-sprint-1-3-merge/SESSION.md).

---

## Not started (Sprint 2+)

- FT-9–FT-11: E-sign, PDF download, client validation
- FT-16–FT-24: Responsive action bar, settings landing, skeletons, a11y
- P0 blockers from audit: ChangesRequested mock data

---

## Verify locally

1. Hard refresh (`Ctrl+Shift+R`).
2. Cycle **Light → Mixed → Dark** — control heights and table row heights should match.
3. Bookings: toggle property filter — Property column appears/disappears.
4. Settings → Delphi sync loads as its own nav item (not under Property tabs).
5. Bookings footer shows `Showing 1–50 of N bookings`.
6. Break API / retry on bookings error state.
7. Pin a column → it moves left and stays fixed when scrolling horizontally.
8. Action column: no wide gap between icons and Booking name.
