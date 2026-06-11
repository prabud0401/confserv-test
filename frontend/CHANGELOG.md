# Changelog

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
