# 05 — Admin Portal: Better Solution

> Complete solution design for the **internal CS team portal** — the dashboard, navigation, and operational workflows.

---

## Core principle

The admin portal is a **work management tool**. Every pixel should answer: **"What do I need to do next?"**

---

## A. Navigation & IA (Information Architecture)

### Primary navigation (left sidebar, collapsible)

```
┌─────────────────────────────┐
│  [ConServ Logo]             │
│                             │
│  📥 Inbox          (12)    │  ← Bucket view (default)
│  📋 All Projects           │  ← Flat list with search/filter
│  📅 Calendar               │  ← Timeline view of upcoming events
│  👥 Clients                │  ← Client directory
│  📊 Reports                │  ← Stats and exports
│  ⚙️  Settings              │  ← User prefs, templates, config
│                             │
│  ─── My Properties ───      │
│  • Hotel Bardo              │
│  • The Highgate NYC         │
│                             │
│  [User Avatar]  [Dark/Light]│
└─────────────────────────────┘
```

### Inbox = Three-bucket view (the default landing)

This is not a generic "inbox" — it's the **three operational states** from Barath's spec:

```
┌─────────────────────────────────────────────────────────────────────┐
│  [Stats Bar]  Pending: 5  |  Initiated: 8  |  Engaged: 3  |  Urgent: 2  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  [Pending]  [Initiated]  [Engaged]       [My Projects ▾] [Search]   │
│  ─────────────────────────────────────────────────────────────────── │
│                                                                       │
│  (Content changes per tab — see below)                               │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## B. Pending Tab — "Contracts ready to initiate"

### What it shows
Signed contracts from Delphi that CS hasn't acted on yet. This is a **queue to process**, not a log to browse.

### Card layout (not table — cards show urgency better)

```
┌─────────────────────────────────────────────────────────────┐
│  LeftLane Capital — Annual Leadership Summit                 │
│  Hotel Bardo, Savannah  •  Jun 15-18, 2026  •  4 events    │
│  Contract signed: Apr 28  •  ⚡ 48 days until event         │
│                                                              │
│  [Initiate ▸]  [Defer]  [Assign to...]                     │
└─────────────────────────────────────────────────────────────┘
```

### Key behaviors
- **Sorted by urgency:** Events happening soonest are at top (not date signed)
- **Urgency indicator:** Red badge if event < 14 days away, amber if < 30 days
- **Initiate action:** Opens a modal/drawer with email template (pre-filled), portal link preview, and "Send & Move to Initiated" button
- **Defer action:** Hides from default view with a "deferred" filter to bring back
- **Batch initiate:** Select multiple → one email to client covering all their events

### Data source
- Delphi contract feed via scheduled sync (every 15 min)
- New contracts appear with a "NEW" badge for 24 hours

---

## C. Initiated Tab — "Waiting on customers"

### What it shows
Portal links sent but customer hasn't completed submission. CS monitors and nudges.

### Card layout (emphasis on waiting time and engagement signal)

```
┌─────────────────────────────────────────────────────────────┐
│  Acme Corp — Q3 Sales Kickoff                               │
│  The Highgate NYC  •  Jul 8-10, 2026  •  6 events          │
│  Link sent: May 1  •  Waiting: 4 days                       │
│                                                              │
│  [🔵 Opened, not started]     Reminders sent: 0            │
│                                                              │
│  [Send Reminder]  [View Link]  [Resend Link]  [Revoke]     │
└─────────────────────────────────────────────────────────────┘
```

### Engagement signals (real-time from portal analytics)
- **Not opened:** Gray — customer hasn't clicked the link
- **Opened, not started:** Blue — link clicked but no form interaction
- **In progress (draft):** Amber — started filling but not submitted
- **Partial submission:** Green pulse — some events submitted, others pending

### Key behaviors
- **Auto-remind suggestion:** After 3 days with no activity, show "Suggest: Send reminder?"
- **Reminder templates:** Graduated — 1st is gentle, 2nd is firm, 3rd escalates to manager CC
- **Reminder cap:** After 3, show "Escalate" instead of "Send Reminder"
- **Revoke action:** Invalidates the portal link (for wrong contact or cancelled events)

---

## D. Engaged Tab — "Active work"

### What it shows
Customer is active OR submission received and CS needs to review. This is where real work happens.

### Card layout (emphasis on progress and next action)

```
┌─────────────────────────────────────────────────────────────┐
│  LeftLane Capital — Annual Leadership Summit                 │
│  Hotel Bardo  •  Jun 15-18  •  4 events (2/4 submitted)    │
│  Last activity: 2 hours ago (customer updated Catering)     │
│                                                              │
│  Progress: ████████░░ 78%   Fields needing review: 6       │
│  Assigned: Prabudeva U.                                      │
│                                                              │
│  [Open Workspace ▸]  [Quick Approve]                        │
└─────────────────────────────────────────────────────────────┘
```

### Sub-states (visual indicators on card)
- **Customer drafting** — Amber border, "Customer is still working" label
- **Submitted, needs review** — Blue border, "Ready for your review" label
- **Changes requested** — Orange border, "Waiting for customer revision"
- **All approved** — Green border, "Ready for e-sign / Delphi push"

### Key behaviors
- **Click card → opens BEO Workspace** (see `07_beo-workspace-solution.md`)
- **Quick Approve:** If all fields look good, approve all in one click without entering workspace
- **Filter by:** Status, property, urgency, assigned person
- **Sort by:** Last activity, event date, completion %, assigned

---

## E. Stats Bar (always visible at top)

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Pending: 5  │  Initiated: 8  │  Engaged: 3  │  ⚡ Urgent: 2  │  ✓ This week: 4  │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Pending:** Contracts awaiting initiation
- **Initiated:** Waiting on customer
- **Engaged:** Active work items
- **Urgent:** Events < 14 days away without completion
- **This week:** BEOs pushed to Delphi in last 7 days (momentum indicator)

Clicking any stat filters the current view to that subset.

---

## F. Initiate Flow (the critical action)

When CS clicks "Initiate" on a Pending card:

### Step 1: Confirm & customize email

```
┌─────────────────────────────────────────────────────────────────┐
│  Initiate: LeftLane Capital — Annual Leadership Summit          │
│                                                                  │
│  To: sarah.johnson@leftlane.com                                 │
│  Subject: [Hotel Bardo] Your Event Requirements Portal          │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Dear Sarah,                                              │   │
│  │                                                          │   │
│  │ Thank you for choosing Hotel Bardo for your Annual       │   │
│  │ Leadership Summit (Jun 15-18, 2026).                     │   │
│  │                                                          │   │
│  │ Please use the link below to submit your event           │   │
│  │ requirements:                                            │   │
│  │                                                          │   │
│  │ [Portal Link Button]                                     │   │
│  │                                                          │   │
│  │ You can upload your requirements document or enter       │   │
│  │ them step by step. ...                                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Template: [Standard Initiation ▾]   CC: [           ]          │
│                                                                  │
│  [Cancel]                    [Preview Link] [Send & Initiate ▸] │
└─────────────────────────────────────────────────────────────────┘
```

### Step 2: System actions on "Send & Initiate"
1. Generate unique portal token
2. Create `ConfServPortalLink` record
3. Send email via Graph API
4. Log `ConfServEmailLog` entry
5. Transition event lifecycle: `pending` → `initiated`
6. Record `initiated_at` timestamp
7. Log audit entry
8. Move card from Pending → Initiated tab

---

## G. Cross-coverage & Assignment

### "My Projects" vs "All Projects" toggle
- Default: Show only events assigned to logged-in CS person
- Toggle to "All" shows everyone's work (for backup/vacation coverage)
- Each card always shows assignee name

### Reassignment
- CS can reassign from card context menu
- Triggers notification to new assignee
- Audit logged: "Reassigned from X to Y by Z"

### Property scoping
- If CS is assigned to multiple properties, sidebar shows property list
- Can filter all views by property
- Cross-property view available for managers

---

## H. Notifications & real-time updates

### In-app notifications (bell icon in header)
- "Customer submitted requirements for LeftLane Capital"
- "New contract signed: Acme Corp (3 events)"
- "Reminder: 2 events overdue for initiation (> 7 days pending)"

### Real-time card updates
- When customer submits while CS is viewing Initiated tab → card animates to Engaged tab
- When new Delphi contract arrives → new card appears in Pending with pulse animation
- Progress % updates live if customer is actively filling form

---

## I. Technical implementation notes

### Frontend stack (matching existing portals)
- React 19 + React Router (SPA)
- MUI 7 components + Tailwind utility classes
- Design tokens from `tokens.css` → Tailwind config
- RTK Query for API calls + cache management
- WebSocket or SSE for real-time updates

### Key state management
```
dashboardState = {
  activeTab: 'pending' | 'initiated' | 'engaged',
  filter: { property: string[], assignee: string[], urgency: string[] },
  sort: { field: string, direction: 'asc' | 'desc' },
  scope: 'mine' | 'all',
  search: string
}
```

### API calls per tab
- Pending: `GET /api/dashboard/pending?property=X&sort=event_date`
- Initiated: `GET /api/dashboard/initiated?property=X&sort=days_waiting`
- Engaged: `GET /api/dashboard/engaged?property=X&sort=last_activity`
- Stats: `GET /api/dashboard/stats` (refreshed every 30s or via WebSocket)

---

## Summary: What makes this better than current design

| Aspect | Current design | Better solution |
|--------|---------------|----------------|
| IA | Flat table with filters | Three distinct bucket views with different card layouts |
| Urgency | Hidden in data columns | Visual badges, sorted by urgency, stats bar |
| Actions | Abstract buttons | Context-specific actions per bucket state |
| Initiate flow | Not designed | Full modal with email template + system automation |
| Engagement visibility | Not shown | Real-time signals (opened, drafting, submitted) |
| Assignment | Not prominent | Default to "my work" with easy cross-coverage |
| Reminders | Basic "send reminder" | Graduated templates, cap, escalation |
