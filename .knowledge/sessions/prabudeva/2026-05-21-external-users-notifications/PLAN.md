# Plan — External users, booking assignment, notifications

**Date:** 2026-05-21  
**Owner:** Prabudeva  
**Relates to:** T1 `/cs/bookings`, User Access `/manage/users`, Delphi pull  
**Rule:** One phase at a time — separate components; do not break existing pull/login.

---

## Problem today

| Area | Today |
|------|--------|
| Delphi owner | Only `owning_user_name` (text) on `booking_mirror_booking` — no email, no FK |
| Portal users | `cs_portal_user_access` — manually added, approved SSO allow-list |
| Django `users` | Login identity — not auto-created from Delphi |
| `confserv_booking_job` | Status + session link — **no assignee FK** |
| Assign filter | Dropdown uses raw `owning_user_name` strings from mirror |
| Action column | 3rd icon (Assign) — **no handler** |
| Notifications | Bell UI only — **no table** |

---

## Design (two layers)

```
Delphi pull
    └── confserv_external_user  (directory: email, name, SF id, approval_status)
            ├── booking_mirror_booking.owning_external_user_id  (Delphi owner hint)
            └── confserv_booking_job.assigned_external_user_id   (CS assignment)

Admin approves pending user
    └── creates cs_portal_user_access (+ optional users row for SSO)

Notifications
    └── confserv_notification  (property-scoped, open/resolved)
```

**Do not** auto-create `cs_portal_user_access` on pull — only **pending** `confserv_external_user` rows.

---

## Phase 1 — Database (no app behavior change)

**Tables / columns**

### `confserv_external_user` (new)

| Column | Purpose |
|--------|---------|
| `external_user_id` PK | |
| `email` | Unique (nullable if Delphi has name only) |
| `display_name` | From Delphi `Name` |
| `first_name`, `last_name` | Optional split / future |
| `salesforce_user_id` | Delphi User Id |
| `approval_status` | `pending` \| `approved` \| `rejected` |
| `portal_user_access_id` | FK when approved → `cs_portal_user_access` |
| `source` | `delphi_pull` \| `manual` |
| `last_seen_at` | Updated each pull match |

### `booking_mirror_booking` (add)

| Column | Purpose |
|--------|---------|
| `owning_user_email` | Raw from Delphi |
| `owning_external_user_id` | FK nullable → `confserv_external_user` |

### `confserv_booking_job` (add)

| Column | Purpose |
|--------|---------|
| `assigned_external_user_id` | FK nullable — CS assignee (3rd icon + filter) |

### `confserv_notification` (new)

| Column | Purpose |
|--------|---------|
| `notification_id` PK | |
| `property_id` | FK → `confserv_property` (filter bell by hotel) |
| `mirror_booking_id` | Optional link |
| `external_user_id` | Optional link |
| `type` | `owner_email_missing` \| `owner_not_matched` \| `user_pending_review` \| `general` |
| `severity` | `info` \| `warning` \| `error` |
| `title`, `message` | |
| `status` | `open` \| `resolved` \| `dismissed` |
| `resolved_at`, `resolved_by_email` | |
| `created_at`, `updated_at` | |

**Deliverables:** `database/migrations/2026-05-21_external_users_notifications.sql`, update `confserv_create_tables.sql`, `confserv_dbdiagram.dbml`, apply dev + prod.

---

## Phase 2 — Delphi pull: owner email + upsert external user

1. Mirror spec: add `nihrm__OwningUser__r.Email` → `owning_user_email`
2. After booking upsert in `booking_pull_sync.py`:
   - If email → upsert `confserv_external_user` (pending), set `owning_external_user_id`
   - If name only, no email → still save booking; notification `owner_email_missing`
   - If email but no match logic fails → notification `owner_not_matched` (optional)
3. **Never block pull** if owner missing

**Deliverables:** `mirrored_field.py`, `booking_pull_sync.py`, small `external_user_sync.py` module.

---

## Phase 3 — Manage → User Access: Pending users tab

New components (separate files):

| Component | Path |
|-----------|------|
| `ExternalUsersReviewPanel.tsx` | List pending, edit email/name, Approve / Reject |
| `ExternalUserApproveDialog.tsx` | Role + properties → creates `cs_portal_user_access` |
| Tab in `UserManager.tsx` | Users \| Roles \| **Pending** |

**API:** `GET/POST/PATCH /user/external-users`, `POST .../approve`

---

## Phase 4 — CS bookings: assign + better filter

| Component | Path |
|-----------|------|
| `BookingAssignUserPopover.tsx` | 3rd icon opens popover — pick approved + pending external users |
| `BookingJobActionCell.tsx` | Wire Assign only (minimal change) |
| `CsBookingsAssigneeFilter.tsx` | Use `assigned_external_user_id` / display_name, not mirror text |
| API | `PATCH /jobs/{id}` add `assigned_external_user_id` |

---

## Phase 5 — Notifications bell

| Component | Path |
|-----------|------|
| `NotificationBellPanel.tsx` | Dropdown from header bell |
| `useNotificationsQuery` | Property-scoped, open count badge |
| API | `GET /notifications`, `PATCH .../resolve`, `PATCH .../dismiss` |

---

## Phase 6 — Polish (after T1 Barath sign-off)

- Re-run `CsBookingsAssigneeFilter` with merged owner + assignee sources
- Dedupe notifications on repeat pull
- Link approved external user to existing `users` row if email matches

---

## Order of execution (recommended)

```
P1 DB ──► P2 Pull ──► P3 Review UI ──► P4 Assign UI ──► P5 Bell ──► P6 Polish
              │              │
              └── notifications on pull errors
```

**T1 filters (done):** stage filter works; assignee filter upgrades in **P4**.

---

## What we are NOT doing in early phases

- Auto SSO invite emails
- Merging `confserv_external_user` into Django `users` on every pull
- Blocking Delphi pull when owner invalid

---

## Changelog

| Date | Note |
|------|------|
| 2026-05-21 | Initial plan |
| 2026-05-21 | **P1 done** — migration applied dev + prod |
| 2026-05-21 | **P2 done** — pull sync: `owning_user_email`, external user upsert, notifications on missing email / pending user |
| 2026-05-21 | **P3–P6 done** — APIs + isolated UI: Pending tab, assign popover, assignee filter, notification bell |
| 2026-05-22 | **Superseded for email + client role by P4** — see [`2026-05-22-parent-p4-email-identities/PLAN.md`](../2026-05-22-parent-p4-email-identities/PLAN.md) (EM-1…EM-6). Owner flow here remains valid; add `user_kind`, client pull, welcome + registry on top. |
