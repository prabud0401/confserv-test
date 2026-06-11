# ConfServ Visual UX Audit — Live Browser + Code Review

**Date:** May 22, 2026  
**Browser:** `http://localhost:5180/super-user/bookings` (Vite :5180 → Django :8010)  
**Logged in as:** prabudevau@blueoceansp.ai (super-user, ALL PROPS)

---

## Implementation status (same day)

See **[`IMPLEMENTATION_LOG.md`](./IMPLEMENTATION_LOG.md)** for full detail.

| Area | Done |
|------|------|
| FT-1 styled modals (UserManager, RoleManager) | ✅ |
| FT-2 total row count in bookings footer | ✅ |
| FT-3 bookings table error + retry | ✅ |
| FT-4 US date format (4 client/BEO files) | ✅ |
| FT-5 property header overflow (`N properties`) | ✅ |
| FT-7 hide Coming Soon nav (permission-gated) | ✅ |
| 3 theme modes (light / mixed / dark) + fixed px sizing | ✅ |
| Delphi sync → standalone settings nav item | ✅ |
| Property column when multi-property / all | ✅ |
| T1 bucket tabs (Definite / Prospect / Archive) | ✅ |
| FT-6 User Access save toast | ✅ (`notifySuccess` on toggle patch) |
| FT-8 inbox differentiation | ✅ job status column + inbox filters |
| T1 date-range filter | ✅ arrival range (default Nov 1) |
| Sprint 3 FT-12–14 | ✅ workspace actions, defer/assign, stepper |
| Table UX (action gap, column pin) | ✅ merged PR #5403 |
| BE extraction status API | ✅ `GET /extraction-jobs/by-booking` — PR #5404 |

**Release:** [`../2026-05-22-sprint-1-3-merge/SESSION.md`](../2026-05-22-sprint-1-3-merge/SESSION.md)

---

## Screenshot Review: Settings → User Access

### What's Working Well
- Clean 3-panel layout: settings sidebar → user list → detail panel
- Users tab / Roles & Access tab toggle is clear
- User detail shows email, role dropdown, property scope, checkbox toggles
- "Remove access" red CTA is well-positioned and visually distinct
- Search filter on user list works
- Add user (+) button is visible

### Issues Spotted in Screenshot

| # | Issue | Severity | Detail |
|---|-------|----------|--------|
| S1 | **Property names overflow at top of page** | Medium | A long line of property names is visible at the very top of the viewport, overflowing horizontally. This appears to be the property header/breadcrumb bar rendering all property names as a continuous string. |
| ~~S2~~ | ~~"DD Tables" label~~ | ~~n/a~~ | **Retracted** — code confirms label is "DB Tables" in `settingsNav.ts` line 85; screenshot label is "DD Tables" which was misread from the low-res screenshot. Verified: code is correct. |
| S3 | **"Permissions" with SOON badge** — clutters nav | Low | Shows a grayed-out "Permissions" item users can't interact with. Consider hiding or collapsing future items. |
| S4 | **No confirmation UX on toggle changes** | Medium | "All properties", "Active", "Emails" checkboxes fire API immediately on toggle — no save button, no undo. Accidental toggle is permanent. |
| S5 | **`window.confirm()` for delete** | Low | "Remove access" triggers native browser dialog — inconsistent with the styled UI. |
| S6 | **`window.alert()` for errors** | Low | Permission save and role update errors show native `alert()` — should be toast/notification. |
| S7 | **No role description** visible | Medium | Role dropdown shows "super-user" but no explanation of what each role grants. |
| S8 | **PROPERTIES section in sidebar** truncates names | Low | Property names like "AC Hotel by Marri…" are cut off at ~15 chars with no tooltip on sidebar items. |
| S9 | **Sidebar section counts** show numbers (2, 1) but aren't explained | Low | Numbers next to section names (MAIN 2, INSIGHTS 2, etc.) — users may not understand these are item counts. |

---

## Page-by-Page Audit (Full Codebase)

### 1. Login Page (`/`)

| Issue | Detail | Fix |
|-------|--------|-----|
| White-only theme | Login uses Tailwind classes, ignores `data-theme="dark"` | Use CSS vars or add dark-mode Tailwind |
| No "forgot password" | Only SSO and password login, no recovery | Add link or hide password form |
| Password in URL | After password login, tokens are passed via URL params to `/post-auth` | Use POST body or sessionStorage |

### 2. Hub Page (`/confserv`)

| Issue | Detail | Fix |
|-------|--------|-----|
| Client Portal card shows "Soon" | But client portal works via magic link — misleading | Remove "Soon" badge, clarify it's admin-triggered |
| CS and Management cards same destination | Both go to `/:prefix/bookings` | Differentiate descriptions or collapse to one card |
| No logout button | User must navigate to sidebar → avatar → logout | Add logout to hub |

### 3. Sidebar Navigation

| Issue | Detail | Fix |
|-------|--------|-----|
| 4 "Coming Soon" pages in nav | Dashboard, Calendar, Reports, Clients are placeholder | Hide unless user has specific permission, or add timeline |
| Calendar shows in MAIN section | Calendar should be in INSIGHTS per convention | Move to correct section (it is in MAIN in permission catalog sort order) |
| Property list scrolls within sidebar | Nested scroll area with `maxHeight: 200px` | Give more space or make it expandable |
| No keyboard navigation | Sidebar buttons aren't `tabIndex`-accessible | Add proper focus management |
| "Online" indicator always green | Static — never changes regardless of connection | Make dynamic or remove |

### 4. Header

| Issue | Detail | Fix |
|-------|--------|-----|
| Delphi sync only pulls today | `created_start=today, created_end=today` | Show the scope in tooltip; offer broader sync |
| `lastSyncTs` in localStorage | Not per-user — shared across sessions on same browser | Scope to user ID |
| Search box only on list pages | Disappears on detail pages — inconsistent | Keep visible but contextual |

### 5. Bookings Table (`/:prefix/bookings`)

| Issue | Detail | Fix |
|-------|--------|-----|
| No total row count | Footer only shows "Page X of Y" | Add "Showing X–Y of Z bookings" |
| No error state | API failure → infinite "Loading…" | Add error boundary with retry |
| Row hover uses JS, not CSS | `onMouseEnter/Leave` to set background | Use `:hover` pseudo-class or CSS `var()` |
| Rows not keyboard-accessible | `cursor: pointer` but no `tabIndex`, no `onKeyDown` | Add `role="button" tabIndex={0}` |
| Empty state message is vague | "No bookings found." — no CTA | Add "Pull from Delphi" button in empty state |
| Column filter dropdown | No "Clear all filters" button | Add quick clear |
| Pagination jumps to 0 on filter | `setPage(0)` — OK but could be jarring | Keep page if within range |

### 6. Inbox (`/:prefix/inbox`)

| Issue | Detail | Fix |
|-------|--------|-----|
| Same component as Bookings | `CsBookingsTable variant="inbox"` — UI is identical | Differentiate with workflow-specific columns/actions |
| No filtering by job status | Inbox should focus on actionable items | Add status tabs (Pending, Initiated, Urgent) |

### 7. Booking Workspace (`/:prefix/bookings/:id`)

| Issue | Detail | Fix |
|-------|--------|-----|
| **9 action buttons in bottom bar** | All in one row — overflows on < 1600px | Group into primary + overflow menu |
| Accept/Reject/Flag/Approve buttons non-functional | No `onClick` handlers | Wire to API or mark as planned |
| "Generate Final BEO" non-functional | No handler | Wire or hide |
| "Submit to Delphi" permanently disabled | `disabled` with no explanation | Show tooltip with reason |
| Defer and Assign in sub-header non-functional | `cursor: 'default'`, no action | Wire to booking job API |
| Context panel fixed 340px | Not resizable | Add drag-to-resize or toggle sizes |
| WorkflowStepper always at step 0 | `current={0}` hardcoded | Drive from actual booking job status |
| Edit item modal — no validation | Empty fields accepted | Add required field validation |
| FORM/BEO toggle loses scroll position | Switching tab resets scroll | Preserve scroll state |

### 8. Settings Pages

| Issue | Detail | Fix |
|-------|--------|-----|
| No settings landing page | Redirects to first available page | Add overview card grid |
| User Access: `window.alert/confirm` | Non-styled native dialogs | Replace with styled modals |
| User Access: no undo on toggle | Immediate API call on checkbox | Add save button or undo toast |
| Property settings: no loading skeleton | Plain "Loading…" text | Add skeleton |
| DB Tables: raw table dump | No search, no filtering | Add search bar |
| Notifications: no preview | Templates are text-only, no email preview | Add preview pane |

### 9. Client Portal

| Issue | Detail | Fix |
|-------|--------|-----|
| **E-sign is static SVG** | Cannot actually draw/type signature | Implement canvas-based signature |
| **Download PDF does nothing** | No onClick handler | Wire to html2pdf or server-generated PDF |
| **ChangesRequested is hardcoded** | Mock data, no API | Make dynamic from API |
| **PostSign date uses inline formatting** | `toLocaleDateString()` — violates US date rule | Use `formatUSDate` |
| Client can submit with 0 items | No validation on "Submit to Hotel" | Block submission, show warning |
| Extraction applies to events[0] only | Hardcoded first event | Let user choose target event |
| `confirm()` for item delete | Native dialog | Styled confirmation modal |
| No session timeout warning | Magic link stays alive indefinitely? | Add expiry countdown |

---

## Fine-Tuning Plan (User Point of View)

### Tier 1: Immediate UX Fixes (1–2 days each)

| # | Task | Impact |
|---|------|--------|
| FT-1 | **Replace all `window.alert()`/`window.confirm()` with styled modals** — UserManager, EventsPage, BookingWorkspace | Professional feel |
| FT-2 | **Add total row count to bookings table footer** — "Showing 1–50 of 234 bookings" | User confidence |
| FT-3 | **Add error states** to all data-fetching components — replace "Loading…" fallback on error | Prevent silent failures |
| FT-4 | **Fix date format violations** — ESign, PostSign use inline `toLocaleDateString()` | Consistency |
| FT-5 | **Fix property name overflow** in header/breadcrumb area (visible in screenshot) | Visual polish |
| FT-6 | **Add save confirmation** for User Access toggles — toast "Saved" after each change | Prevent accidental changes |
| FT-7 | **Hide "Coming Soon" nav items** or collapse behind a "More" section | Reduce clutter |
| FT-8 | **Differentiate Inbox from Bookings** — add job status column, filter by stage | Workflow clarity |

### Tier 2: Functional Gaps (3–5 days each)

| # | Task | Impact |
|---|------|--------|
| FT-9 | **Implement real e-signature** — canvas draw + type-name fallback | Unblocks client flow |
| FT-10 | **Wire Download PDF** button — use html2pdf.js (already in deps) | Client deliverable |
| FT-11 | **Make ChangesRequested dynamic** — load flagged fields from API | Real workflow |
| FT-12 | **Wire BookingWorkspace action buttons** — Accept/Reject/Flag per field | Staff workflow |
| FT-13 | **Implement Defer/Assign** in workspace — connect to booking jobs API | Workflow completion |
| FT-14 | **Drive WorkflowStepper from real status** — map job status to step index | Visual accuracy |
| FT-15 | **Add client submission validation** — block "Submit to Hotel" with 0 items | Data quality |

### Tier 3: Polish & Hardening (1 week sprints)

| # | Task | Impact |
|---|------|--------|
| FT-16 | **Responsive bottom action bar** — group secondary actions in dropdown on < 1400px | Mobile/tablet support |
| FT-17 | **Make context panel resizable** — drag handle or S/M/L size presets | Flexibility |
| FT-18 | **Settings landing page** — overview cards for all available settings | Discoverability |
| FT-19 | **Loading skeletons** instead of "Loading…" text everywhere | Perceived performance |
| FT-20 | **Keyboard accessibility** — table rows, modal focus trap, sidebar navigation | Accessibility compliance |
| FT-21 | **Token expiry UX** — show countdown + "Request new link" on client portal | Client experience |
| FT-22 | **Concurrent edit detection** — optimistic lock warning on booking workspace | Data integrity |
| FT-23 | **DB Tables search + filtering** | Admin usability |
| FT-24 | **Notification template preview** | Admin usability |

### Tier 4: Future Features

| # | Feature |
|---|---------|
| FT-25 | Dashboard page — booking pipeline, overdue items, property summary |
| FT-26 | Calendar page — monthly/weekly event view |
| FT-27 | Reports page — booking volume, revenue, response times |
| FT-28 | Bulk operations — multi-select bookings |
| FT-29 | Real-time collaboration — WebSocket updates |
| FT-30 | Mobile-responsive client portal |

---

## Risk Assessment

### Verified Claims
- `window.alert()` — confirmed in **8 files** (UserManager, RoleManager, PropertyDetailView, PropertiesManager, MockAddRecordDrawer, RlmDelphiFieldMappingManager, DdlTableManager, InitiateModal)
- `window.confirm()` — confirmed in **5 files** (UserManager, RoleManager, ExternalUserReviewPanel, RlmDelphiFieldMappingManager, DdlTableManager)
- `toLocaleDateString()` — confirmed in **PostSign.tsx**, **ESign.tsx**, **PortalBeoPreview.tsx**, **BeoDocumentView.tsx** (dateFormat.ts is the utility — OK there)
- `WorkflowStepper current={0}` — confirmed hardcoded in BookingWorkspace.tsx line 318
- "Generate Final BEO" — confirmed no onClick handler (line 462)
- "Submit to Delphi" — confirmed permanently `disabled` (line 463)
- `html2pdf.js` — confirmed in package.json as dependency (v0.14.0)
- JWT tokens in URL — confirmed in LoginPage.tsx line 72: `/post-auth?access=...&refresh=...`

### Retracted Claims
- S2 ("DD Tables" label) — misread from screenshot; code correctly says "DB Tables"

### Safety Risks When Implementing

| Risk | Detail | Mitigation |
|------|--------|------------|
| FT-1 modal replacement | Changing `confirm()` to async modal changes control flow — `deleteUser()` etc. need `await` | Test each path; use `Promise`-based modal |
| FT-4 date fix | `PortalBeoPreview.tsx` and `BeoDocumentView.tsx` also use `toLocaleDateString` — 4 files total, not just 2 | Fix all 4 simultaneously |
| FT-6 toggle debounce | Adding save button to User Access toggles changes existing instant-apply UX — could confuse current users | Use undo toast (3-sec window) instead of save button, to keep instant feel |
| FT-9 e-sign | Canvas signature has legal implications (ESIGN Act compliance) | Audit legal requirements before implementing |
| FT-12 action buttons | Backend may not have endpoints for Accept/Reject/Flag/Approve yet | Verify backend API exists first |
| FT-22 optimistic locking | Requires backend `version`/`etag` field | Backend change required — not frontend-only |
| JWT in URL (Login) | **Security concern** — tokens visible in browser history, server logs, referrer headers | Priority fix — use `sessionStorage` or POST body. This is the highest-risk item in the audit. |

### Items NOT Safe to Implement Without Backend Work
- FT-11 (ChangesRequested) — needs API endpoint
- FT-13 (Defer/Assign) — needs booking jobs API wiring  
- FT-14 (WorkflowStepper) — needs job status in booking API response
- FT-22 (Concurrent edit) — needs backend version/etag

## Recommended Sprint Plan

```
Sprint 1 (Week 1):  FT-1 through FT-8  (Immediate UX fixes)
Sprint 2 (Week 2):  FT-9, FT-10, FT-11  (Client portal blockers)  
Sprint 3 (Week 3):  FT-12, FT-13, FT-14  (Staff workflow)
Sprint 4 (Week 4):  FT-15 through FT-20  (Polish + accessibility)
Sprint 5+:          FT-21 through FT-30  (Hardening + features)
```
