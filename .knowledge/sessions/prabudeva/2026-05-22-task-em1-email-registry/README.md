# EM-1 — Extend notification type registry (outbound email)

| Field | Value |
|-------|-------|
| **ID** | EM-1 |
| **Order** | **1** |
| **Owner** | Prabudeva |
| **Status** | **Complete** |
| **Parent** | [**P4**](../2026-05-22-parent-p4-email-identities/README.md) |

## Goal

Manage **all outbound emails** in **`confserv_notification_type`** (extend table — **no new table**). Admin edits under **Settings → Notifications** (second tab), cloned from **`NotificationTypesSettingsPanel`**.

## Reuse (do not rebuild)

| Layer | Existing asset |
|-------|------------------|
| SQL | **`confserv_notification_type`** — add `channel`, `subject_template`, `body_html_template`, … |
| BE | `notification_types_persistence.py` — add `compose_email_from_type` beside `compose_notification_from_type` |
| BE API | `notification_types_api.py` |
| FE page | **`SettingsNotificationsPage`** + **`StaffSettingsLayout`** |
| FE panel | **`NotificationTypesSettingsPanel`** → extract **`TemplateEditorCard`**, add **Outbound emails** tab |
| Permission | **`manage.notifications`** (existing) |

## Blocks

EM-2 … EM-6

## Use in a new chat

```
ConfServ EM-1 — extend confserv_notification_type + clone NotificationTypesSettingsPanel for outbound tab.
Read: .../2026-05-22-task-em1-email-registry/README.md
Plan: .../PLAN.md § EM-1
```
