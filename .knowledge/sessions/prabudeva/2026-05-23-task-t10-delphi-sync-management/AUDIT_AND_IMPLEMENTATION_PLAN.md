# T10 — Delphi sync control plane: audit & end-to-end implementation plan

| Field | Value |
|-------|-------|
| **Task** | T10 — Delphi sync control plane |
| **Date** | 2026-05-25 |
| **Status** | Ready to implement (Phase 1) |
| **Branches** | `feature/2026-05-23-task-t10-delphi-sync-management` (FE + BE, from `dev`) |
| **Prod URL** | https://highgate-conference-services.blueoceansp.ai/super-user/settings/delphi-sync |
| **Blocks** | [T1](../2026-05-19-task-01-admin-booking-list/README.md) — booking list needs trustworthy pulls |
| **Parent** | [P1 Larissa delivery](../2026-05-21-parent-p1-larissa-delivery/README.md) |

---

## 1. Problem statement

CS operators cannot run or configure Delphi -> Azure SQL mirror pulls from one place. The **Settings -> Delphi sync** page (`/:prefix/settings/delphi-sync`) is a **read-only catalogue** — it documents APIs, Salesforce objects, and local tables but has **no Pull now**, **no parameters**, and **no last-run visibility**.

Pulls are triggered from **five scattered locations**, each with **different defaults**:

| Location | Endpoint | Default params | Issue for T1 |
|----------|----------|----------------|--------------|
| `/cs/bookings` header pill | `sync-today` | Today only, prospect + definite | Misses most future definites |
| `PullButton` (detail pages) | `sync-today` | Last 90 days, prospect + definite | Wrong window for pilot hotel |
| `/manage/bookings` toolbar | `sync-today` | User-configurable | Hidden under manage settings |
| `/manage/properties` toolbar | `sync-workbook` | Full portfolio + **all** catalog pulls | Heavy; no visibility here |
| Property detail / EventFieldSections | `pull-templates` | Single property | Requires navigating away |

**Last sync** is tracked only in **browser localStorage** (`confserv_last_delphi_sync`) on the bookings header pill — not server-side, not per-operation, not visible on the Delphi sync page.

**Impact:** T1 follow-up requires the CS bookings list to show **all future definites** for a single hotel. Barath flagged (Fri 2026-05-22) that the list was showing "definite today" because the header pill pulls `created_start = created_end = today`. Without T10, operators cannot configure the correct pull before fixing T1 list filters.

---

## 2. Current state audit

### 2.1 Frontend (as of `dev`, branch `feature/2026-05-23-task-t10-delphi-sync-management`)

| Asset | Path | State |
|-------|------|-------|
| Settings page | `src/pages/admin/DelphiSyncSettingsPage.tsx` | Thin wrapper: `SettingsSidebar` + `DelphiSyncPanel` |
| Panel UI | `src/features/settings/DelphiSyncPanel.tsx` | **Read-only** — tab filter + `SyncOperationCard` docs; zero API calls |
| Catalogue data | `src/features/settings/delphiSyncCatalog.ts` | Rich metadata (endpoints, steps, env vars); not wired to actions |
| Settings nav | `src/features/settings/settingsNav.ts` | Delphi sync under `cs.*` permissions |
| Route | `src/App.tsx` -> `settings/delphi-sync` | Live on prod |
| RTK mutations | `src/services/bookingEventsApi.ts` | **All three POST endpoints already exported** |

**Existing mutations (reuse as-is):**

```typescript
useSyncPropertyWorkbookFromDelphiMutation()       // POST .../properties/sync-workbook
usePullTemplatesForPropertyMutation()             // POST .../properties/{id}/pull-templates
useSyncMirrorBookingsTodayFromDelphiMutation()    // POST .../bookings/sync-today
```

**Mutation signature details (verified from bookingEventsApi.ts):**

| Hook | Arg type | Return type | Cache invalidation |
|------|----------|-------------|-------------------|
| `useSyncPropertyWorkbookFromDelphiMutation` | `void` | `{ records_fetched, properties_upserted, properties_catalog_pulled, catalog_warnings[] }` | `MirrorProperties`, `ConfservProperties.LIST` |
| `usePullTemplatesForPropertyMutation` | `number` (property PK) | `DocumentTemplatePullResult` (templates, items, sections, rev-class counts + warnings) | `DocumentTemplates.pid`, `PropertyItems.pid`, `DocumentSections.pid`, `SectionRevClasses.pid`, `ConfservProperties.pid`, `ConfservProperties.LIST` |
| `useSyncMirrorBookingsTodayFromDelphiMutation` | `{ status_filters: string[], created_start?: string, created_end?: string, booking_name_search?: string }` | `{ records_fetched, bookings_upserted, events_upserted, event_items_upserted?, beo_documents_upserted?, debug_soql? }` | `BookingEvents`, `MirrorBookings`, `MirrorProperties`, `MirrorEventItems`, `BEODocuments`, `BookingJobs`, `BookingJobs.QUEUE`, `Notification` |

**Property list for dropdown:**

```typescript
useListConfservPropertiesFullQuery()  // GET .../properties/full -> ConfservPropertyRow[]
```

Returns `ConfservPropertyRow` with `id`, `salesforce_id`, `property_name`, `is_active`, plus address/contact fields.

**Reference implementations to copy patterns from:**

| File | Pattern |
|------|---------|
| `src/features/internal/properties/PropertiesManager.tsx` | Workbook pull + `window.alert()` with counts/warnings |
| `src/features/internal/properties/PropertyDetailView.tsx` | Per-property catalog pull + refetch |
| `src/features/bookings/BookingsTableView.tsx` | Bookings pull with status filters + date range + `pushNotification()` |
| `src/features/internal/bookings/PullButton.tsx` | Compact pull + `pushNotification` |
| `src/components/shell/AppHeader.tsx` | Sync pill (localStorage last-run — **do not copy defaults**) |

**Notification helpers available (from `@/lib/notify.ts`):**

| Function | Effect |
|----------|--------|
| `notifySuccess(msg)` | Toast (ephemeral, green) |
| `notifyError(msg)` | Toast (ephemeral, red) |
| `notifyInfo(msg)` | Toast (ephemeral, blue) |
| `pushNotification(dispatch, payload)` | Creates **persistent** server-side notification row (bell badge) via `POST /notifications` |
| `apiErrorMessage(e, fallback)` | Extracts error detail from RTK error |

**UI components available:** `AdminTable`, `IconButton` (from `@/components/internal/ui`), settings card styling (`--admin-surface`, 10px radius).

### 2.2 Backend (as of `dev`)

| Endpoint | Handler | Response schema | Notes |
|----------|---------|-----------------|-------|
| `POST /api/booking-events/properties/sync-workbook` | `sync_confserv_properties_workbook` | `PropertyWorkbookSyncOut` | Upserts all Location rows; **by default also runs catalog pull for every property with SF id** |
| `POST /api/booking-events/properties/{id}/pull-templates` | `pull_document_templates_from_delphi` | `DocumentTemplatePullOut` | 4 sub-pulls: location refresh, templates, items, sections |
| `POST /api/booking-events/bookings/sync-today` | `sync_bookings_today_from_delphi` | `BookingTodaySyncOut` | 3 SOQL passes; creates `confserv_booking_job` rows |
| `POST /api/booking-events/sync` | legacy | — | **Not used in UI**; superseded |

**`PropertyWorkbookSyncOut` fields:** `records_fetched`, `properties_upserted`, `properties_catalog_pulled`, `catalog_warnings[]`

**`DocumentTemplatePullOut` fields:** `templates_queried`, `files_uploaded`, `rows_upserted`, `items_queried`, `item_rows_upserted`, `sections_queried`, `section_rows_upserted`, `rev_class_queried`, `rev_class_rows_upserted`, `warnings[]`, `debug_soql`

**`BookingTodaySyncIn` body:**

```json
{
  "status_filters": ["definite"],
  "created_start": "YYYY-MM-DD",
  "created_end": "YYYY-MM-DD",
  "booking_name_search": ""
}
```

**Validation rules (BE):**

- `status_filters` required (slugs: `prospect`, `definite`, `lost`, `turn_down`)
- Date mode: **both** `created_start` and `created_end` required; max span **366 days**
- Name mode: `booking_name_search` XOR date range (max 200 rows)
- Filter is on parent booking **`CreatedDate`** (when logged in Delphi), **not** `arrival_date` / `departure_date`
- **Empty string gotcha:** Schema defaults `created_start` / `created_end` to `""`. Empty strings pass Ninja validation but fail `_parse_date_range()` with 400. FE must send populated ISO strings for date mode or omit them (`undefined`) for name mode.

**Error handling differences across BE handlers:**

| Endpoint | Auto-creates bell notification on error? | FE must handle? |
|----------|------------------------------------------|-----------------|
| `sync-today` | YES (`delphi_pull_failed`) | Yes, toast + result display |
| `sync-workbook` | No | Yes, toast from `apiErrorMessage()` |
| `pull-templates` | No | Yes, toast from `apiErrorMessage()` |

**No BE changes required for Phase 1** — all endpoints exist and return counts suitable for inline "last result" display.

### 2.3 Database

| Table | Role in sync | `synced_at` / audit |
|-------|--------------|---------------------|
| `confserv_property` | Property workbook + catalog step 1 | `updated_at` on row |
| `booking_mirror_document_template` | Catalog templates | `synced_at` |
| `booking_mirror_property_item` | Catalog items | `synced_at` |
| `booking_mirror_document_section` | Catalog sections | `synced_at` |
| `booking_mirror_section_rev_class` | Catalog rev classes | `synced_at` |
| `booking_mirror_booking` | Bookings pull pass 1 | `updated_at` |
| `booking_mirror_booking_event` | Events | insert after delete |
| `booking_mirror_event_item` | Line items | pass 2 |
| `booking_mirror_beo_document` | BEO docs | pass 3 |
| `confserv_booking_job` | Auto-created per booking | job status fields |

**No `confserv_delphi_sync_run` table exists today.** Design docs (`ConfServDelphiSync` in handoff materials) describe a future job-tracking model — **not implemented**. Phase 1 uses **in-session API response** as last result; Phase 2 adds SQL persistence.

**DDL location:** `projects/.knowledge_confserv/database/confserv_create_tables.sql` — no sync-run table to migrate yet.

### 2.4 Documentation vs code gaps (audit findings)

| # | Finding | Severity | Action |
|---|---------|----------|--------|
| G1 | Delphi sync page is docs-only (screenshot matches prod) | **P0** | Phase 1 — core T10 deliverable |
| G2 | Header pill uses `created_start = created_end = today` | **P0** | T10 preset fixes operator workflow; optionally align pill later (out of T10 scope) |
| G3 | `sync-today` filters **CreatedDate**, not departure — "future definites" != date-forward on CreatedDate | **P1** | Preset uses **366-day backward window** + `definite`; document limitation; T1 list filters by departure |
| G4 | API max date range = **366 days** — cannot pull all historical definites in one call | **P1** | UI: preset + note "run again with earlier window if needed"; Phase 3 optional multi-chunk |
| G5 | `sync-workbook` runs **full catalog for every property** (can take long) | **P1** | Warn in UI; show `properties_catalog_pulled` + warnings |
| G6 | Catalogue doc says workbook = properties only; code runs catalog too | **P2** | Update `delphi-sync-catalogue.md` after ship |
| G7 | Last run only in localStorage (header pill) | **P2** | Phase 2 SQL table |
| G8 | Sub-pull rows (templates, items, sections) have no standalone API | **Info** | v1: one "Pull now" row for combined `pull-templates` |
| **G9** | `ymdLocal()` / `addDays()` are **copy-pasted** as local functions in 3 files (`AppHeader`, `PullButton`, `BookingsTableView`) — not in any shared lib | **P1** | Extract to `@/lib/dateFormat.ts` in Phase 1 step 1.0; new tab components import from shared lib |
| **G10** | FE mutation `syncPropertyWorkbookFromDelphi` takes **`void`** argument — BE reads `DELPHI_PROPERTY_WORKBOOK_LIMIT` from server env only; no way to pass limit from UI | **Info** | Acceptable for Phase 1; document; Phase 2 may add optional body param |
| **G11** | `PropertiesManager.tsx` uses **`window.alert()`** for workbook sync results; other callers use `pushNotification()` or `notifySuccess()` — inconsistent UX | **P2** | New tabs use `notifySuccess` / `notifyError` (toast) from `@/lib/notify.ts` for ephemeral feedback |
| **G12** | `pushNotification()` calls `POST /notifications` creating **persistent server-side rows** in the bell. Sync success "5 bookings, 12 events" as a notification is noise (`BookingsTableView` does this). | **P1** | New tabs: toast for success, bell only for errors (consistent with `delphi_pull_failed` pattern in BE) |
| **G13** | Property dropdown for Catalog tab: `useListConfservPropertiesFullQuery()` returns **all** properties including inactive/null `salesforce_id`. | **P0** | Filter `is_active && salesforce_id` in FE before rendering dropdown |
| **G14** | `sync-today` BE auto-creates `delphi_pull_failed` notification on exception. `sync-workbook` and `pull-templates` do **not** — FE must handle error display. | **P1** | FE error handler shows toast via `apiErrorMessage()` helper |
| **G15** | `BookingTodaySyncIn` schema: `created_start / created_end` default to `""` — empty strings cause 400 from `_parse_date_range`. RTK type marks them `optional` (`string | undefined`) — `undefined` not serialized in JSON body. | **P0** | Presets must: date-mode -> populated ISO strings; name-mode -> omit date fields entirely (pass `undefined`, not `""`) |

---

## 3. Solution overview

Transform **Settings -> Delphi sync** into an **operational control plane**:

1. **Property tab** — workbook sync (portfolio) with Pull now + inline result
2. **Catalog tab** — property selector + combined catalog pull + inline result
3. **Bookings tab** — parameter form + presets + Pull now + inline result
4. **Reference tab** — unchanged (recommended order, env vars)

Phase 1 scope: **FE-only**, reuse existing mutations, **no SQL in Phase 1**.

### 3.1 Modular component rule (ConfServ standard)

**Each UI piece is its own file** under `src/features/delphiSync/` so it can be composed in any layout (settings page, manage toolbar, property detail drawer, compact header chip, etc.). Tabs and the settings page are **thin shells** that only arrange existing components — no business logic duplicated in `DelphiSyncPanel`.

| Layer | Responsibility | Reusable anywhere? |
|-------|----------------|-------------------|
| `catalog.ts` | Static operation metadata | Yes (docs, tooltips, API reference) |
| `presets.ts` / `resultFormatters.ts` / `sessionStorage.ts` | Pure logic, no React | Yes (hooks, BE scripts, tests) |
| `hooks/*` | Data + last-run state | Yes |
| `components/*` | One concern per file (button, select, params form, table row, last result) | Yes — props control layout |
| `panels/*` | Compose components for one tab | Yes — embed panel without full settings chrome |
| `DelphiSyncPanel.tsx` | Tab shell only | Settings route; optional elsewhere |
| `settings/DelphiSyncPanel.tsx` | Re-export | Backward-compatible import path |

**Do not** put pull logic, presets, or result formatting inside tab files — only in shared modules.

### 3.2 Database update flow (Phase 2+ only)

Phase 1 needs **no** schema change. When `confserv_delphi_sync_run` is added:

1. **Author DDL in knowledge** — `projects/.knowledge_confserv/database/migrations/YYYY-MM-DD_delphi_sync_run.sql` (idempotent; document in `migrations/README.md`).
2. **Refresh base DDL** (greenfield) — update `confserv_create_tables.sql` if the table becomes part of the canonical schema.
3. **Apply to dev** — `python scripts/run_sql_file.py <migration.sql> --target dev` from `backend.highgate_conference_services`.
4. **Apply to prod** — same script with `--target prod` (both environments; no dev-only drift).
5. **BE** — insert/select against new table; optional `manage.py` helper if needed.
6. **FE** — `GET` last-run endpoint + `useDelphiSyncLastRun` loads from API instead of sessionStorage.

See [`database/README.md`](../../../database/README.md) and [`database/migrations/README.md`](../../../database/migrations/README.md).

```mermaid
flowchart LR
  subgraph UI["DelphiSyncPanel"]
    P[Property tab]
    C[Catalog tab]
    B[Bookings tab]
    R[Reference tab]
  end
  subgraph API["Existing BE POST"]
    W["sync-workbook"]
    T["pull-templates"]
    S["sync-today"]
  end
  P -->|Pull now| W
  C -->|Pull now + propertyId| T
  B -->|Pull now + body| S
  R -.->|read-only| R
```

---

## 4. Target UX (Phase 1)

### 4.1 Layout pattern

Replace `SyncOperationCard` doc cards on Property / Catalog / Bookings tabs with an **operations table** (can use simple HTML table or `AdminTable`):

| Column | Content |
|--------|---------|
| Operation | Title from catalogue (active rows only) |
| Scope | portfolio / property / booking badge |
| Parameters | Read-only summary or inline controls (Bookings tab) |
| Actions | **Pull now** button |
| Last result | Timestamp + counts from most recent run **in this session** |

Keep expandable **details row** or collapsible section for steps / SF objects / tables (reuse catalogue metadata).

Remove **"All pulls"** tab or keep it as doc-only — recommend **default to Property tab** and drop "All pulls" to reduce duplication (optional polish).

### 4.2 Property tab

| Row | Action | On success show |
|-----|--------|-----------------|
| Property workbook sync (bulk) | `syncWorkbook()` | `records_fetched`, `properties_upserted`, `properties_catalog_pulled`, first 3 `catalog_warnings` |

**UX note:** Show warning that workbook sync also triggers catalog pull for all properties (matches `PropertiesManager` behavior).

Sub-step row "Single property refresh" — **no Pull now** (runs inside catalog pull); show as info-only or hide in operational table.

### 4.3 Catalog tab

| Control | Behavior |
|---------|----------|
| Property `<select>` | Active properties (`is_active === true` AND `salesforce_id != null`); default first or sidebar-selected property (via `useAdminPropertyFilter`) |
| Pull now | `pullTemplatesForProperty(selectedId)` |

**On success show:** templates, items, sections, rev-class counts; warnings if any.

**Disable Pull now** if selected property lacks `salesforce_id` — tooltip: "Run property workbook sync first."

**Filtering logic (G13):**

```typescript
const eligibleProperties = properties.filter(p => p.is_active && p.salesforce_id);
```

### 4.4 Bookings tab

| Control | Behavior |
|---------|----------|
| Preset pills | **Future definites (T1)**, **Prospect + definite (header parity)**, **Custom** |
| Status checkboxes | prospect / definite / lost / turn_down (when Custom) |
| Date range | `created_start`, `created_end` (when Custom) |
| Optional | `booking_name_search` (disables dates) |
| Pull now | `syncToday(body)` |

**Preset: Future definites (T1)** — recommended params:

```typescript
{
  status_filters: ['definite'],
  created_start: ymdLocal(addDays(today, -365)),  // max 366-day window
  created_end: ymdLocal(today),
}
```

> **Why not "today -> +1 year"?** `sync-today` filters booking **CreatedDate**. A forward CreatedDate window only returns bookings *newly created* from today onward — it misses older bookings with future departure dates. T1 list filters by **departure** after data is in SQL; the pull must ingest definite bookings created over a wide backward window.

**Preset: Prospect + definite (header parity)** — documents current pill behavior but with full day range:

```typescript
{
  status_filters: ['prospect', 'definite'],
  created_start: ymdLocal(today),
  created_end: ymdLocal(today),
}
```

**Notification strategy (G11/G12):** Use `notifySuccess()` / `notifyError()` toasts for ephemeral feedback. Do NOT use `pushNotification()` for success results (avoids bell noise). BE already creates `delphi_pull_failed` bell notification on `sync-today` errors.

**Body construction safety (G15):**

```typescript
// Date mode: include both dates as populated ISO strings
{ status_filters: ['definite'], created_start: '2025-05-26', created_end: '2026-05-25' }

// Name mode: omit date fields entirely (undefined not serialized)
{ status_filters: ['definite'], booking_name_search: 'ACME Corp' }

// NEVER: { created_start: '', created_end: '' }  // causes 400
```

### 4.5 Reference tab

No code changes — keep `DELPHI_SYNC_RECOMMENDED_ORDER` + `DELPHI_SYNC_ENV_VARS`.

### 4.6 Recommended order banner

Show on all operational tabs (small callout):

1. Property workbook sync
2. Catalog pull (per hotel)
3. Bookings pull (with preset)

---

## 5. Step-by-step implementation plan

### Phase 1 — Operational table + Pull now (this task)

| Step | Task | Repo | Est. |
|------|------|------|------|
| **1.0** | Extract `ymdLocal()` + `addDays()` into `@/lib/dateFormat.ts` | FE | XS |
| 1.1 | Create `src/features/delphiSync/` module: `catalog.ts`, `presets.ts`, `resultFormatters.ts`, `sessionStorage.ts` | FE | S |
| 1.2 | Hooks: `useEligibleDelphiProperties`, `useDelphiSyncLastRun` | FE | S |
| 1.3 | Components (one file each): `DelphiSyncPullButton`, `DelphiSyncPropertySelect`, `DelphiSyncBookingsParamsForm`, `DelphiSyncLastResult`, `DelphiSyncRecommendedOrderBanner`, `DelphiSyncOperationDetails`, `DelphiSyncOperationsTable` | FE | M |
| 1.4 | Panels: `DelphiSyncPropertyPanel`, `DelphiSyncCatalogPanel`, `DelphiSyncBookingsPanel` (compose components only) | FE | S |
| 1.5 | `features/delphiSync/DelphiSyncPanel.tsx` — tab shell; default Property tab | FE | S |
| 1.6 | `settings/DelphiSyncPanel.tsx` + `settings/delphiSyncCatalog.ts` — re-exports only | FE | XS |
| 1.7 | `sessionStorage` last-run per `operationId` (until Phase 2 SQL) | FE | S |
| 1.8 | Manual test on dev Azure SQL | FE | M |

**BE / DB:** None for Phase 1.

**Files touched (expected):**

```
src/lib/dateFormat.ts
src/features/delphiSync/
  index.ts
  catalog.ts
  presets.ts
  resultFormatters.ts
  sessionStorage.ts
  DelphiSyncPanel.tsx
  hooks/useEligibleDelphiProperties.ts
  hooks/useDelphiSyncLastRun.ts
  components/DelphiSyncPullButton.tsx
  components/DelphiSyncPropertySelect.tsx
  components/DelphiSyncBookingsParamsForm.tsx
  components/DelphiSyncLastResult.tsx
  components/DelphiSyncRecommendedOrderBanner.tsx
  components/DelphiSyncOperationDetails.tsx
  components/DelphiSyncOperationsTable.tsx
  panels/DelphiSyncPropertyPanel.tsx
  panels/DelphiSyncCatalogPanel.tsx
  panels/DelphiSyncBookingsPanel.tsx
src/features/settings/
  DelphiSyncPanel.tsx          (re-export)
  delphiSyncCatalog.ts           (re-export)
```

**Key implementation rules:**

- Import `ymdLocal`, `addDays` from `@/lib/dateFormat` — never copy locally
- Use `notifySuccess` / `notifyError` from `@/lib/notify` for toasts — never `window.alert()` or `pushNotification()` for success
- Use `apiErrorMessage()` from `@/lib/notify` to extract error detail
- Filter properties with `p.is_active && p.salesforce_id` before dropdown render
- Build `sync-today` body carefully: date-mode uses populated ISO strings; name-mode omits date fields (pass `undefined`)
- Respect `formatUSDate` from `@/lib/dateFormat` for any timestamps shown in UI

### Phase 2 — Persist last run (follow-up)

| Step | Task | Repo |
|------|------|------|
| 2.1 | DDL in `.knowledge_confserv/database/migrations/` + row in `migrations/README.md`; update `confserv_create_tables.sql` if canonical | **Knowledge / DB** |
| 2.2 | Apply migration on **dev**, then **prod** (`run_sql_file.py --target dev` / `--target prod`) | Ops |
| 2.3 | BE: insert row in each POST handler (or shared decorator) | BE |
| 2.4 | BE: `GET /api/booking-events/delphi-sync/runs?operation=&property_id=` | BE |
| 2.5 | FE: `useDelphiSyncLastRun` reads API; components unchanged (props same) | FE |

### Phase 3 — Enable / schedule (later)

- Per-operation `enabled` flag
- Cron via existing job infrastructure
- Optional sub-rows for catalog sub-pulls if BE exposes split endpoints

---

## 6. Testing plan

### 6.1 Dev / staging (Azure SQL required)

1. Open `/:prefix/settings/delphi-sync` -> **Property** tab -> **Pull now** workbook
   - Expect: counts > 0; warnings surfaced if any property catalog fails
2. **Catalog** tab -> select **Hotel Bardo** (or pilot property) -> **Pull now**
   - Expect: template + item + section counts
3. **Bookings** tab -> preset **Future definites** -> **Pull now**
   - Expect: `bookings_upserted`, `events_upserted` > 0 for pilot hotel data
4. Open `/cs/bookings` -> Definite tab -> verify rows match pulled data
5. Re-run bookings pull with different preset -> last result updates in table
6. Property without `salesforce_id` -> catalog Pull now disabled
7. **NEW:** Bookings tab custom mode -> enter name search -> verify dates are omitted from body (check network tab)
8. **NEW:** Verify toast appears on success (not bell notification)
9. **NEW:** Trigger error (e.g., disconnect VPN) -> verify toast error with meaningful message

### 6.2 Regression

- `/manage/properties` sync button still works
- Header sync pill still works (unchanged in Phase 1)
- Settings permission: user without `cs.settings` cannot reach page
- `PullButton` and `BookingsTableView` existing sync calls unaffected

### 6.3 Prod smoke (after merge)

- Deploy FE (BE unchanged Phase 1)
- Run recommended order for pilot property
- Confirm T1 can proceed with list filter work

---

## 7. Dependencies & sequencing

```
T10 Phase 1 (this task)
  |-- T1 follow-up (future definites on list, single property default)
  |     |-- T4 Larissa onboarding email
  |-- T5 three-panel workspace (needs trustworthy booking + catalog data)
```

**Suggested order:** T10 Phase 1 -> prod smoke on Delphi sync page -> T1 list follow-up -> optionally align header pill preset (small FE change) -> T5.

---

## 8. Risks & mitigations

| Risk | Mitigation |
|------|------------|
| Workbook sync runs catalog for **all** hotels — slow / SF rate limits | Show duration + warnings; document; consider BE `include_catalog=false` flag in Phase 2 |
| 366-day CreatedDate cap misses old bookings | Document; offer booking name search; Phase 2 multi-chunk pull |
| Operators confuse CreatedDate filter with departure filter | Inline help text on Bookings tab |
| Large PR touches one 260-line file | Split into new tab components |
| `pushNotification` noise from success results | Use toast only; bell reserved for errors (G12) |
| Empty-string date body causes 400 | Safe body construction enforced by preset logic (G15) |

---

## 9. Git branches (ready)

| Repo | Branch | Base |
|------|--------|------|
| `frontend.highgate_conference_services` | `feature/2026-05-23-task-t10-delphi-sync-management` | `dev` @ `1e06e27` |
| `backend.highgate_conference_services` | `feature/2026-05-23-task-t10-delphi-sync-management` | `dev` @ `cd33484` |

Phase 1 is **FE-only**; BE branch reserved for Phase 2.

---

## 10. References

| Doc / code | Path |
|------------|------|
| Task README | [README.md](./README.md) |
| Original plan | [PLAN.md](./PLAN.md) |
| Delphi catalogue | [docs/delphi-sync-catalogue.md](../../../docs/delphi-sync-catalogue.md) |
| T1 blocked by T10 | [2026-05-19-task-01-admin-booking-list](../2026-05-19-task-01-admin-booking-list/README.md) |
| Prior read-only tab session | [2026-05-20_cs-property-settings-delphi-sync](../2026-05-20_cs-property-settings-delphi-sync/SESSION.md) |
| FE panel | `frontend.../src/features/settings/DelphiSyncPanel.tsx` |
| BE routes | `backend.../conference_services/booking_mirror/api/routes.py` |
| Notify helpers | `frontend.../src/lib/notify.ts` |
| Date helpers | `frontend.../src/lib/dateFormat.ts` |
| Property filter context | `frontend.../src/contexts/AdminPropertyFilterContext.tsx` |

---

*Audit completed 2026-05-25 (updated with G9-G15 deep audit findings) — ready for Phase 1 implementation on feature branches.*
