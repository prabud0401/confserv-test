# P4 Email identities — shipped session (2026-05-22)

| Field | Value |
|-------|-------|
| **Parent** | P4 — Email flows, identities & outbound comms |
| **Status** | **Complete** (code); live email depends on Logic App + deploy |
| **Repos** | `frontend.highgate_conference_services`, `backend.highgate_conference_services`, `.knowledge_confserv` |
| **Branches (session)** | `feat/staff-nav-layout-cleanup` (FE), `feat/remove-manage-jobs-permission` (BE) |

---

## EM-1 — Outbound email registry

- Migration: `2026-05-22_em1_outbound_email_registry.sql` — email columns on `confserv_notification_type` + 4 template seeds.
- BE: `compose_email_from_type()`, `notification_types_api.py`, channel guard (`in_app`-only types not used for email).
- FE: **Settings → Outbound emails** (separate from in-app Notifications tab); `SettingsOutboundEmailsPage.tsx`.

## EM-2 — Client contacts

- Migration: `2026-05-22_em2_user_kind_client_contacts.sql`, `2026-05-22_em2_clients_permission.sql`.
- `user_kind`: `staff_owner` | `client_contact` on `confserv_external_user`.
- FE: **MANAGE → Clients** (`/:prefix/clients`); permission `cs.clients`.
- Shared table: `ExternalUsersTableView.tsx` + `externalUserColumns.tsx`.

## EM-3 / EM-5 — Welcome emails

- `user/welcome_email.py` — real HTTP success check (no false positive on 4xx).
- EM-3: approve external user with `send_welcome` → `email_welcome_external_owner` or `email_welcome_client_contact`.
- EM-5: User Access add → `email_welcome_portal_user` (`user/api.py`).

## EM-4 — Initiate client email

- `POST /jobs/{id}/initiate` — `compose_email_from_type('email_initiate_client')`, custom body OTP merge, Logic App via `EmailHandler`.
- RBAC: `cs.bookings` (+ alts).
- Transaction: job status + session_link + OTP + email row after successful send only.
- FE: `InitiateModal.tsx` — real DB template, no fake toolbar; OTP indicator from template flags.

## EM-6 — OTP portal gate

- Migration: `2026-05-22_em6_otp_on_booking_job.sql`.
- `job/otp.py` — generate, verify, attempt limits, expiry.
- `GET /portal/{token}` → 202 when OTP required; `POST .../verify-otp`.

---

## UX / navigation (same session)

| Change | Detail |
|--------|--------|
| CS in main nav | **MANAGE → CS** at `/:prefix/user-approvals` (removed from Settings tabs) |
| Outbound emails | Settings sidebar item, not Notifications sub-tab |
| CS/Clients tables | Bookings-style tabs, filter bar, sort, pagination |
| Review breadcrumb | `{Property} / CS / {User name}` via `ExternalUserPageContext` |
| Review layout | Two-column; removed `← CS` link; removed `maxWidth: 560` |
| Role on approve | CS users: own role only; `manage.users`: any role |
| Property assign | Scoped to approver RBAC; portfolio-wide checkbox only for portfolio-wide approvers |

---

## Security hardening

| Issue | Fix |
|-------|-----|
| Empty property scope `[]` treated as no filter | `external_users_persistence.py` → `AND 1=0` |
| `/external-users/assignable` route order | Registered before `/{id}` |
| Approve property overflow | `_validate_approve_assignment()` |
| Reject non-pending | 400 + notification resolve |
| Initiate without bookings perm | `_require_bookings_access()` |
| CS frontend 403 on clients | `canViewClients()`; removed `workspace.manage` false match from approve check |

---

## Prod ops done this sprint

- EM-1, EM-2, EM-6 migrations applied on prod.
- `apply_confserv_table_view_ddl` on prod — fixed booking table columns “0 of 0”.

---

## Verify before calling “100% live”

1. Deploy latest FE + BE to prod.
2. Run 2-minute smoke test in `docs/cs-external-users-and-email.md`.
3. Confirm Logic App / `GRAPH_MAIL_FROM` / `FRONTEND_URL` env on prod K8s.

---

## Key file index

### Frontend

- `src/pages/admin/UserApprovalsPage.tsx`, `ClientsPage.tsx`
- `src/features/externalUsers/*`
- `src/components/shell/AppHeader.tsx`, `StaffLayout.tsx`
- `src/contexts/ExternalUserPageContext.tsx`
- `src/components/shared/InitiateModal.tsx`
- `src/features/settings/SettingsOutboundEmailsPage.tsx`
- `src/features/internal/users/portalPermissionCatalog.ts`

### Backend

- `user/external_users_api.py`, `external_users_persistence.py`, `welcome_email.py`
- `conference_services/booking_mirror/api/email_routes.py`
- `conference_services/booking_mirror/job/otp.py`
- `conference_services/booking_mirror/persistence/notification_types_persistence.py`

### Knowledge / SQL

- `database/migrations/2026-05-22_em*.sql`
- `docs/cs-external-users-and-email.md`
