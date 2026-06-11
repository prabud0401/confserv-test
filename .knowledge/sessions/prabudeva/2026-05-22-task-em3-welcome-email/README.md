# EM-3 — Welcome email on approve

| Field | Value |
|-------|-------|
| **ID** | EM-3 |
| **Order** | **3** |
| **Owner** | Prabudeva |
| **Status** | **Complete** |
| **Parent** | [**P4**](../2026-05-22-parent-p4-email-identities/README.md) |

## Goal

Wire **`compose_email_from_type`** into existing **approve success** handlers — no new pages.

## Reuse

| Trigger | Component | type_key |
|---------|-----------|----------|
| Approve staff owner | **`ExternalUserReviewPanel`** | `email_welcome_external_owner` |
| Approve client | Client review panel (EM-2) | `email_welcome_client_contact` |
| Send | **`EmailHandler`** + EM-1 templates | |

## Depends on

EM-1 ✅ · EM-2 ✅ (client row)

## Use in a new chat

```
ConfServ EM-3 — welcome email hooks on ExternalUserReviewPanel approve.
Read: .../2026-05-22-task-em3-welcome-email/README.md
```
