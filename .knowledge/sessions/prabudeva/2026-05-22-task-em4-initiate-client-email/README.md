# EM-4 — Initiate email via template registry

| Field | Value |
|-------|-------|
| **ID** | EM-4 |
| **Order** | **4** |
| **Owner** | Prabudeva |
| **Status** | **Complete** |
| **Parent** | [**P4**](../2026-05-22-parent-p4-email-identities/README.md) |

## Goal

**Initiate** send uses **`email_initiate_client`** from DB — extend existing modal + API, do not replace.

## Reuse

| Layer | Existing asset |
|-------|------------------|
| FE | **`InitiateModal`**, **`InitiatePortalLinkContext`**, **`useInitiateBookingJobMutation`** |
| BE | **`email_routes.initiate_booking_job`**, **`EmailHandler`**, **`insert_email`** → **`confserv_booking_email`** |
| Template | EM-1 **`compose_email_from_type`** replaces `_default_initiate_body` / `_default_initiate_subject` |

## Depends on

EM-1 ✅ · EM-6 for OTP merge fields in production

## Use in a new chat

```
ConfServ EM-4 — wire InitiateModal + initiate_booking_job to email_initiate_client template.
Read: .../2026-05-22-task-em4-initiate-client-email/README.md
```
