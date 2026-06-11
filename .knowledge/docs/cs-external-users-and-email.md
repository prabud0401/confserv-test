# CS external users, client contacts & outbound email (P4)

**Status:** Shipped **2026-05-22** (code complete; deploy + smoke test required for live email delivery).  
**Parent:** `sessions/prabudeva/2026-05-22-parent-p4-email-identities/`  
**Session log:** `sessions/prabudeva/2026-05-22-p4-email-identities-shipped/SESSION.md`

---

## Summary

P4 extends the existing **`confserv_notification_type`** registry (no new email table) to cover:

| ID | Feature | Status |
|----|---------|--------|
| **EM-1** | Outbound email registry + Settings **Outbound emails** page | Done |
| **EM-2** | `user_kind` on external users + **Clients** list (`cs.clients`) | Done |
| **EM-3** | Welcome email on external-user approve | Done |
| **EM-4** | Initiate portal link → DB template + Logic App send | Done |
| **EM-5** | Welcome email on User Access add | Done |
| **EM-6** | OTP gate on client portal (`session_link`) | Done |

Plus **UX + security hardening** (2026-05-22): CS review layout, breadcrumb with user name, role/property scoping for CS approvers, property-scope data leak fix, transactional initiate flow.

---

## Staff routes (browser)

| Page | Route | Permission | Notes |
|------|-------|------------|-------|
| **CS** (Delphi staff approvals) | `/:prefix/user-approvals` | `cs.user_approvals` | Main sidebar **MANAGE → CS** |
| CS detail | `/:prefix/user-approvals/:id` | same | Breadcrumb: `{Property} / CS / {Display name}` |
| **Clients** | `/:prefix/clients` | `cs.clients` | Main sidebar **MANAGE → Clients** |
| Client detail | `/:prefix/clients/:id` | same | Pending contacts only (read-only approve UI for non-approvers) |
| **Outbound emails** | `/:prefix/settings/outbound-emails` | `manage.notifications` | Settings sidebar (not under Notifications tab) |
| In-app notification types | `/:prefix/settings/notifications` | `manage.notifications` | In-app templates only |
| Legacy | `/:prefix/settings/user-approvals` | — | Redirects to `/user-approvals` |

**Deprecated:** User approvals under Settings tabs — moved to main nav.

---

## CS review UI (2026-05-22)

- **Header:** `Hotel {Property} / CS / Amanda Cable` — no “Review” label; no `← CS` back link (use breadcrumb).
- **Layout:** Two-column grid — user fields left, **Portal access on approve** right (full width, no 560px waste).
- **Role:** CS approvers without `manage.users` see **their own role only** (read-only). Platform admins can pick any role. Backend enforces on approve.
- **Properties:** **Available** drag list = approver’s RBAC scope only. Portfolio-wide approvers see full catalogue (or sidebar-filtered subset). Non–portfolio-wide see assigned properties only.
- **Portfolio-wide checkbox:** Only shown when approver has `portfolio_wide` on their profile.

**Key frontend files**

| File | Purpose |
|------|---------|
| `ExternalUsersTableView.tsx` | Shared table (bookings-style tabs, filter, sort, pagination) |
| `ExternalUserReviewPanel.tsx` | Detail + approve form |
| `externalUserColumns.tsx` | Column defs |
| `useAccessiblePortalProperties.ts` | Property catalogue scoped to approver |
| `useExternalUserPropertyScope.ts` | API `property_id` filter |
| `ExternalUserPageContext.tsx` | Breadcrumb display name for header |
| `ClientsPage.tsx` / `UserApprovalsPage.tsx` | List + detail routes |

---

## Backend APIs

Base: `/api/user/` (Ninja, JWT auth unless noted).

| Method | Path | Permission | Notes |
|--------|------|------------|-------|
| GET | `/external-users` | `cs.user_approvals` or `cs.clients` (by `user_kind`) | `property_ids` scope: `None` = all, `[]` = none |
| GET | `/external-users/assignable` | `cs.user_approvals` | **Must be registered before** `/{id}` route |
| GET | `/external-users/{id}` | read per `user_kind` | 404 if outside property scope |
| PATCH | `/external-users/{id}` | `cs.user_approvals` | |
| POST | `/external-users/{id}/approve` | `cs.user_approvals` | Role locked to approver’s role unless `manage.users` |
| POST | `/external-users/{id}/reject` | `cs.user_approvals` | Pending only; resolves notifications |

Booking email (base `/api/booking-events/`):

| Method | Path | Permission | Notes |
|--------|------|------------|-------|
| POST | `/jobs/{id}/initiate` | `cs.bookings` | Template `email_initiate_client`; OTP optional; transactional DB update after send |
| GET | `/portal/{token}` | public | Returns 202 + OTP required when gate active |
| POST | `/portal/{token}/verify-otp` | public | Max 5 attempts; expiry 15 min |

Welcome email: `user/welcome_email.py` — `send_welcome_email()` on approve (EM-3) and User Access add (EM-5).

---

## Email template keys (`confserv_notification_type`)

| `type_key` | Channel | Use |
|------------|---------|-----|
| `email_initiate_client` | email | Initiate portal link (EM-4); `{portal_url}`, `{otp_code}`, booking placeholders |
| `email_welcome_external_owner` | email | Welcome on approve — Delphi staff owner (EM-3) |
| `email_welcome_client_contact` | email | Welcome on approve — client contact (EM-3) |
| `email_welcome_portal_user` | email | Welcome on User Access add (EM-5) |

**Compose helper:** `compose_email_from_type()` in `notification_types_persistence.py` — skips templates with `channel = in_app` only.

**Admin UI:** Settings → **Outbound emails** (`SettingsOutboundEmailsPage.tsx`).

---

## OTP (EM-6)

Columns on **`confserv_booking_job`:** `otp_code`, `otp_expires_at`, `otp_attempts`, `otp_verified`.

- Enabled when `email_initiate_client.requires_otp = 1` and type is enabled.
- Wrong code increments attempts; expiry does not.
- Custom initiate body gets OTP block appended if `{otp_code}` missing.
- Portal fails closed when OTP required but not verified.

---

## Database migrations (apply dev + prod)

See `database/migrations/README.md`:

1. `2026-05-22_em1_outbound_email_registry.sql`
2. `2026-05-22_em2_user_kind_client_contacts.sql`
3. `2026-05-22_em2_clients_permission.sql`
4. `2026-05-22_em6_otp_on_booking_job.sql`

After deploy, also run on prod if column editor was empty:

```bash
python manage.py apply_confserv_table_view_ddl
```

---

## Smoke test checklist

1. **Initiate** — Bookings → Initiate Portal Link → email received; job **INITIATED**; optional OTP on portal.
2. **CS approve** — `/user-approvals` → pending user → approve with properties → welcome email if checked.
3. **Clients** — `/clients` list loads; CS user sees scoped properties only.
4. **Outbound emails** — Settings → Outbound emails → `email_initiate_client` enabled with subject/body.
5. **RBAC** — CS user cannot assign `admin` role; cannot see all properties unless portfolio-wide.

---

## Related

| Doc | Topic |
|-----|-------|
| `docs/cs-staff-portal-routes.md` | Route model + sidebar |
| `docs/portal-access-catalogue.md` | Permission keys |
| `database/README.md` | DDL + migration order |
| `sessions/prabudeva/2026-05-22-p4-email-identities-shipped/SESSION.md` | Full change list + file paths |
