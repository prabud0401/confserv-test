# Frontend: ConfServ hub + conserv-portal admin mock (2026-05-17)

| Field | Value |
|-------|-------|
| **Session folder** | `2026-05-17-frontend-hub-admin-portal-mock` |
| **Owner** | prabudeva |
| **Date** | 2026-05-17 |
| **Status** | Shipped to `frontend.highgate_conference_services` `dev` |

## Goal

Replace the old mock client/admin surfaces that did not call the backend with the **conserv-portal** admin UI (same inline styles and layout), add a **post-login hub** at `/confserv`, default redirects to that hub, and keep **ConfServ / Conference Services** as the text-only lockup.

## Repository / commit

| Repository | Branch | Commit |
|------------|--------|--------|
| `frontend.highgate_conference_services` | `dev` | `bf58325` |

## Routes added (authenticated)

| Path | Purpose |
|------|---------|
| `/confserv` | Hub: Client (soon), Admin, Internal |
| `/admin` | Admin inbox (Pending / Initiated / Engaged) — mock data |
| `/admin/workspace` | BEO workspace prototype |
| `/admin/initiate` | Portal link initiation modal |
| `/admin/empty` | Empty states + loading demos |

Login / post-auth default redirect: **`/confserv`** (was `/internal/users`). Wildcard fallback: **`/confserv`**.

## Implementation notes

- **Icons:** `lucide-react` added so SVGs match the source portal (stroke weight, paths).
- **Badges / progress:** `src/components/admin/Badges.tsx` (ported from conserv-portal `Badges.tsx`).
- **Mock queues:** `src/data/mockData.ts` (`PENDING`, `INITIATED`, `ENGAGED`).
- **Theme:** `ThemeContext` extended with `sidebarCollapsed`, `toggleSidebar`, `cardDensity`, `setCardDensity` for parity with the reference layout.
- **Global CSS:** `@keyframes spin` for empty-state loaders (same animation name as source).
- **Removed:** Prior client wizard pages, old admin header/sidebar/workspace panels, unused helpers (`formatUs`, `pricing`, `richText`, `designScreens`, root `Badges.tsx`), `BookingEventsPage`.

## Follow-ups (not in this commit)

- ~~Wire admin inbox/workspace to real APIs when endpoints exist.~~ → Done in [`2026-05-17-confserv-inbox-queue`](../2026-05-17-confserv-inbox-queue/README.md)
- Client portal card on hub remains **Soon** until a backed implementation returns.
