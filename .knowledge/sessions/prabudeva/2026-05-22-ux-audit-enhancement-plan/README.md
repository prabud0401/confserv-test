# UX Audit & Enhancement Plan — ConfServ Portal

**Date:** May 22, 2026  
**Author:** Prabudeva (AI-assisted audit)  
**Scope:** End-to-end review of the production ConfServ portal — Staff Portal (`/:prefix/*`) + Client Portal (`/client/:token/*`)  
**Prod URL:** https://highgate-conference-services.blueoceansp.ai

---

## 1. Pages Audited

### Staff Portal (authenticated, MSAL)
| Route | Page | Status |
|-------|------|--------|
| `/:prefix/bookings` | CsBookingsTable | **Live — primary page** |
| `/:prefix/inbox` | DashboardPage (CsBookingsTable variant=inbox) | Live |
| `/:prefix/bookings/:id` | BookingWorkspace (detail) | Live |
| `/:prefix/bookings/events/:id` | BookingEventsPage | Live |
| `/:prefix/bookings/events/:id/events/:eventId` | BookingEventDetailPage | Live |
| `/:prefix/dashboard` | Coming Soon placeholder | Placeholder |
| `/:prefix/calendar` | Coming Soon placeholder | Placeholder |
| `/:prefix/reports` | Coming Soon placeholder | Placeholder |
| `/:prefix/clients` | Coming Soon placeholder | Placeholder |
| `/:prefix/settings/*` | Main tables, Property, **Delphi sync**, User approvals, Profile, Properties, Delphi Mapping, User Access, DB Tables, Notifications | Live |
| `/confserv` | Hub / post-login landing | Live |

### Client Portal (magic link, no auth)
| Route | Page | Status |
|-------|------|--------|
| `/client/:token` | Landing (Upload or Manual) | Live |
| `/client/:token/events` | 3-step flow (Overview → Details → Review) | Live |
| `/client/:token/changes` | Changes Requested | Hardcoded mock |
| `/client/:token/esign` | E-Sign BEO | Partially mock |
| `/client/:token/signed` | Post-sign confirmation | Live shell |
| `/client/:token/done` | All Submitted summary | Live |

---

## 2. Issues Found

### A. Critical / Functional Issues

| # | Area | Issue | Impact |
|---|------|-------|--------|
| A1 | **ESign page** | Signature pad is a **static SVG** — no actual drawing/typing/capture. `Clear` and `Type instead` buttons do nothing. | Client cannot actually sign — blocks the entire workflow end-to-end. |
| A2 | **ESign page** | `Download PDF` button does nothing (no onClick handler). | Client cannot get a copy of their BEO. |
| A3 | **PostSign page** | `Download PDF` and `Email Coordinator` buttons are non-functional (no handlers). | Dead-end page with no real actions. |
| A4 | **ChangesRequested page** | Entire page is **hardcoded mock data** (AV Display, Connectivity). No dynamic content from API. | Client sees fake data, not their actual requested changes. |
| A5 | **ESign page** | "Changes from Review" section is **hardcoded** (AV Display / Catering timing). Not driven by real data. | Misleading — shows fake changes regardless of booking state. |
| A6 | **PostSign page** | Date uses inline `toLocaleDateString()` — violates the US date format rule (must use `formatUSDate`). | Minor display inconsistency. |
| A7 | **ESign page** | Date field uses inline `toLocaleDateString()` — same violation. | Same as above. |
| A8 | **BookingWorkspace** | Bottom action bar buttons (`Accept`, `Reject`, `Flag`, `Approve Remaining`, `Request Changes`, `Generate Final BEO`, `Submit to Delphi`) have **no onClick handlers** or are permanently disabled. | Staff cannot take any workflow actions on a booking. |
| A9 | **BookingWorkspace** | `Defer` and `Assign` buttons in sub-header have `cursor: 'default'` — non-functional placeholders. | Staff cannot defer or assign bookings from workspace. |
| A10 | **CsBookingsTable** | No error state — if `useListMirrorBookingsFullQuery` fails, user sees infinite "Loading…" | No feedback on API failure. |

### B. UX / Usability Issues

| # | Area | Issue | Impact |
|---|------|-------|--------|
| B1 | **Bookings table** | `minWidth: 2400` on internal variant forces extreme horizontal scroll. | Hard to use on laptop screens. |
| B2 | **CsBookingsTable** | No "total rows" count displayed (only page X of Y). Row count is set via context but not shown on table itself. | User doesn't know how many bookings match filters. |
| B3 | **CsBookingsTable** | Empty state says "No bookings found." with no guidance on how to populate. CS variant has no Delphi pull button. | New user has no way to get started. |
| B4 | **Planned pages** (Dashboard, Calendar, Reports, Clients) | All show "Coming Soon" placeholder. No ETA, no alternative, no link to roadmap. | 4 nav items that go nowhere — clutters sidebar. |
| B5 | **BookingWorkspace** | Context panel is 340px fixed — no resize, no full-screen. On narrow screens, middle panel gets squeezed. | Unusable on < 1280px screens. |
| B6 | **BookingWorkspace** | Bottom action bar has 9+ buttons in a single row — overflows on narrower screens. | Buttons get cut off or wrap awkwardly. |
| B7 | **Client Events (Step 2)** | Quantity input uses `defaultValue` + `onBlur` — no visual save indicator per field. "Auto-saved" badge at bottom is global, not field-specific. | User unsure if their specific edit was saved. |
| B8 | **Client Events (Step 2)** | `confirm()` used for delete — browser native dialog, not styled. Jarring UX. | Breaks visual consistency with the rest of the portal. |
| B9 | **Client Landing** | File upload accepts `.msg` files but there's no validation for file size (mentions "10 MB" in text but no enforcement). | Large file uploads could fail silently. |
| B10 | **AppHeader** | Delphi sync button syncs only `created_start=today, created_end=today` with stages `prospect, definite`. | Very narrow sync window — will miss bookings created on other days. |
| B11 | **Sidebar** | "Online" status indicator at bottom is hardcoded green dot — never changes. | Misleading if connection is actually lost. |
| B12 | **Settings pages** | No unified settings landing/index page — redirect logic picks first allowed setting. | User lands on an arbitrary settings page with no overview. |

### C. Edge Cases & Worst Cases

| # | Scenario | What Happens | Risk |
|---|----------|-------------|------|
| C1 | Client opens magic link after token expires | Shows "This portal link is not valid or has expired" — no way to request a new link. | Client is dead-ended with no recourse. |
| C2 | Client uploads unsupported file type | File input has `accept` filter but no server-side validation display. | Silent failure or cryptic error. |
| C3 | Extraction fails repeatedly | Client sees "Extraction failed. Please try again." but no limit on retries, no escalation path. | Client loops on failed extractions. |
| C4 | Booking has 0 events | Client Events page: `flatEvents[0]` is undefined → potential null reference in rendering. | Possible blank screen or crash. |
| C5 | Staff user with no permissions | `buildNavSections()` returns empty sections → sidebar has no nav items. | Blank sidebar, user cannot navigate. |
| C6 | Very long booking/event names | No max-width or truncation on several labels (event name in agenda sidebar, workspace sub-header). | Layout breaks with overflow. |
| C7 | Multiple users editing same booking | No real-time conflict detection or optimistic locking. | Last-write-wins data loss. |
| C8 | Network disconnect during client form fill | `onBlur` updates fire but fail silently (no retry, no queue). | Data loss — user thinks it saved. |
| C9 | Client clicks "Submit to Hotel" without filling events | No validation — navigates to `/done` regardless. | Empty submission reaches coordinator. |
| C10 | Staff opens booking detail with non-numeric ID | Shows "Invalid booking ID." — no back button or redirect. | Dead-end state. |

### D. Happy Path Gaps

| # | Flow | Gap |
|---|------|-----|
| D1 | Full client journey: Landing → Events → Review → Sign → Done | Sign step is non-functional (see A1). Journey cannot complete. |
| D2 | Staff: Initiate → Engage → Approve → Generate BEO → Submit to Delphi | All workflow action buttons are placeholders (see A8, A9). |
| D3 | Client upload → AI extraction → Apply to form | Works for first event only — `events[0]` hardcoded in apply logic. |
| D4 | Multi-event booking client flow | Client can navigate events and fill details, but "Submit" applies globally, not per-event. No partial submission. |

---

## 3. Enhancement Plan

### Phase 1: Fix Critical Blockers (P0)
_Target: Make the end-to-end flow actually work_

| # | Task | Pages Affected | Effort |
|---|------|---------------|--------|
| P0-1 | **Implement real e-signature capture** — canvas-based signature pad with draw/type/upload options, save to backend | ESign | L |
| P0-2 | **Wire up Download PDF** — generate BEO PDF from event data (use existing html2pdf.js dep) | ESign, PostSign | M |
| P0-3 | **Make ChangesRequested dynamic** — load flagged fields from API, render real coordinator notes | ChangesRequested | M |
| P0-4 | **Wire up BookingWorkspace action buttons** — Accept/Reject/Flag per-field, Approve Remaining, Generate Final BEO with API calls | BookingWorkspace | L |
| P0-5 | **Implement Initiate/Defer/Assign** in workspace sub-header — connect to booking jobs API | BookingWorkspace | M |
| P0-6 | **Fix date format violations** — replace inline `toLocaleDateString` with `formatUSDate`/`formatSignedDate` in ESign, PostSign | ESign, PostSign | S |

### Phase 2: UX Polish (P1)
_Target: Professional, reliable feel_

| # | Task | Pages Affected | Effort |
|---|------|---------------|--------|
| P1-1 | **Add error states** to all data-fetching pages — CsBookingsTable, BookingWorkspace, client pages | All | M |
| P1-2 | **Add loading skeletons** instead of plain "Loading…" text | All pages | M |
| P1-3 | **Replace `confirm()` dialogs** with styled confirmation modals | Client EventsPage | S |
| P1-4 | **Add per-field save indicators** on client form (Step 2) — toast or inline checkmark on blur-save | Client EventsPage | M |
| P1-5 | **Add file size validation** on upload (enforce 10MB limit client-side) | Client Landing, EventsPage upload | S |
| P1-6 | **Add total row count** to bookings table footer | CsBookingsTable | S |
| P1-7 | **Improve empty states** — add guidance text and CTAs (Delphi pull for CS, help text for clients) | CsBookingsTable, Inbox | S |
| P1-8 | **Make context panel resizable** or add a full-width toggle | BookingWorkspace | M |
| P1-9 | **Responsive action bar** — group secondary actions in dropdown on narrow screens | BookingWorkspace | M |
| P1-10 | **Settings landing page** — overview card grid showing all available settings sections | Settings | S |

### Phase 3: Edge Case Hardening (P2)
_Target: Bulletproof for real-world use_

| # | Task | Effort |
|---|------|--------|
| P2-1 | **Token expiry UX** — show "Request new link" with coordinator contact on expired magic link | S |
| P2-2 | **0-events guard** — show friendly message if booking has no events, prevent null renders | S |
| P2-3 | **0-permissions guard** — show "Contact admin for access" when sidebar is empty | S |
| P2-4 | **Optimistic save queue** for client forms — retry on network failure, show pending indicator | L |
| P2-5 | **Submission validation** — prevent submitting with 0 items filled, warn on partial completion | M |
| P2-6 | **Multi-event extraction** — let client choose which event to apply extraction results to | M |
| P2-7 | **Concurrent edit detection** — show "updated by another user" banner, offer reload | L |
| P2-8 | **Hide "Coming Soon" nav items** or show them only for admin roles | S |

### Phase 4: Future Enhancements (P3)
_Target: Competitive advantage_

| # | Task |
|---|------|
| P3-1 | **Real-time collaboration** — WebSocket-based updates for multi-user booking edits |
| P3-2 | **Dashboard page** — booking pipeline, overdue items, sync health, property summary |
| P3-3 | **Calendar page** — monthly/weekly view of events across properties |
| P3-4 | **Reports page** — booking volume, revenue, client response times |
| P3-5 | **Bulk operations** — multi-select bookings for batch assign/defer/initiate |
| P3-6 | **Email integration** — send client portal links directly from workspace |
| P3-7 | **Mobile-responsive client portal** — full touch support for phone/tablet |
| P3-8 | **Audit trail** — complete change history with diff view for compliance |
| P3-9 | **Template library** — reusable BEO templates for common event types |
| P3-10 | **Client self-service** — allow clients to request changes post-submission without coordinator intervention |

---

## 4. Recommended Priority Order

```
Week 1:  P0-6 (date fix), P0-1 (signature), P0-2 (PDF download)
Week 2:  P0-3 (changes page), P0-4 + P0-5 (workspace actions)
Week 3:  P1-1 through P1-5 (error states, skeletons, save UX)
Week 4:  P1-6 through P1-10 (table polish, responsive, settings)
Week 5+: P2 items as capacity allows
Future:  P3 items per roadmap
```

---

## 5. Visual / Layout Issues (Deep Code Pass)

_Findings from component-level review of styles, responsive behavior, and interaction patterns._

| # | Area | Visual Issue |
|---|------|-------------|
| V1 | **Login page** | Uses Tailwind classes while rest of app uses CSS vars — style inconsistency if dark mode is applied. Login page stays white regardless of theme. |
| V2 | **Hub page** | "Client Portal" card shows "Soon" badge and is dimmed/non-clickable — but client portal actually works via magic link. Misleading. |
| V3 | **Hub page** | CS and Management cards both go to same path (`/:prefix/bookings`) — user can't tell the difference. |
| V4 | **AppShell** | `overflow: hidden` on main wrapper — any component that needs to render a dropdown/popover below the fold gets clipped. Notification panel and avatar menu work because they're absolutely positioned, but this is fragile. |
| V5 | **CsBookingsTable** | Row hover uses inline `onMouseEnter/Leave` to toggle `background` — no keyboard focus styles. Table rows are not reachable via Tab key despite being clickable (`cursor: pointer`). | 
| V6 | **CsBookingsTable** | Sticky column headers use `z-index: 10+` but sticky left columns on body cells only use `z-index: 2` — creates z-index stacking issues on scroll intersection. |
| V7 | **BookingWorkspace** | Context panel hardcoded at `width: 340px` with no `@media` breakpoint — on a 1280px screen with sidebar expanded (200px) + agenda sidebar (~220px) + context (340px), the center panel gets ~520px which is cramped. |
| V8 | **BookingWorkspace** | Bottom action bar uses 9 buttons in a `flex` row with `whiteSpace: nowrap` and `flexShrink: 0` on every button — guaranteed horizontal overflow on screens < 1600px. |
| V9 | **Client EventsPage** | Step 2 grid uses `gridTemplateColumns: '1fr 38%'` — at narrow widths the right panel (BEO preview tabs) collapses to ~300px making tab labels wrap. |
| V10 | **Client ESign** | Signature panel uses `position: sticky; top: 80` — the 80px offset is magic-numbered and doesn't account for variable header heights. |
| V11 | **SidebarPropertyFilter** | `maxHeight: 200px, overflowY: auto` on property list — if a user has 20+ properties, the scroll area inside the sidebar creates a nested scrollbar. |
| V12 | **Notification bell** | Panel renders at `position: absolute; top: calc(100% + 6px); right: 0` — on narrow viewports, the panel may overflow off-screen to the right. |
| V13 | **UserAvatarMenu** | Click-away listener uses `mousedown` — does not handle touch events for mobile/tablet. |
| V14 | **BookingJobActionCell** | Defer button `onClick` is just `stop` (stopPropagation) — it does nothing. User clicks and nothing happens, no feedback. |
| V15 | **Login page** | No "forgot password" link and no clear indication of which login method to use (SSO vs password). |
| V16 | **Loading states** | All loading fallbacks are plain text ("Loading…") — no skeleton, no spinner on most pages. The global `LoadingFallback` spinner (App.tsx) only shows for initial lazy-load, not for data fetching. |

---

## 6. Accessibility Issues

| # | Issue |
|---|-------|
| ACC1 | Bookings table rows are `<tr>` with `cursor: pointer` and `onClick` but no `role="button"`, `tabIndex`, or keyboard handler — screen readers and keyboard users cannot interact. |
| ACC2 | Sort buttons in table headers have `disabled` state but no `aria-sort` attribute. |
| ACC3 | Column drag handles lack `aria-roledescription` for screen readers. |
| ACC4 | Modal dialogs (EditItemModal) use `role="dialog"` correctly but focus is not trapped — Tab can escape the modal. |
| ACC5 | Client portal stepper steps (1/2/3) use color alone to indicate progress — fails WCAG contrast for color-blind users. |
| ACC6 | Many icon-only buttons rely on `title` tooltip only, which is invisible to screen readers without `aria-label`. Most do have `aria-label` but some (like the sidebar collapse) don't have adequate contrast indicators. |

---

## 7. Test Scenarios

### Happy Path Tests
1. Staff login → land on bookings → click booking → view workspace → switch FORM/BEO → context tabs
2. Client opens magic link → landing → upload file → AI extraction → apply → fill form → review → submit
3. Staff pulls from Delphi → bookings appear → initiate → client receives link
4. Client signs BEO → post-sign page → download PDF

### Edge Case Tests
1. Expired/invalid magic link token
2. Upload 15MB file (exceeds limit)
3. Upload `.exe` file (unsupported type)
4. Booking with 0 events
5. User with 0 permissions logs in
6. Network disconnect mid-form-fill
7. Two users edit same booking simultaneously
8. Booking name with 200+ characters
9. Event with 0 items → submit anyway
10. Extraction returns 0 matched items

---

## 8. Sprint 1 implementation (May 22, 2026)

Full code-level log: **[`IMPLEMENTATION_LOG.md`](./IMPLEMENTATION_LOG.md)**.

**Shipped in frontend** (local, not yet prod unless merged):

- Styled confirm modals, bookings error state, row count footer, US date fixes
- Three theme modes with **fixed px layout tokens** (sizes identical across themes)
- Delphi sync as standalone settings route (`/:prefix/settings/delphi-sync`)
- Property column on bookings table when all or 2+ properties selected
- Definite / Prospect / Archive bucket tabs on bookings list (T1)

**Still open:** E-sign, PDF, workspace actions, FT-6 toggle undo, Barath T1 sign-off.

### Worst Case Tests
1. API server down → all pages should show error state, not infinite loading
2. Delphi sync fails → user should see failure notification, not silent fail
3. Extraction service hangs → polling should timeout with user-facing message
4. Database connection lost during save → queued changes should retry or warn
5. Session token reused after booking deleted → graceful error, not crash
