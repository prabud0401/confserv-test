# P4 plan — Email flows, identities & outbound comms

**Date:** 2026-05-22  
**Owner:** Prabudeva (+ Hassan EM-6)  
**Parent:** [`README.md`](./README.md)

**Principle:** **Extend what exists** — same tables, Settings sections, shell layout, and component patterns. **No parallel greenfield UI.** New behaviour = new **type_key rows**, **columns**, or **thin wrapper components** cloned from existing templates.

---

## Reuse map (do not rebuild)

### Database (extend only)

| Existing table | Role in P4 | Action |
|----------------|------------|--------|
| **`confserv_notification_type`** | Template registry (title/message today) | **Extend** with email columns + `channel`; seed outbound `type_key`s — **do not** add `confserv_outbound_email_template` |
| **`confserv_booking_email`** | Sent email log (initiate already writes here) | **Use as-is** for all booking-scoped sends |
| **`confserv_external_user`** | Delphi owner directory + pending approve | **Add** `user_kind` (`staff_owner` \| `client_contact`) |
| **`confserv_notification`** | Bell inbox (owner pending today) | **Use as-is**; new notification type keys only |
| **`cs_portal_user_access`** | Approved SSO allow-list | **Use as-is** on approve |
| **`confserv_booking_job.session_link`** | Client magic link token (hex) | **Use as-is**; EM-6 adds OTP gate |
| **`temporary_user`** | Legacy client credential store | **Evaluate** for OTP (EM-6) before new table |

**DDL:** `projects/.knowledge_confserv/database/migrations/` → update `confserv_create_tables.sql` → apply dev → prod (`run_sql_file.py`).

### Backend (extend modules)

| Existing module | Action |
|-----------------|--------|
| `notification_types_persistence.py` — `render_template`, `compose_notification_from_type` | Add **`compose_email_from_type`** (subject + html + text) |
| `notification_types_api.py` | Extend PATCH/list for new email columns |
| `email_routes.py` — `initiate_booking_job`, `EmailHandler`, `_default_initiate_*` | Replace hardcoded defaults with **`compose_email_from_type(..., 'initiate_client')`** |
| `booking_pull_sync.py` / `external_user_sync.py` | Extend pull for `client_contact` (same upsert path) |
| `external_users` API | Add `user_kind` filter query param |

### Frontend — Settings section (same nav)

| Existing | Path | Action |
|----------|------|--------|
| **`StaffSettingsLayout`** | All settings pages | Wrap every new panel |
| **`settingsNav.ts`** → **Notifications** | `/:prefix/settings/notifications` | **Keep one nav item** — add second section inside page |
| **`SettingsNotificationsPage`** | `pages/settings/SettingsNotificationsPage.tsx` | Add tabs: **In-app alerts** \| **Outbound emails** |
| **`NotificationTypesSettingsPanel`** | `features/internal/users/NotificationTypesSettingsPanel.tsx` | **Template to clone** → extract shared `TemplateEditorCard`; in-app tab unchanged |
| **`EmailTemplatesSettingsPanel`** (new) | Same folder, same `cardStyle` / `inputStyle` | Outbound tab — edits email columns on same API |

**Permission:** existing **`manage.notifications`** — no new permission unless product asks.

### Frontend — Identity / approve (same patterns)

| Existing | Action |
|----------|--------|
| **`UserApprovalsSettingsPage`** + **`PendingExternalUsersList`** + **`ExternalUserReviewPanel`** | Keep for **`staff_owner`** — add `user_kind` filter to API call |
| **`ClientsPlannedPage`** (`plannedStaffPages.tsx`) | Replace Coming Soon with **`ClientsPage`** — **reuse list card layout** from `PendingExternalUsersList` |
| **`ExternalUserReviewPanel`** | **Clone pattern** → `ClientContactReviewPanel` on Clients route (or shared panel + `userKind` prop) |
| **`UserPropertyAssignment`** | Reuse on approve dialogs |
| **`NotificationBellPanel`** | No change — new types appear automatically |

**Settings route for staff:** `/:prefix/settings/user-approvals` (unchanged)  
**MANAGE route for clients:** `/:prefix/clients` (permission `cs.clients` already seeded)

### Frontend — Initiate & users

| Existing | Action |
|----------|--------|
| **`InitiateModal`** + **`InitiatePortalLinkContext`** | Load subject/body from **`GET notification-types/initiate_client`** (or preview API); remove hardcoded `defaultSubject` / `defaultBody` when template active |
| **`UserManager`** via **`SettingsUsersPage`** | After create → send `welcome_staff` via BE hook (checkbox, default on) |
| **`BookingJobActionCell`** / **`BookingWorkspace`** | No change — already call `openInitiatePortalLink` |

### Send pipeline (single path)

```
type_key → compose_email_from_type (DB)
         → EmailHandler.send_email (existing)
         → insert_email → confserv_booking_email (when job-scoped)
```

---

## Why this epic

Barath’s path: **initiate → client link → upload**, **approved identities** (owner + client), **welcome emails** — all **editable in Settings** without new hard-coded copy.

**Already shipped (keep):**

| Item | Reference |
|------|-----------|
| Owner Delphi pull + pending + bell | [`2026-05-21-external-users-notifications/PLAN.md`](../2026-05-21-external-users-notifications/PLAN.md) |
| Initiate modal + send endpoint | [`2026-05-21_initiate-modal-in-place`](../2026-05-21_initiate-modal-in-place/SESSION.md), `email_routes.py` |
| Notification template admin UI | `NotificationTypesSettingsPanel`, migration `2026-05-21_notification_types_permissions.sql` |

---

## EM-1 — Extend notification type registry for outbound email

### 1a — Inventory (seed rows, same table)

Add **`type_key`** rows with `channel = 'email'` (new column):

| type_key | Trigger | Uses existing send hook |
|----------|---------|-------------------------|
| `email_initiate_client` | Initiate on booking job | `POST /jobs/{id}/initiate` |
| `email_welcome_staff` | User create in UserManager | User create API |
| `email_welcome_external_owner` | Approve staff owner | External user approve API |
| `email_welcome_client_contact` | Approve client contact | Client approve API |

In-app keys (`user_pending_review`, etc.) stay `channel = 'in_app'`.

### 1b — Migration (extend `confserv_notification_type`, not new table)

Add columns:

| Column | Purpose |
|--------|---------|
| `channel` | `in_app` \| `email` \| `both` |
| `subject_template` | Email subject merge fields |
| `body_html_template` | HTML body |
| `body_text_template` | Plain-text fallback |
| `reply_to` | Optional |
| `requires_session_link` | Merge `{portal_url}` / `{magic_link}` |
| `requires_otp` | EM-6 — merge `{otp_code}` |

Backfill existing rows → `channel = 'in_app'`.

### 1c — Backend

Extend **`notification_types_persistence.py`**:

- `compose_email_from_type(cs, type_key, **ctx) → (subject, body_html, body_text)`
- Reuse **`render_template`** for all placeholders

Extend **`notification_types_api.py`** PATCH allowed fields.

Optional: `GET /notification-types/{type_key}/preview?booking_id=` for Initiate modal.

### 1d — Frontend (clone existing panel)

1. Refactor **`NotificationTypesSettingsPanel`** → extract **`TemplateEditorCard`** (shared styles already inline).  
2. **`SettingsNotificationsPage`**: tabs **In-app** (existing panel) \| **Outbound emails** (new panel, same card UX).  
3. **No new settings nav item.**

---

## EM-2 — Client contacts (extend external user + Clients section)

### 2a — DB

Migration on **`confserv_external_user`**:

- `user_kind` — `staff_owner` (default) \| `client_contact`

Delphi pull (existing sync): booking **`booking_contact_email`** → upsert `user_kind=client_contact`, `approval_status=pending`.

### 2b — Notifications

Seed **`confserv_notification_type`**: `client_pending_review`, `client_email_missing` (`channel=in_app`).

Bell uses existing **`NotificationBellPanel`** + **`compose_notification_from_type`**.

### 2c — UI (reuse components)

| Staff owner (today) | Client contact (new) |
|---------------------|------------------------|
| Settings → **User approvals** | MANAGE → **Clients** (`ClientsPlannedPage` → real page) |
| `PendingExternalUsersList` | Same list component, `user_kind=client_contact` filter |
| `ExternalUserReviewPanel` | Reuse with `userKind` prop or thin wrapper |

**Do not** duplicate approve API shape — extend `GET /user/external-users?user_kind=&status=`.

---

## EM-3 — Welcome email (wire EM-1 into existing approve/create hooks)

| Event | type_key | Hook (existing component) |
|-------|----------|---------------------------|
| Approve staff owner | `email_welcome_external_owner` | **`ExternalUserReviewPanel`** approve success |
| Approve client | `email_welcome_client_contact` | Client approve panel success |
| Staff SSO user added | `email_welcome_staff` | **`UserManager`** create success (EM-5) |

Send via **`compose_email_from_type`** + **`EmailHandler`**.  
Respect **`receive_emails`** on `cs_portal_user_access`.  
Log to **`confserv_booking_email`** only when job/booking context exists.

---

## EM-4 — Initiate email (wire EM-1 into existing Initiate flow)

**Do not** build new modal — extend **`InitiateModal`**:

1. On open → fetch **`email_initiate_client`** template → prefill subject/body (fallback to current `defaultSubject` / `defaultBody` if disabled).  
2. On send → existing **`useInitiateBookingJobMutation`** → backend **`initiate_booking_job`** uses **`compose_email_from_type`** instead of `_default_initiate_body`.  
3. **`session_link`** + **`confserv_booking_email`** insert — unchanged.

Template picker dropdown in modal can map to future type_keys (same UX as today’s `template` state).

---

## EM-5 — Staff welcome (UserManager hook)

Extend **`UserManager`** (already on **`SettingsUsersPage`** / `/:prefix/settings/users`):

- Checkbox **Send welcome email** (default on)  
- On success → BE sends **`email_welcome_staff`**

Same Settings shell, same user form — no new page.

---

## EM-6 — Client OTP / token auth *(Hassan)*

**Extend existing link flow** — do not replace:

| Exists today | EM-6 adds |
|--------------|-----------|
| `session_link` on job, `/client/{token}`, `GET /portal/{session_token}` | **OTP verify step** before portal payload |
| `_default_initiate_body` HTML link | `{otp_code}` + `{magic_link}` from template merge |
| **`temporary_user`** table | Store/validate OTP if no better fit |

**Hooks:** `compose_email_from_type` generates OTP; **`email_initiate_client`** template in Settings; Hassan owns verify endpoint + client landing guard.

---

## Component discipline

| Rule | Detail |
|------|--------|
| **Clone, don’t reinvent** | New FE files copy **`NotificationTypesSettingsPanel`** / **`PendingExternalUsersList`** structure |
| **One template table** | `confserv_notification_type` for in-app + email |
| **One send helper** | `compose_email_from_type` + `EmailHandler` |
| **Separate trigger components** | Initiate modal, approve panel, UserManager — each calls same send helper |
| **Settings** | Single **Notifications** page, two tabs |
| **DDL** | Migrations in knowledge `database/` only |

---

## Execution order

```
EM-1  extend notification_type + Settings tabs (clone panel)
  ├── EM-2  user_kind + Clients page (clone list/review)
  │     └── EM-3  welcome hooks on approve panels + UserManager
  ├── EM-4  InitiateModal + initiate_booking_job → template
  ├── EM-5  (same as EM-3 staff row — can ship with EM-3)
  └── EM-6  OTP on existing session_link (Hassan, parallel after EM-1 columns)
```

---

## Changelog

| Date | Note |
|------|------|
| 2026-05-22 | P4 epic + EM-1…EM-6 from product brief |
| 2026-05-22 | **Revise:** reuse `confserv_notification_type`, Settings Notifications page, NotificationTypesSettingsPanel pattern, external user + InitiateModal + email_routes — no new template table |
