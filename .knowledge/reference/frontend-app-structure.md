# ConfServ — Frontend App Structure & Routes

**Repo:** `frontend.highgate_conference_services`
**Tech:** React 19 · Vite 6 · MUI 7 · Tailwind · Redux / RTK Query
**Last updated:** 2026-06-02

---

## Folder Structure

```
src/
├── App.tsx                          # React Router setup — all routes defined here
├── main.tsx                         # App entry point
│
├── features/                        # Feature modules (business logic + components)
│   ├── auth/                        # Auth state, MSAL handling, PrivateRoute
│   ├── bookings/                    # CS bookings list — CsBookingsTable, filters
│   │   ├── CsBookingsTable.tsx      # Main bookings table (sortable, filterable)
│   │   ├── CsBookingsFiltersBar.tsx # Two-row filter bar (buckets, date, initiation, assignee)
│   │   ├── CsBookingsDateRangeFilter.tsx
│   │   ├── CsBookingsBucketFilter.tsx   # Definite / Prospect / Archive tabs
│   │   └── ...
│   ├── delphiSync/                  # Delphi sync management UI
│   ├── externalUsers/               # Client contact management
│   ├── inbox/                       # Email inbox / thread view
│   ├── internal/                    # Internal admin pages (DDL browser, RLM mapping)
│   ├── settings/                    # Settings pages
│   └── tableViews/                  # Table view column editor
│
├── pages/                           # Page components (mapped 1:1 to routes)
│   ├── ConfServHubPage.tsx          # /confserv — central hub
│   ├── admin/                       # Staff portal pages
│   │   ├── AdminBookingsPage.tsx    # /:prefix/bookings
│   │   ├── AdminBookingDetailPage.tsx
│   │   ├── AdminBookingEventsPage.tsx
│   │   ├── AdminBookingEventDetailPage.tsx
│   │   ├── DashboardPage.tsx        # /:prefix/inbox (email inbox)
│   │   ├── ClientsPage.tsx
│   │   └── UserApprovalsPage.tsx
│   ├── client/                      # Client portal pages (no auth)
│   │   └── ClientLanding.tsx        # /client/:sessionToken
│   └── settings/                   # Settings pages
│       ├── SettingsUsersPage.tsx
│       ├── SettingsPropertiesPage.tsx
│       ├── SettingsPropertyDetailPage.tsx
│       ├── SettingsDelphiMappingPage.tsx
│       ├── TableColumnsSettingsPage.tsx
│       ├── DelphiSyncSettingsPage.tsx
│       ├── SettingsNotificationsPage.tsx
│       └── SettingsOutboundEmailsPage.tsx
│
├── components/                      # Shared UI components
│   └── shell/
│       ├── AppHeader.tsx            # Top navigation bar
│       ├── AppShell.tsx             # Main layout wrapper
│       └── AppSidebar.tsx           # Left sidebar nav
│
├── lib/                             # Utilities and constants
│   ├── constants.ts                 # Env var resolution (VITE_* vars)
│   ├── bookingJobWorkflow.ts        # Booking job status helpers
│   └── ...
│
└── store/                           # Redux store + RTK Query API slices
```

---

## Routes Reference

All routes are defined in `src/App.tsx`. The app uses React Router v6.

### Public routes (no auth)

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | `LoginPage` | MSAL SSO login entry point |
| `/post-auth` | `PostAuthPage` | MSAL callback handler — completes SSO flow |
| `/login-failed` | `LoginFailedPage` | SSO error page |
| `/client/:sessionToken` | `ClientLayout` | Client portal (no login — token in URL) |
| `/client/:sessionToken/` | `ClientLanding` | Client portal landing — event form |

### Staff portal routes (require JWT auth)

All staff routes live under `/:prefix` where `prefix` is the role's URL prefix (e.g. `cs` for Hotel Bardo CS staff).

| Route | Component | Who |
|-------|-----------|-----|
| `/confserv` | `ConfServHubPage` | All staff |
| `/:prefix/` | Redirects to `/:prefix/bookings` | — |
| `/:prefix/bookings` | `AdminBookingsPage` | CS Staff, Hotel Admin |
| `/:prefix/bookings/:bookingId` | `AdminBookingDetailPage` | CS Staff, Hotel Admin |
| `/:prefix/bookings/:bookingId/events/:eventId` | `InternalEventDetailPage` | CS Staff, Hotel Admin |
| `/:prefix/bookings/events/:bookingId` | `AdminBookingEventsPage` | CS Staff, Hotel Admin |
| `/:prefix/bookings/events/:bookingId/events/:eventId` | `AdminBookingEventDetailPage` | CS Staff, Hotel Admin |
| `/:prefix/inbox` | `DashboardPage` | All staff |
| `/:prefix/clients` | `ClientsPage` | All staff |
| `/:prefix/clients/:externalUserId` | `ClientsPage` | All staff |
| `/:prefix/user-approvals` | `UserApprovalsPage` | Hotel Admin, System Admin |
| `/:prefix/calendar` | `CalendarPlannedPage` | All staff (planned) |
| `/:prefix/reports` | `ReportsPlannedPage` | All staff (planned) |

### Settings routes (under `/:prefix/settings/`)

| Route | Component | Who |
|-------|-----------|-----|
| `/:prefix/users` or `/:prefix/settings/users` | `SettingsUsersPage` | Hotel Admin |
| `/:prefix/properties` or `/:prefix/settings/properties` | `SettingsPropertiesPage` | Hotel Admin |
| `/:prefix/properties/:propertyId` | `SettingsPropertyDetailPage` | Hotel Admin |
| `/:prefix/rlm_delphi_field_mapping` or `/:prefix/settings/delphi-mapping` | `SettingsDelphiMappingPage` | Hotel Admin, System Admin |
| `/:prefix/tables` or `/:prefix/settings/tables` | `SettingsDbTablesPage` | System Admin |
| `/:prefix/settings/table-columns` | `TableColumnsSettingsPage` | All staff |
| `/:prefix/settings/delphi-sync` | `DelphiSyncSettingsPage` | Hotel Admin |
| `/:prefix/settings/notifications` | `SettingsNotificationsPage` | All staff |
| `/:prefix/settings/outbound-emails` | `SettingsOutboundEmailsPage` | Hotel Admin |
| `/:prefix/settings/profile` | `ProfileSettingsPage` | All staff |
| `/:prefix/property/*` | `PropertySettingsPage` | Hotel Admin |

---

## State Management

### Redux store
- Global state (auth, user info, property selection) managed in Redux slices
- Each feature slice lives in `src/features/<feature>/`

### RTK Query
- All API calls go through RTK Query hooks (e.g. `useListMirrorBookingsFullQuery`, `useListBookingJobsQueueQuery`)
- API slice defined in `src/store/api.ts` (or per-feature)
- Base URL from `VITE_API_BASE_URL` env var

### Key RTK Query hooks

| Hook | Endpoint | Used in |
|------|----------|---------|
| `useListMirrorBookingsFullQuery` | `GET /api/booking-events/bookings/full` | `CsBookingsTable` |
| `useListBookingJobsQueueQuery` | `GET /api/booking-events/jobs/queue` | Booking list, initiation column |
| `useGetLoggedInUserQuery` | `GET /api/user/get-logged-in-user` | Auth, layout |
| `useListBookingEventsQuery` | `GET /api/booking-events/bookings/{id}/events` | Booking detail |
| `useListEventItemsQuery` | `GET /api/booking-events/events/{id}/items` | Event workspace |

---

## Table View System

The bookings table (and other tables) use a configurable column system:

1. **Registry** (`registry.ts` or per-feature) — defines all available columns: key, label, default width, default hidden state, default sort order
2. **`useTableView(viewKey)`** hook — loads column config from the API (`GET /api/table-views/`) and merges with registry defaults
3. **User preferences** — stored in `confserv_user_table_preference` via `PATCH /api/table-views/`
4. **Column editor drawer** (`BookingTableColumnsDrawer.tsx`) — UI for show/hide and reorder
5. **`admin.bookings`** is the view key for the main bookings table

**Column source of truth:** The API `hidden` field overrides localStorage. When a user saves their preferences, localStorage column order is cleared and the API becomes the source.

---

## Mock Mode

`VITE_USE_MOCKS=true` enables mock data for legacy internal/lab pages only. The main conference admin and portal always use the live API.

To run the frontend without a backend for demos:
1. Set `VITE_USE_MOCKS=false` (default)
2. Run `python manage.py seed_conference_sample_data` on the backend to populate demo data
3. The frontend then hits the live API with seeded data

---

## Key Patterns

### Role-based prefix routing
Every staff user gets a `url_prefix` from their portal role (e.g. `cs`, `admin`). The `/:prefix` route parameter means Hotel Bardo CS Staff land on `/cs/bookings` while an admin might land on `/admin/bookings`. Both serve the same pages — the prefix is how property/role scoping is communicated.

### PrivateRoute
`<PrivateRoute />` wraps all staff routes. It checks JWT auth and redirects to `/` (login) if not authenticated.

### ClientLayout
The client portal (`/client/:sessionToken`) has its own layout. It does not use the staff sidebar or header. All API calls use the session token from the URL — no JWT needed.

### Error and loading states
Use RTK Query's `isLoading`, `isError`, `isFetching` states. MUI Skeleton components for loading, MUI Alert for errors.
