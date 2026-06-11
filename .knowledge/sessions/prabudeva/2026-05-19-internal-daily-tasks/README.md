# ConfServ task hierarchy (parent → subtask)

| Field | Value |
|-------|-------|
| **Owner** | prabudeva |
| **Status** | Active |
| **Sources** | [2026-05-19 internal](../../meetings/2026-05-19_conf-serv-internal-daily/) · … · [2026-05-28 internal](../../meetings/2026-05-28_conf-serv-internal-daily/agenda.md) · [2026-05-29 internal](../../meetings/2026-05-29_conf-serv-internal-daily/MEETING.md) |

**Base path:** `projects/.knowledge_confserv/sessions/prabudeva/`

Use **parent folders** for epic scope; open **subtask folders** for focused Cursor chats. Legacy IDs (**T1–T9**, **PROD-1**, **BUG-1**) unchanged for meeting notes.

---

## 🔴 Next up (updated 2026-06-04)

### Prabudeva — my tasks

| # | Task | Status | Blocked by / Notes |
|---|------|--------|-------------------|
| 1 | **Prod QA + Bardo catalog pull** (section order, Set, Ext/Int) | ⏳ Open | [SESSION](../2026-05-28-task-beo-sections-catalog-flags/SESSION.md#pre63-call-checklist) |
| 2 | **Add Ileana to portal** (staff explore access) — email sent ✅ | ✅ Done | — |
| 3 | **Check Delphi API** — event cutoff + guest room cutoff fields in sync? | ⏳ Now | — |
| 4 | **Bookings sort / columns / filters** | ✅ Prod confirmed | [SESSION](../2026-06-03-task-bookings-table-sort-columns-filters/SESSION.md) |
| 5 | **Miro journey map** — update flow with screenshots & 5-7 definite fields | ⏳ In Progress | This week (for Monday Adi session) |
| 6 | **Initiate email build** — wire template fields + Delphi merge codes into portal | 🔴 Blocked | Needs: Larissa template ① + Ileana merge ref ② + new Delphi fields ③ |
| 7 | **CAT-1** — ingest Setup Excel → mark inactive in Delphi | 🔴 Blocked | Needs: Larissa Setup Excel ④ |

### Waiting on — inbound from others

| # | What I need | From | Status | Unblocks |
|---|-------------|------|--------|----------|
| ① | **Updated intro email template** (portal link at top, yellow-highlighted fields) | **Larissa** | ⏳ This week | Task 6 above |
| ② | **Annotated merge field reference** (Larissa's contract + Delphi field codes) | **Ileana** | ⏳ After Larissa sends contract | Task 6 above |
| ③ | **New Delphi fields live** — event cutoff date + final guarantee date (+ Chatter notification) | **Ileana** | ⏳ This week | Task 6 above |
| ④ | **Setup Excel** (~1,800 Setup rows, col F Keep/Remove) | **Larissa** | ⏳ This week | CAT-1 / Task 7 above |
| ⑤ | **Miro customer journey draft** — step-by-step screens | **Barath** | ⏳ Before next client call | Task 5 + all future builds |
| ⑥ | **Next client call date confirmed** (~10 Jun TBC) | **Barath / Larissa** | ⏳ | Agenda locked |

### Barath direction (2026-06-03 — post-call)

> **Pause all feature work.** Map the customer journey step-by-step on Miro first. Only build what the mapped step requires. Do not jump ahead.

### P1 — workspace source panel *(from 2026-05-29 call)*

| # | Task | Owner | Depends on |
|---|------|-------|------------|
| **T5-SRC** | **Source panel** — display Excel/Word (iPlane-style iframe); PDF OK; step 1 before drag-drop to sections | Hassan | — |
| **T5-UX** | Rename/hide **Delphi mapping** → **Document sections**; simplify layout (source + extracted) | Prabudeva / Sasindu | T5-SRC |
| **T5-HL** | Highlight extracted fields on hover in source doc | Kasun | T5-SRC |

### P1 — catalog automation

| # | Task | Owner | Depends on |
|---|------|-------|------------|
| **CAT-1** | **Delphi inactive automation** — ingest Larissa Excel → mark **Remove** rows inactive in Delphi | Prabudeva | Larissa Excel |

### P2 — after Tue / next sprint

| # | Task | Owner |
|---|------|-------|
| 1 | **Customer step journey** + progress map; Guaranteed editable | Prabudeva |
| 2 | **Client portal polish** from Larissa feedback | Prabudeva |

---

## ✅ Closed (through 2026-05-28)

| Task | Notes |
|------|-------|
| **Section order + Set + CAT-2/CAT-3** (portal catalog config) | FE `459f50a` · BE `5e8d27f` · DDL dev+prod · [`SESSION`](../2026-05-28-task-beo-sections-catalog-flags/SESSION.md) |
| **Booking pull prod smoke** | Done |
| **Turnover email template** | Larissa / Barath — done |
| **Delphi Conf Service Event access** (≠ Amadeus) | Barath → Ileana — done |
| **Delphi list view** — Booking Events partial view (Ileana); **Bookings** tab view for portal columns — **pending** | [EMAIL-THREAD](../../meetings/2026-05-29_ileana-delphi-list-view/EMAIL-THREAD.md) |
| **T1 polish** — definite-first default tab | Done |
| **T5 cleanup** — PDF preview; source panel simplify | Partial — **T5-SRC** reopened (Excel/Word display) per [2026-05-29](../../meetings/2026-05-29_conf-serv-internal-daily/MEETING.md) |
| **PROD-1 E2E smoke** — initiate / workspace / client link | Done |
| **T7** — booking vs event labels | Done |
| Property bookings full pull | PRs 5502–5505; prod fixes 5513–5521 |
| Miro flow + Larissa 2026-05-26 session | VTT → [`MEETING.md`](../../meetings/2026-05-26_conf-serv-client-hotel-bardo/MEETING.md) |
| Bulk line-item clear + workspace UX | PRs 5500–5501 |
| Explore-only email + Excel to Larissa | [`EMAIL-THREAD`](../../meetings/2026-05-26_conf-serv-client-hotel-bardo/EMAIL-THREAD.md) |
| T1 arrival-date filter UX | Shipped with booking pull |
| Event mapper RTK fix | FE `85ac65b` |

---

## 🔴 Next up (post Larissa 2026-05-26 + Barath minutes) — *superseded by table above*

| # | Task | Priority | Owner | Session |
|---|------|----------|-------|---------|
| ~~1~~ | ~~Setup catalog Excel~~ → **CAT-1** automation + Larissa sheet | | | |
| 2 | **Section order** | **P0** | Prabudeva | Before Tue 2026-06-03 |
| 3 | **Set field** | **P0** | Prabudeva | Before Tue 2026-06-03 |
| ~~4~~ | ~~Show External / Internal~~ → **CAT-3** | | | |
| 5 | **Customer step journey** | P2 | Prabudeva | P3 |
| ~~6~~ | ~~Turnover email~~ | ✅ | | |
| ~~7~~ | ~~Booking pull prod smoke~~ | ✅ | | |
| ~~8~~ | ~~Delphi access~~ | ✅ | | |
| 9 | **Delphi list view** — **Bookings** tab (portal cols) | 🟡 | Ileana | [thread](../../meetings/2026-05-29_ileana-delphi-list-view/EMAIL-THREAD.md) — Events view partial only |
| 10 | **Next Larissa session** | **P0** | Barath / Prabudeva | [agenda](../../meetings/2026-06-03_conf-serv-client-hotel-bardo/agenda.md) |
| ~~10~~ | ~~Process Excel → inactive~~ → **CAT-1 / CAT-2 / CAT-3** | | | |

## ✅ Closed Tue–Wed 2026-05-26 / 27 — *merged into “Closed through 2026-05-28” above*

**Recently shipped (2026-05-25):** **T5 workspace + client extract demo’d** on Mon call · **T1/T10/Property** on main.

**Earlier closed:** **BUG-1**, **P4** EM-1…EM-6.

---

## Parent tasks (4 epics)

| Parent | Epic | Priority | Subtasks | Parent README |
|--------|------|----------|----------|---------------|
| **P1** | **Larissa / Hotel Bardo delivery** (initiation stage) | P0 | PROD-1, T10, T1, T7, T4 | [`2026-05-21-parent-p1-larissa-delivery`](../2026-05-21-parent-p1-larissa-delivery/README.md) |
| **P2** | **Delphi lifecycle & CS handoff** | P0 | T2, T3, T9 | [`2026-05-21-parent-p2-delphi-lifecycle`](../2026-05-21-parent-p2-delphi-lifecycle/README.md) |
| **P3** | **Extraction & event workspace** | P1 | T5, T6, T8 | [`2026-05-21-parent-p3-extraction-workspace`](../2026-05-21-parent-p3-extraction-workspace/README.md) |
| **P4** | **Email flows, identities & outbound comms** | P0 | EM-1 … EM-6 ✅ | [`2026-05-22-parent-p4-email-identities`](../2026-05-22-parent-p4-email-identities/README.md) |

---

## Subtask map (all sessions)

### P1 — Larissa delivery

| ID | Subtask | Owner | Session |
|----|---------|-------|---------|
| PROD-1 | Prod deployment | Kasun / Prabudeva | [`2026-05-21-task-prod-deploy`](../2026-05-21-task-prod-deploy/README.md) |
| **T10** | Delphi sync + Property pulls | Prabudeva | [`2026-05-23-task-t10-delphi-sync-management`](../2026-05-23-task-t10-delphi-sync-management/README.md) — **Partial ✅** (Phase 2 optional) |
| T1 | Admin booking list + Sales filters | Prabudeva | [`2026-05-19-task-01-admin-booking-list`](../2026-05-19-task-01-admin-booking-list/README.md) — **Complete** |
| T7 | Booking vs event terminology | Kasun / Sasindu | [`2026-05-19-task-08-booking-event-terms`](../2026-05-19-task-08-booking-event-terms/README.md) |
| T4 | Larissa onboarding pack | Prabudeva | [`2026-05-19-task-04-larissa-onboarding-pack`](../2026-05-19-task-04-larissa-onboarding-pack/README.md) |

### P2 — Delphi lifecycle

| ID | Subtask | Owner | Session |
|----|---------|-------|---------|
| T2 | Lifecycle doc + inbox filter | Prabudeva | [`2026-05-19-task-02-delphi-lifecycle`](../2026-05-19-task-02-delphi-lifecycle/README.md) |
| T3 | Email trigger (Ileana/Eliana) | Barath / Prabudeva | [`2026-05-19-task-03-delphi-email-trigger`](../2026-05-19-task-03-delphi-email-trigger/README.md) |
| T9 | Delphi booking walkthrough | Team | [`2026-05-19-task-11-delphi-booking-walkthrough`](../2026-05-19-task-11-delphi-booking-walkthrough/README.md) |

### P3 — Extraction workspace

| ID | Subtask | Owner | Session |
|----|---------|-------|---------|
| T5 | Event workspace + extraction + source DnD (staff ✅ → client next) | Prabudeva / Sasindu | [`2026-05-19-task-05-side-by-side-preview`](../2026-05-19-task-05-side-by-side-preview/README.md) — **Staff + extraction shipped** [`SESSION`](../2026-05-25-t5-event-workspace-shipped/SESSION.md) · **bulk clear lines** [`2026-05-26-task-event-line-items-clear-delete`](../2026-05-26-task-event-line-items-clear-delete/README.md) |
| T6 | Catalog label cleanup | Prabudeva / Sasindu | [`2026-05-19-task-06-delphi-label-cleanup`](../2026-05-19-task-06-delphi-label-cleanup/README.md) |
| T8 | Multi-event BEO grouping | Prabudeva | [`2026-05-19-task-09-multi-event-beo`](../2026-05-19-task-09-multi-event-beo/README.md) |

### P4 — Email, identities & outbound comms

| ID | Subtask | Owner | Session |
|----|---------|-------|---------|
| EM-1 | Outbound email registry (Settings + SQL) | Prabudeva | [`2026-05-22-task-em1-email-registry`](../2026-05-22-task-em1-email-registry/README.md) |
| EM-2 | Client contacts from Delphi + Clients page | Prabudeva | [`2026-05-22-task-em2-client-contacts`](../2026-05-22-task-em2-client-contacts/README.md) |
| EM-3 | Welcome email on approve (combines 1+2) | Prabudeva | [`2026-05-22-task-em3-welcome-email`](../2026-05-22-task-em3-welcome-email/README.md) |
| EM-4 | Initiate booking → client email | Prabudeva | [`2026-05-22-task-em4-initiate-client-email`](../2026-05-22-task-em4-initiate-client-email/README.md) |
| EM-5 | Staff welcome — super-user add user | Prabudeva | [`2026-05-22-task-em5-staff-welcome-email`](../2026-05-22-task-em5-staff-welcome-email/README.md) |
| EM-6 | Client OTP / token auth (initiate link) | Hassan | [`2026-05-22-task-em6-client-otp-auth`](../2026-05-22-task-em6-client-otp-auth/README.md) |

---

## Dependency overview

```
P1 (ship Larissa)
  PROD-1 ✅ ──► T1 ✅ ──► T4 ✅
  T7 ──► optional list labels

P2 (lifecycle)     P3 (extraction — after P1 initiation)
  T3 ──► T2           T8 ──► T5 ◄── T6
  T9 ──► T2           DB review (Kasun) ──► T5

P4 (email + identities) ✅ — shipped EM-1 → EM-6 (2026-05-22)
  EM-1 registry ──► EM-2 clients ──► EM-3 welcome
                ├── EM-4 initiate email ◄── EM-6 OTP (Hassan)
                └── EM-5 staff welcome
  Extends: 2026-05-21 external-users-notifications (owner pull)

P2 inbox filter ──► T1 list (status columns)
```

---

## What merged into parents (2026-05-21)

| Former standalone | Now under |
|-------------------|-----------|
| PROD-1 | **P1** (was separate ops row) |
| T1 + T4 + T7 | **P1** — one delivery epic |
| T2 + T3 + T9 | **P2** — lifecycle & handoff |
| T5 + T6 + T8 | **P3** — extraction workspace |

Subtask **folders unchanged** — existing chat links still work.

---

## Coming tasks *(updated from Mon 2026-05-25 call)*

| When | Tasks |
|------|-------|
| **Now (cleanup)** | T5 cleanup: PDF preview, source panel simplify · T1 definite-first + arrival filter |
| **This week** | Prod deploy + smoke · Larissa Tuesday session · client portal adjust from Larissa |
| **After Larissa** | Client portal polish · prod pilot initiate · K8 bridge for `source_document_text` |
| **Next build** | Event mapper/gap UI in popup · **T8** hotel BEO grouping rules |
| **Later** | **T6** catalog cleanup · PDF/BEO export · source doc categorization · T10 Phase 2 |
| **Parallel (P2)** | **T2** lifecycle doc · **T3** Ileana email · **T9** Delphi walkthrough |
| **UX backlog** | Client e-sign / PDF · Dashboard / Calendar placeholders |
| **Minor** | **T7** booking vs event labels |

**Barath order:** cleanup first → Larissa validation → client polish → features later.

---

## Removed (historical)

Hassan extraction alignment, demo screen-share, Hotel Bardo-only demo data, booking job DDL, legacy sync deprecation, Delphi UI access. Merged T6+T7 (rich text + display name) → single **T6** under P3.

---

## Changelog

| Date | Update |
|------|--------|
| 2026-06-04 | **Internal daily indexed** — [`meetings/2026-06-04_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-06-04_conf-serv-internal-daily/MEETING.md): prepare Miro screenshot flow/definite fields for Adi Monday call; landing page similarity & security rules; 7-day cutoff (direct Delphi edits); Graph API + subject ID routing for back-and-forth email |
| 2026-06-03 | **Client call #3 indexed** — [`meetings/2026-06-03_conf-serv-client-hotel-bardo/MEETING.md`](../../meetings/2026-06-03_conf-serv-client-hotel-bardo/MEETING.md): bookings sort ✅ prod confirmed; Ileana to create event cutoff + final guarantee fields; initiate email template walkthrough; portal name "Event Portal"; Barath: pause build, map journey on Miro first |
| 2026-05-28 | **Merged session** [`2026-05-28-task-beo-sections-catalog-flags`](../2026-05-28-task-beo-sections-catalog-flags/README.md) — section order + Set + CAT-2 + CAT-3 |
| 2026-05-28 | **Task board refresh** — prod smoke, turnover email, Delphi access + list view, P1 all ✅; **CAT-1** inactive automation stays separate |
| 2026-05-27 | **Barath minutes emailed** + Ileana Delphi access thread — [`EMAIL-THREAD`](../../meetings/2026-05-26_conf-serv-client-hotel-bardo/EMAIL-THREAD.md); next client **Tue 2026-06-03 11:30** |
| 2026-05-26 | **Larissa client session ✅** + booking pull + bulk clear shipped |
| 2026-05-25 | **Mon internal indexed** — [`meetings/2026-05-25_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-05-25_conf-serv-internal-daily/MEETING.md): cleanup first; Bardo-only; Larissa **Tuesday**; definite-first + arrival date |
| 2026-05-25 | **T5 staff workspace shipped** — main **5469**/**5470**; [`2026-05-25-t5-event-workspace-shipped`](../2026-05-25-t5-event-workspace-shipped/SESSION.md) |
| 2026-05-25 | **T5 plan** — Phase 1 admin: event sections + line items + changelog history; [`2026-05-19-task-05-side-by-side-preview/PLAN.md`](../2026-05-19-task-05-side-by-side-preview/PLAN.md) |
| 2026-05-25 | **T1 complete** — booking list follow-up |
| 2026-05-25 | **T10 partial ship** + Property catalog — main PRs **5453**/**5454**; [`2026-05-25-property-catalog-merge-shipped`](../2026-05-25-property-catalog-merge-shipped/SESSION.md) |
| 2026-05-23 | **T10 opened** — Delphi sync control plane at `/settings/delphi-sync` — blocks T1; [`2026-05-23-task-t10-delphi-sync-management`](../2026-05-23-task-t10-delphi-sync-management/README.md) |
| 2026-05-22 | **Fri internal indexed** — [`meetings/2026-05-22_conf-serv-internal-daily/MEETING.md`](../../meetings/2026-05-22_conf-serv-internal-daily/MEETING.md): P4 demo’d; **T5** #1 (~Sat AM); **T1** reopened (future definites, single hotel, initiate flag); Larissa no reply |
| 2026-05-22 | **Agenda §6:** coming tasks (P2/P3/UX backlog) — [`meetings/2026-05-22_conf-serv-internal-daily/agenda.md`](../../meetings/2026-05-22_conf-serv-internal-daily/agenda.md) |
| 2026-05-22 | **P4 shipped** — EM-1…EM-6 complete; doc `docs/cs-external-users-and-email.md`; session `2026-05-22-p4-email-identities-shipped/SESSION.md` |
| 2026-05-22 | **BUG-1 fixed on prod** — `apply_confserv_table_view_ddl` |
| 2026-05-22 | **P4 revised:** reuse **`confserv_notification_type`**, **`NotificationTypesSettingsPanel`**, **`InitiateModal`**, **`email_routes`** — no new template table |
| 2026-05-22 | **P4 epic** — EM-1…EM-6: email registry, client contacts, welcome, initiate send, staff welcome, Hassan OTP — [`2026-05-22-parent-p4-email-identities`](../2026-05-22-parent-p4-email-identities/PLAN.md) |
| 2026-05-22 | **BUG-1 opened (P0 #1):** Booking table columns show 0 of 0 on deployed dev — drawer + Settings Main tables |
| 2026-05-22 | **Merged main:** FE PR #5403, BE PR #5404 — Sprint 1+3 + table UX (pin, action gap, compact filters) |
| 2026-05-22 | **Sprint 1 + 3 done:** FT-6/8, T1 date-range, inbox job filters, workspace actions, defer/assign, workflow stepper |
| 2026-05-22 | **T1 + T4 gate:** definite-only initiate, booking names, bug pass, Barath sign-off ✅ |
| 2026-05-22 | **UX audit Sprint 1:** FT-1–5, FT-7; 3 theme modes + fixed px sizing; Delphi sync standalone settings nav; property column visibility; see [`2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md`](../2026-05-22-ux-audit-enhancement-plan/IMPLEMENTATION_LOG.md) |
| 2026-05-22 | **T1:** Definite / Prospect / Archive tab filters on bookings list; Archive uses `confserv_extraction_job` status (COMPLETE/FAILED) + past departure |
| 2026-05-22 | **Done:** T4 explore-only Larissa email (Barath sent); client token auth (Hassan started); CS initiate email + customer token upload |
| 2026-05-22 | **Dropped from active track:** Sasindu email template extension; CapEx multi-select initiate (Sales filter approach used instead) |
| 2026-05-21 | **Thu call:** T1 — Sales **archive** + date filter + prospect tab; T4 explore-only **draft → Barath**; P3 three-panel path after email initiation; **client auth** (Hassan); **T6 deferred** |
| 2026-05-21 | **T4 gated on T1** — Larissa email only after portal streamlined + bug fixes + Barath sign-off |
| 2026-05-21 | **Parent hierarchy P1–P3**; subtasks keep T1–T9 / PROD-1 IDs |
| 2026-05-21 | Added PROD-1 session |
| 2026-05-20 | Flat 9-task board from 2026-05-19 internal |
