# EM-5 — Staff welcome on user create

| Field | Value |
|-------|-------|
| **ID** | EM-5 |
| **Order** | **5** |
| **Owner** | Prabudeva |
| **Status** | **Complete** |
| **Parent** | [**P4**](../2026-05-22-parent-p4-email-identities/README.md) |

## Goal

New user in **`UserManager`** (`/:prefix/settings/users`) → optional **`email_welcome_staff`** send.

## Reuse

| Layer | Existing asset |
|-------|------------------|
| FE | **`UserManager`**, **`SettingsUsersPage`**, **`StaffSettingsLayout`** |
| BE | User create API + **`compose_email_from_type`** + **`EmailHandler`** |
| Template | EM-1 `email_welcome_staff` row |

## Depends on

EM-1 ✅ (often shipped with EM-3)

## Use in a new chat

```
ConfServ EM-5 — UserManager welcome email checkbox using email_welcome_staff template.
Read: .../2026-05-22-task-em5-staff-welcome-email/README.md
```
