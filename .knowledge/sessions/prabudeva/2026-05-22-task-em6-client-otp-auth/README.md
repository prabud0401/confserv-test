# EM-6 — Client OTP on existing session link

| Field | Value |
|-------|-------|
| **ID** | EM-6 |
| **Order** | **6** |
| **Owner** | **Hassan** |
| **Status** | **Complete** |
| **Parent** | [**P4**](../2026-05-22-parent-p4-email-identities/README.md) |

## Goal

Add **OTP verify** to existing client link flow — **do not** replace `session_link` / `/client/{token}` / `GET /portal/{session_token}`.

## Reuse

| Layer | Existing asset |
|-------|------------------|
| Job token | **`confserv_booking_job.session_link`** (uuid hex) |
| Public API | **`email_routes.get_portal_booking_public`** |
| Client FE | `/client/{token}` route |
| Email body | EM-1 merge `{otp_code}`, `{magic_link}` on **`email_initiate_client`** |
| OTP storage | Evaluate **`temporary_user`** before new table |
| Send | EM-4 **`initiate_booking_job`** generates OTP at send time |

## Depends on

EM-1 columns · EM-4 send path

## Use in a new chat

```
ConfServ EM-6 (Hassan) — OTP gate on existing session_link + portal route.
Read: .../2026-05-22-task-em6-client-otp-auth/README.md
Plan: .../PLAN.md § EM-6
```
