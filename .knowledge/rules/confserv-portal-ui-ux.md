# ConfServ Portal UI/UX Standards

> Persistent reference for all agents working on the ConfServ frontend.

## Naming

- Product name: **ConfServ** (not ConServ, Conserv, or Conf Serv)
- Brand component: `ConfServLockup` from `@/components/ui/Brand`

## Route Prefixes

| Prefix | Audience | Layout |
|--------|----------|--------|
| `/cs/` | CS operators (hotel staff) | `AppShell` via `AdminLayout` |
| `/manage/` | Platform team (devs, ops) | `AppShell` via `InternalLayout` |
| `/client/:token` | Customers | `ClientLayout` (separate design) |
| `/confserv` | Hub/landing | Standalone page |

- `/admin` and `/internal` are **deprecated** — redirect-only routes in `App.tsx`
- Backend API paths (`/api/internal/*`) are unrelated to browser routes

## Shared Layout

All staff-facing pages use `AppShell` from `@/components/shell/`:
- `AppSidebar` — dark collapsible sidebar (**200px** expanded, **56px** collapsed)
- `AppHeader` — on **`/cs/`**: shows **active property name** (not page title); bookings search on the right; Delphi sync on list only
- Both CS and Manage layouts compose `AppShell` with their own nav sections

See **`docs/cs-portal-shell.md`** in `.knowledge` for header/sidebar rules.

## Design Tokens

- **Fonts**: `var(--font-sans)` (DM Sans), `var(--font-mono)` (Space Mono)
- **Colors**: `--admin-bg`, `--admin-surface`, `--admin-border`, `--admin-text`, `--admin-muted`, `--admin-dim`, `--accent-blue`
- **Spacing**: 24px page padding, 12px gaps
- **Radius**: 10px cards, 6px buttons
- **Sidebar palette**: `SB` object in `AppSidebar.tsx` — only place for hardcoded dark colors

## Typography

- Page title (CS header): **600 14px/1** — property name; booking/event pages use breadcrumb instead
- Section label: `600 10px/1 var(--font-mono)`, uppercase
- Nav item: `500 13px/1 var(--font-sans)`
- Body: `400–500 12–13px var(--font-sans)`

## Tables

- Use `AdminTable` component
- Use `useTableView` hook for configurable columns
- Register columns in `@/features/tableViews/registry.ts`

## Dates

- Always use helpers from `@/lib/dateFormat` (see `us-date-format.mdc` rule)
- Never format dates inline

## Client Portal

- Separate design language — these rules do NOT apply to `/client/` pages
