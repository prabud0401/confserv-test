# EM-2 — Client contacts (extend external user + Clients)

| Field | Value |
|-------|-------|
| **ID** | EM-2 |
| **Order** | **2** |
| **Owner** | Prabudeva |
| **Status** | **Complete** |
| **Parent** | [**P4**](../2026-05-22-parent-p4-email-identities/README.md) |

## Goal

Delphi **client contact** on booking → same **`confserv_external_user`** table with **`user_kind=client_contact`** → approve via **MANAGE → Clients** (replace Coming Soon).

## Reuse

| Layer | Existing asset |
|-------|------------------|
| SQL | **`confserv_external_user`**, **`confserv_notification`**, `booking_contact_email` on mirror |
| Pull | `external_user_sync.py` / owner pull path — extend only |
| Staff approve | **`UserApprovalsSettingsPage`**, **`PendingExternalUsersList`**, **`ExternalUserReviewPanel`** (`staff_owner`) |
| Client approve | **`ClientsPlannedPage`** → **`ClientsPage`** — clone list/review pattern |
| Bell | **`NotificationBellPanel`** + new in-app type keys |

## Depends on

EM-1 optional for notification copy; migration can parallel EM-1

## Use in a new chat

```
ConfServ EM-2 — user_kind + Clients page cloning PendingExternalUsersList / ExternalUserReviewPanel.
Read: .../2026-05-22-task-em2-client-contacts/README.md
```
