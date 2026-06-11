# Changelog

## [Frontend repo cleanup] - 2026-05-19

### Removed

- Orphan client pages: `Step2`, `Step3`, `ClientPortalPage`, `UploadProcessing`.
- Admin prototypes: `WorkspacePage`, `InitiatePage`, `EmptyStatesPage` (routes redirect to `/admin`).
- Unused jobs queue stack: `ConfServJobsQueue`, `BookingJobsManager`, `JobCard`, `JobStatusTabs`, `JobSummaryBar` (inbox uses `ConfServInbox`).
- `src/data/mockData.ts` and `public/mock-files/*`.

### Changed

- `Step1.tsx` renamed to `EventsPage.tsx`; route `/client/:token/events` unchanged.
- Shared `ItemLastChangeTooltip` for admin + portal hover history.
- Removed unused `useGetItemChangelogQuery` export.

---

## [ConfServ hub + admin mock] - 2026-05-17

### Added

- **`/confserv` hub** after authentication: tiles for Client (soon), Admin, Internal tools.
- **Admin mock UI** from **conserv-portal** (paths under **`/admin`**, **`/admin/workspace`**, **`/admin/initiate`**, **`/admin/empty`**): inbox tabs, workspace, initiate modal, empty/loading states; **`lucide-react`** for icon parity; **`src/data/mockData.ts`** for queue fixtures; admin-local **`Badges`** (status, engagement, urgency, source pills, progress bar).
- **Theme context** extensions: sidebar collapse + card density hooks used by the admin layout/dashboard.

### Changed

- **Default navigation:** login/post-auth and `*` fallback go to **`/confserv`** instead of internal-only landing.
- **`ConServLockup`:** text-only **ConfServ** + **Conference Services** (no monogram box).

### Removed

- **Client portal wizard** pages and **`PortalShell`** that were not backed by APIs.
- Legacy admin pieces (**`AdminHeader`**, **`AdminSidebar`**, **`WorkspacePanels`**), **`BookingEventsPage`**, shared **`Badges`** under `components/ui`, and small unused utils.

---

## [AI Version 2] - 2026-03-24
### Added
- Complete Vite + React 19 + TypeScript project setup with strict mode
- Material UI 7, Tailwind CSS 3, Redux Toolkit + RTK Query integration
- 7 shared UI components: Navbar, Footer, Layout, ConferenceStepper, StatusBadge, MultiSelectDropdown, PageHeader
- Client Portal: 4-step BEO submission wizard (Event Overview, Event Details, Review, BEO Preview)
- Admin Dashboard: Stats cards, search, tab filtering, submission table, reminder modal
- Admin Detail: 4-step review wizard with field-level approve/reject/request-change
- RTK Query API service with 23 endpoints matching backend API
- TypeScript type definitions for all domain models and API payloads
- React Router setup with 4 routes (Home, Client Portal, Admin Dashboard, Admin Detail)
- Vitest test suite for shared components and pages
- Configurable API base URL via VITE_API_BASE_URL environment variable

## [AI Version 1] - 2026-03-23
### Added
- Initial JSX reference components (ConferencePortal, ConferenceAdminPortal, ConferenceStepper)
