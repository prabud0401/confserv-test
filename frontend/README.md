# Conference Services Portal - Frontend

React TypeScript SPA for the Highgate Conference Services Portal client and admin interfaces.

## Tech Stack

- React 19
- TypeScript (strict mode)
- Vite 6
- Material UI 7 (icons)
- Tailwind CSS 3
- Redux Toolkit + RTK Query
- React Router 7
- Vitest + React Testing Library

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file (optional — defaults to mock mode):
   ```env
   VITE_USE_MOCKS=true
   VITE_API_BASE_URL=/api
   VITE_DEFAULT_HOTEL_CODE=HGT001
   ```

   To connect to the real backend:
   ```env
   VITE_USE_MOCKS=false
   VITE_API_BASE_URL=http://localhost:8001/api
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The app will be available at `http://localhost:5174`.

## Demo & roadmap (stakeholder)

Mock-data demo walkthrough and next-phase plan: see **`docs/DEMO_AND_ROADMAP.md`** (pointer to the canonical doc in the backend `.knowledge` folder).

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server (port 5174) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |

## Project Structure

```
src/
├── components/shared/     # Reusable UI components
│   ├── Navbar/
│   ├── Footer/
│   ├── Layout/
│   ├── ConferenceStepper/
│   ├── StatusBadge/
│   ├── MultiSelectDropdown/
│   ├── BEODocument/
│   ├── SplitPaneLayout/
│   ├── SourceDocPanel/
│   ├── VersionHistoryPanel/
│   └── TimelineHistory/
├── features/conference/   # Feature modules
│   ├── client/            # Client portal (4-step BEO wizard)
│   └── admin/             # Admin dashboard + detail + jobs
├── pages/                 # Route page wrappers
├── services/              # RTK Query API service
├── mocks/                 # Mock data and hook implementations
├── store/                 # Redux store configuration
├── types/                 # TypeScript type definitions
├── utils/                 # Pricing, rich text helpers
└── test/                  # Test setup and utilities
```

## Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | HomePage | Landing page with portal token entry |
| `/portal/:token` | ClientPortal | Client-facing BEO submission wizard |
| `/admin` | AdminDashboard | Hotel staff submission management |
| `/admin/jobs` | JobsDashboard | Job tracker dashboard |
| `/admin/:submissionId` | AdminDetail | Field-level submission review |

## API Integration

Conference admin, client portal, and BEO order views use RTK Query against the backend (`src/services/api.ts`); base URL is **`VITE_API_BASE_URL`**. Populate the dev database with **`python manage.py seed_conference_sample_data`** for the canonical demo bookings and `/portal/mock-token`. Some internal/lab hooks still honor **`VITE_USE_MOCKS`** for prototypes.
