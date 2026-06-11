# P4 — Email flows, identities & outbound comms

| Field | Value |
|-------|-------|
| **Parent ID** | **P4** |
| **Priority** | P0 (blocks initiate → client journey) |
| **Owner** | Prabudeva (+ Hassan EM-6) |
| **Status** | **Complete** (2026-05-22) |
| **Goal** | Extend existing template table, Settings UI, external-user approve flow, Initiate modal, and email API. |

**Plan:** [`PLAN.md`](./PLAN.md)  
**Shipped log:** [`../2026-05-22-p4-email-identities-shipped/SESSION.md`](../2026-05-22-p4-email-identities-shipped/SESSION.md)  
**Reference doc:** [`../../docs/cs-external-users-and-email.md`](../../docs/cs-external-users-and-email.md)

---

## Subtasks (all done)

| ID | Subtask | Status |
|----|---------|--------|
| **EM-1** | Outbound email registry + Settings **Outbound emails** | Complete |
| **EM-2** | `user_kind` + **Clients** page | Complete |
| **EM-3** | Welcome on external-user approve | Complete |
| **EM-4** | Initiate → template-driven send | Complete |
| **EM-5** | Staff welcome on User Access add | Complete |
| **EM-6** | OTP on `session_link` | Complete |

Session folders: [`EM-1`](../2026-05-22-task-em1-email-registry/README.md) … [`EM-6`](../2026-05-22-task-em6-client-otp-auth/README.md)

---

## Use in a new chat

```
ConfServ P4 is shipped. Read docs/cs-external-users-and-email.md for routes, APIs, migrations, smoke tests.
Session log: sessions/prabudeva/2026-05-22-p4-email-identities-shipped/SESSION.md
```
