# 09 — Implementation Roadmap

> Phased step-by-step build plan — what to build first, dependencies, and sequencing.

---

## Guiding principles

1. **Flow before polish** — get the end-to-end working, then refine each screen
2. **Backend before frontend** — APIs must exist before UI can wire to them
3. **Core path first** — the happy path (Pending → Initiated → Engaged → Approved → Signed → Pushed) before edge cases
4. **Vertical slices** — each phase delivers a usable feature, not just "all models" or "all UI"
5. **Design alignment** — each phase starts with design confirmation from Kasun before code

---

## Phase overview

```
Phase 0: Foundation (1 week)
    ↓
Phase 1: Admin Dashboard — 3 Buckets (2 weeks)
    ↓
Phase 2: Client Portal — Submission Flow (2 weeks)
    ↓
Phase 3: BEO Workspace — Review & Approve (3 weeks)
    ↓
Phase 4: Communication — Email Thread & Compose (1.5 weeks)
    ↓
Phase 5: Finalization — E-sign & Delphi Push (2 weeks)
    ↓
Phase 6: Polish — Audit, Versions, Comparison (1.5 weeks)
    ↓
Phase 7: Production Hardening (1 week)
```

**Total estimate: ~14 weeks** (can parallelize some phases if frontend/backend split across devs)

---

## Phase 0: Foundation (Week 1)

### Goal
Set up the data model additions and state machine that everything else depends on.

### Backend tasks

| Task | Description | Depends on |
|------|-------------|-----------|
| **0.1** | Add `lifecycle_state` field to `ConfServEvent` with enum: `pending`, `initiated`, `engaged`, `reviewing`, `approved`, `signing`, `signed`, `pushing`, `pushed`, `finalized` | — |
| **0.2** | Add timestamp fields: `initiated_at`, `first_opened_at`, `first_submitted_at`, `signed_at`, `pushed_at` | 0.1 |
| **0.3** | Create `ConfServProgram` model (parent for multi-event programs) | — |
| **0.4** | Create `ConfServFieldChange` model (append-only event log per field with source, confidence, actor) | — |
| **0.5** | Create `ConfServReminder` model (reminder tracking) | — |
| **0.6** | Create `ConfServDelphiSync` model (sync job tracking) | — |
| **0.7** | Add state machine service with transition rules and preconditions | 0.1 |
| **0.8** | Run migrations, update seed data | 0.1–0.6 |

### Frontend tasks
| Task | Description |
|------|-------------|
| **0.9** | Port design tokens from `tokens.css` to Tailwind config (colors, typography, spacing) |
| **0.10** | Create shared component library: StatusBadge, SourcePill, ConfBadge (from Kasun's design) |
| **0.11** | Set up routing structure: `/admin/dashboard`, `/admin/workspace/:id`, `/portal/:token` |

### Deliverable
- New models migrated
- State machine service with tests
- Frontend scaffolding with design tokens applied

---

## Phase 1: Admin Dashboard — 3 Buckets (Weeks 2–3)

### Goal
CS person can see their work in three buckets and initiate portal links.

### Backend tasks

| Task | Description | Depends on |
|------|-------------|-----------|
| **1.1** | Delphi contract sync job (scheduled every 15 min, creates events with `lifecycle=pending`) | 0.1, 0.6 |
| **1.2** | `GET /api/dashboard/pending` — pending events with urgency sort | 0.1, 1.1 |
| **1.3** | `GET /api/dashboard/initiated` — initiated events with engagement signals | 0.1 |
| **1.4** | `GET /api/dashboard/engaged` — engaged events with progress stats | 0.1 |
| **1.5** | `GET /api/dashboard/stats` — counts per bucket + urgent items | 1.2–1.4 |
| **1.6** | `POST /api/events/{id}/initiate` — transition pending → initiated, send email, create portal link | 0.7 |
| **1.7** | `POST /api/events/{id}/remind` — send reminder, increment counter | 0.5 |
| **1.8** | Assignment filter: `?scope=mine` vs `?scope=all` | — |

### Frontend tasks

| Task | Description |
|------|-------------|
| **1.9** | Admin shell layout: sidebar navigation, header with user info, dark/light toggle |
| **1.10** | Dashboard page with 3 tab views (Pending, Initiated, Engaged) |
| **1.11** | Card components per bucket (different layouts per bucket as designed in `05_admin-portal-solution.md`) |
| **1.12** | Stats bar component |
| **1.13** | Initiate modal: email template editor + send action |
| **1.14** | My Projects / All Projects toggle |

### Deliverable
- CS can log in, see contracts in 3 buckets
- CS can initiate (sends email to customer with portal link)
- CS can send reminders
- Stats bar shows counts

---

## Phase 2: Client Portal — Submission Flow (Weeks 4–5)

### Goal
Customer can access portal, upload file OR fill form, and submit requirements.

### Backend tasks

| Task | Description | Depends on |
|------|-------------|-----------|
| **2.1** | `GET /api/portal/resolve/{token}` — return program, events, branding, CS contact (enhance existing) | 0.3 |
| **2.2** | `POST /api/portal/{token}/upload` — file upload + trigger extraction job | — |
| **2.3** | `GET /api/portal/{token}/extraction-status/{job_id}` — poll extraction progress | 2.2 |
| **2.4** | `GET /api/portal/{token}/prefilled/{event_id}` — form state combining extraction + Delphi options | 2.2 |
| **2.5** | `POST /api/portal/{token}/autosave/{event_id}` — save draft without submitting | — |
| **2.6** | `POST /api/portal/{token}/submit/{event_id}` — finalize submission, transition to engaged | 0.7 |
| **2.7** | Hotel-specific extraction schema generation (dynamic prompt per hotel's Delphi catalog) | — |
| **2.8** | Track `first_opened_at` when token is resolved (engagement signal for admin) | 0.2 |

### Frontend tasks

| Task | Description |
|------|-------------|
| **2.9** | Portal landing page with hotel branding, welcome message, upload vs manual choice |
| **2.10** | Upload flow: drag-drop → processing animation → transition to form |
| **2.11** | Step 1: Event overview (read-only) with multi-event agenda sidebar |
| **2.12** | Step 2: Event details form with Delphi-sourced dropdowns, sections, autosave |
| **2.13** | AI extraction highlights on pre-filled fields (confidence indicators) |
| **2.14** | Step 3: Review & submit page with BEO preview |
| **2.15** | Multi-event navigation: agenda sidebar with progress per event |
| **2.16** | Responsive layout: desktop → tablet → mobile |

### Deliverable
- Customer can open portal link
- Customer can upload file → AI extracts → review form
- Customer can manually fill step-by-step form
- Autosave works
- Customer can submit
- Admin sees engagement in real-time

---

## Phase 3: BEO Workspace — Review & Approve (Weeks 6–8)

### Goal
CS can review a submission field-by-field, approve/edit/reject, with full context panel.

### Backend tasks

| Task | Description | Depends on |
|------|-------------|-----------|
| **3.1** | `GET /api/workspace/{event_id}/fields` — all fields with status, confidence, source, customer value, current value | 0.4 |
| **3.2** | `PATCH /api/workspace/{event_id}/field/{field_id}` — update value, status, note; creates FieldChange event | 0.4, 0.7 |
| **3.3** | `POST /api/workspace/{event_id}/approve-bulk` — approve multiple fields at once | 3.2 |
| **3.4** | `GET /api/workspace/{event_id}/activity-log` — filterable audit trail from FieldChange events | 0.4 |
| **3.5** | `GET /api/workspace/{event_id}/source-documents` — list uploaded/emailed docs with Blob URLs | — |
| **3.6** | Lifecycle transition: when all fields approved → auto-transition to `approved` state | 0.7 |

### Frontend tasks

| Task | Description |
|------|-------------|
| **3.7** | Workspace layout: 3-zone split (agenda sidebar + fields + context panel) |
| **3.8** | Agenda sidebar component with event status indicators |
| **3.9** | Field panel: sections with roll-up stats, collapsible, progressive disclosure |
| **3.10** | FieldRow component: customer value, current value (editable), badges, status, note |
| **3.11** | Field actions: accept, edit, reject, flag (hover + keyboard) |
| **3.12** | "Show only items needing attention" filter |
| **3.13** | Context panel - Source Doc tab: document viewer with field-level highlights |
| **3.14** | Context panel - Activity Log tab: chronological feed with filters |
| **3.15** | Action bar: Approve Remaining, Request Changes, Generate Final BEO |
| **3.16** | Keyboard navigation: j/k/h/l/a/e/r/f shortcuts |

### Deliverable
- CS can open a submitted BEO in the workspace
- CS can review every field, approve/edit/reject with notes
- Source documents visible alongside
- Activity log shows all actions
- Bulk approve works
- Keyboard-driven workflow for power users

---

## Phase 4: Communication — Email Thread & Compose (Weeks 9–10)

### Goal
CS can see all email communication and compose/reply from within the workspace.

### Backend tasks

| Task | Description | Depends on |
|------|-------------|-----------|
| **4.1** | Enhance email matching: multi-signal (thread ID, sender, subject, AI) | — |
| **4.2** | `POST /api/workspace/{event_id}/compose-email` — send via Graph, log in thread | — |
| **4.3** | `GET /api/workspace/{event_id}/email-thread` — threaded conversation (enhance existing) | — |
| **4.4** | "Apply changes from email" — AI parse email → suggest field updates | — |
| **4.5** | Email templates CRUD: `GET/POST/PATCH /api/email-templates/` | — |
| **4.6** | "Request Changes" action: compose email with flagged fields, transition state | 0.7 |

### Frontend tasks

| Task | Description |
|------|-------------|
| **4.7** | Context panel - Email Thread tab: conversation view (threaded, latest first) |
| **4.8** | Inline compose: to, subject, body, template selector, attach files |
| **4.9** | "Apply changes" UI: parsed suggestions from email → one-click apply per field |
| **4.10** | "Request Changes from Customer" flow: auto-compose with flagged fields |
| **4.11** | Email notifications in admin (new email received indicator) |

### Deliverable
- Full email conversation visible in workspace
- CS can compose and send emails from workspace
- AI suggests field changes from email content
- Request Changes sends structured email to customer
- Email templates reduce manual writing

---

## Phase 5: Finalization — E-sign & Delphi Push (Weeks 11–12)

### Goal
Complete the end-to-end flow: generate final BEO, customer signs, push to Delphi.

### Backend tasks

| Task | Description | Depends on |
|------|-------------|-----------|
| **5.1** | BEO document renderer: hotel-branded HTML + PDF (enhance `beo_renderer`) | — |
| **5.2** | `POST /api/workspace/{event_id}/generate-final-beo` — render + store + transition to `signing` | 5.1, 0.7 |
| **5.3** | `GET /api/portal/{token}/final-beo/{event_id}` — customer view of final BEO | 5.1 |
| **5.4** | Create `ConfServSignature` model + `POST /api/portal/{token}/e-sign/{event_id}` | — |
| **5.5** | Signature verification: hash BEO content, store alongside signature | 5.4 |
| **5.6** | Portal read-only enforcement after signing | 5.4, 0.7 |
| **5.7** | Delphi push service: map portal fields → Delphi API objects, async job with retry | — |
| **5.8** | `POST /api/workspace/{event_id}/push-to-delphi` — validate + queue push | 5.7, 0.7 |
| **5.9** | Push status tracking: queued → pushing → success/failed | 5.7 |
| **5.10** | Staleness detection job (daily): compare portal vs Delphi post-push | — |

### Frontend tasks

| Task | Description |
|------|-------------|
| **5.11** | "Generate Final BEO" button + preview modal in workspace |
| **5.12** | Customer e-sign page: BEO document + change summary + signature pad + confirm |
| **5.13** | Post-sign read-only portal state |
| **5.14** | "Submit to Delphi" flow: validation → preview → confirm → progress indicator |
| **5.15** | Push status indicators (pushing, success, failed) |
| **5.16** | Staleness badge on pushed BEOs |

### Deliverable
- CS generates final BEO document
- Customer reviews, sees changes summary, signs electronically
- Portal locks after signing
- CS pushes to Delphi with validation and retry
- Staleness detection flags external Delphi changes

---

## Phase 6: Polish — Versions, Comparison, Enhancements (Weeks 13–14)

### Goal
Add the accountability and history features that make the system trustworthy.

### Backend tasks

| Task | Description | Depends on |
|------|-------------|-----------|
| **6.1** | Version snapshot service: create snapshots at key transitions | 0.4 |
| **6.2** | `GET /api/workspace/{event_id}/versions` — list with metadata | 6.1 |
| **6.3** | `GET /api/workspace/{event_id}/version-diff/{v1}/{v2}` — field-level diff | 6.1 |
| **6.4** | `GET /api/workspace/{event_id}/comparison` — 3-column (asked/changed/final) | 0.4 |
| **6.5** | Export endpoints: comparison CSV/PDF, activity log CSV | 6.4 |
| **6.6** | Customer "changes requested" re-entry: specific fields highlighted | — |

### Frontend tasks

| Task | Description |
|------|-------------|
| **6.7** | Context panel - Versions tab: version list + inline diffs |
| **6.8** | Context panel - Comparison tab: interactive 3-column view with filters |
| **6.9** | Export buttons (PDF/CSV) on comparison and activity log |
| **6.10** | Customer re-entry flow: highlighted fields that need attention |
| **6.11** | Dark mode verification across all screens |
| **6.12** | Empty states and error states for all views |
| **6.13** | Loading/skeleton states for async operations |

### Deliverable
- Full version history with diffs
- 3-column comparison view
- Export to PDF/CSV
- Dark mode working
- Empty/error/loading states polished

---

## Phase 7: Production Hardening (Week 15)

### Tasks

| Task | Description |
|------|-------------|
| **7.1** | End-to-end tests: full flow from Delphi contract → portal submit → CS review → e-sign → Delphi push |
| **7.2** | Load testing: 50 concurrent CS users, 200 concurrent portal users |
| **7.3** | Security audit: token validation, rate limiting, CSRF, input sanitization |
| **7.4** | Error monitoring setup (Sentry or equivalent) |
| **7.5** | Deployment pipeline validation (Azure Pipelines) |
| **7.6** | Documentation: API docs (Ninja auto-generates), deployment runbook, CS user guide |
| **7.7** | Property onboarding: first hotel's branding, Delphi catalog, email templates |
| **7.8** | UAT with CS team at pilot property |

---

## Dependencies & parallelization

### What can run in parallel (if 2+ devs)

```
Dev A (Backend):           Dev B (Frontend):
─────────────────          ──────────────────
Phase 0 (models)     →     Phase 0 (tokens, routing)
Phase 1 (APIs)       →     Phase 1 (dashboard UI)
Phase 2 (APIs)       →     Phase 2 (portal UI)
Phase 3 (APIs)       →     Phase 3 (workspace UI)
Phase 4 (email)      →     Phase 4 (email UI)
Phase 5 (e-sign/push)→     Phase 5 (e-sign/push UI)
```

With 2 devs in parallel, timeline compresses to **~10 weeks**.

### External dependencies (blocking)

| Dependency | Blocks | Owner | Status |
|-----------|--------|-------|--------|
| Delphi sandbox credentials | Phase 1 (contract sync) | DevOps/IT | Not started |
| Graph production credentials | Phase 4 (email) | DevOps/IT | Not started |
| Azure Repos force-push or PR flow | All git operations | Admin | Blocked (TF401027) |
| Hotel BEO template (PDF format) | Phase 5 (BEO render) | Property team | Not asked yet |
| E-sign legal requirements | Phase 5 (signature) | Legal/compliance | Not asked yet |
| Pilot property selection | Phase 7 (UAT) | Barath | Not decided |

---

## Risk mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Delphi API unstable/slow | Phases 1, 5 | Build with mock Delphi service first; swap to real when credentials arrive |
| E-sign legal complexity | Phase 5 | Start with simple canvas signature; upgrade to DocuSign/Adobe later if needed |
| Hotel BEO format unknown | Phase 5 | Start with clean generic format; customize per property later |
| Multi-event cardinality unclear | Phase 2, 3 | Default to 1:1 (one event = one BEO); add grouping as enhancement |
| Team bandwidth | All | Priority is phases 0–3 (core path); phases 4–6 can defer |

---

## Success criteria per phase

| Phase | Success = |
|-------|-----------|
| 0 | Models migrated, state machine tested, frontend scaffolded |
| 1 | CS can see 3 buckets and initiate a real portal link that works |
| 2 | Customer can open link, fill form, submit — CS sees it arrive |
| 3 | CS can review every field and approve — lifecycle transitions correctly |
| 4 | Full email thread visible, CS can compose and send from workspace |
| 5 | Customer can sign, CS can push to Delphi — end-to-end complete |
| 6 | Audit trail complete, comparison view works, exports available |
| 7 | Live on one property with real users |

---

## Next immediate actions (this week)

1. **Share these documents with Kasun** — get design alignment on `05`, `06`, `07`
2. **Share with Barath** — confirm 3-bucket model, get answers to open questions
3. **Request Delphi sandbox credentials** — unblock Phase 1
4. **Request Azure Repos access fix** — unblock git workflow
5. **Begin Phase 0** — model additions and state machine (can start without external deps)
