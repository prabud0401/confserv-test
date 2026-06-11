# Conf Serv — internal daily agenda (2026-05-21)

> **Presenting in PowerPoint / Teams?** Use **[`agenda-presentation.md`](agenda-presentation.md)** — one section per slide (`---` = slide break).

| Field | Value |
|--------|--------|
| **Date** | 2026-05-21 (Thursday) |
| **Meeting** | ConfServ internal daily |
| **Facilitator** | Prabudeva |
| **Transcript (after call)** | `conf-serv-internal-daily.vtt` |
| **Last internal** | [`../2026-05-20_conf-serv-internal-daily/MEETING.md`](../2026-05-20_conf-serv-internal-daily/MEETING.md) (Wed) |
| **Prod URL** | `https://highgate-conference-services.blueoceansp.ai` |
| **Task hierarchy** | [`../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md) — **3 parents, 10 subtasks** |
| **Session log** | [`../../sessions/prabudeva/2026-05-21-portal-streamline/SESSION.md`](../../sessions/prabudeva/2026-05-21-portal-streamline/SESSION.md) |
| **Release PR** | Frontend **`dev` → `main`** (after merge `feat/cs-coming-soon-nav` → `dev`) |

---

## 1. Since Wednesday (2026-05-20) — status by parent

**Wed recap:** Admin booking list **demoed**; **prod before Larissa**; trim email to **customer questions only**; next epic = **event-first extraction** (P3), not setup-first.

| Parent | Epic | Thu — report | Parent folder |
|--------|------|--------------|---------------|
| **P1** | Larissa / Bardo **initiation delivery** | **PROD-1 ✅** · **T1 ~90%** (portal streamline + blank-page fix) · T4 blocked on Barath + RBAC | [`parent-p1-larissa-delivery`](../../sessions/prabudeva/2026-05-21-parent-p1-larissa-delivery/README.md) |
| **P2** | Delphi **lifecycle & handoff** | T2 doc / T3 call / T9 KT — no change | [`parent-p2-delphi-lifecycle`](../../sessions/prabudeva/2026-05-21-parent-p2-delphi-lifecycle/README.md) |
| **P3** | **Extraction** workspace (after P1) | T5 mapping; T6 labels; T8 rules — after P1 | [`parent-p3-extraction-workspace`](../../sessions/prabudeva/2026-05-21-parent-p3-extraction-workspace/README.md) |

---

## 2. Engineering shipped today (Thu 2026-05-21)

| Area | What shipped | Discuss / verify |
|------|----------------|------------------|
| **PROD-1** | Prod live on `.ai` — SSO smoke OK | Bardo bookings visible after Delphi pull? |
| **Portal roles** | `url_prefix` — staff tree `/:prefix/*` (no hardcoded `/cs` / `/manage`) | Role Manager prefix field; super-user path |
| **Bookings UX** | Unified **`CsBookingsTable`** (Bookings / Inbox / CS Jobs); owner assign in Owner column; narrow Action col | Barath demo on `.ai` |
| **Header** | Property-first breadcrumbs; stage + assignee + count + search in top bar | Kasun OK with layout? |
| **Settings nav** | Properties · Delphi Mapping · User Access · DB Tables under **Settings** | CS “Main tables” vs manage tabs |
| **Bug fix** | Blank `/cs/bookings` — RTK `[]` default + `StaffLayout` hooks order | Hard-refresh if cached crash |
| **DB (knowledge)** | Migrations: `url_prefix`, external users, notifications, super-user seed | Applied dev + prod? |
| **Release** | Merge **`feat/cs-coming-soon-nav` → `dev`**; PR **`dev` → `main`** | Auto-complete? |
| **Planned** | External user assign + notifications ([plan](../../sessions/prabudeva/2026-05-21-external-users-notifications/PLAN.md)) | Phase 1 — wire after T1 sign-off? |

**Doc:** [`docs/cs-staff-portal-routes.md`](../../docs/cs-staff-portal-routes.md)

---

## 3. P1 — Larissa delivery (P0 focus today)

**Order:** `PROD-1 ✅` → **T1** (+ T7) → Barath confirm → **T4**

| ID | Subtask | Owner | Status column |
|----|---------|-------|---------------|
| **PROD-1** | Prod deploy — stable URL | Kasun / Prabudeva | **✅ Closed** |
| **T1** | Admin booking list + filters + portal streamline + sign-off | Prabudeva | **In review** — code on `dev`; Barath sign-off pending |
| **T7** | Booking vs event labels on list | Kasun / Sasindu | Parallel |
| **T4** | Larissa email — portal, Excel, **short** questions | Prabudeva | **Blocked** on T1 + RBAC |

**Blockers:** Hotel Bardo data on prod · Barath confirm · `cs_portal_user_access` for Larissa

---

## 4. P2 — Delphi lifecycle (parallel, feeds inbox filter)

| ID | Subtask | Owner | Ask |
|----|---------|-------|-----|
| **T2** | Lifecycle doc + inbox filter spec | Prabudeva | Prospect / tentative / definite / revised? |
| **T3** | Email trigger — Ileana / Eliana | Barath / Prabudeva | Call scheduled? |
| **T9** | Delphi booking walkthrough | Team | Not blocking P1 |

---

## 5. P3 — Extraction workspace (after P1 initiation)

| ID | Subtask | Owner | Ask |
|----|---------|-------|-----|
| **T5** | Event-first side-by-side — agenda ↔ events, **gaps** | Prabudeva / Sasindu | DB review with Kasun? |
| **T6** | Catalog label cleanup | Prabudeva / Sasindu | |
| **T8** | Multi-event → BEO grouping (hotel) | Prabudeva | Deferred deep Qs to weekly sessions |

---

## 6. Wed carry-over → mapped to parents

| Owner | Action | Parent | Done? |
|-------|--------|--------|-------|
| **Kasun** | Deploy to **prod** | **P1** PROD-1 | **✅** |
| **Prabudeva** | Portal streamline + bookings UX | **P1** T1 | **✅ code** · sign-off pending |
| **Prabudeva** | Trim Larissa email + field-merge section | **P1** T4 | |
| **Prabudeva** | Barath confirm admin list + filters | **P1** T1 | |
| **Prabudeva** | Lifecycle / inbox filter doc | **P2** T2 | |
| **Prabudeva** | Send initiation-stage link (Bardo only) | **P1** T4 | |
| **Prabudeva / Kasun** | DB design — event ↔ agenda | **P3** T5 | |
| **Barath** | Deeper workflow Q&A with hotel (later) | **P2** T3 | |
| **Kasun** | Delphi pull on **prod** for Bardo demo | **P1** | |
| **Prabudeva** | Merge FE to **dev**; PR **dev → main** | Release | **Today** |

---

## 7. Client — Hotel Bardo (P1)

| Topic | Question |
|-------|----------|
| **Larissa email (T4)** | Prod link ready — send after T1 + RBAC? |
| **Portal** | Bardo-only access; credentials in `cs_portal_user_access`? |
| **Weekly series** | Scheduled? Ileana invited? |
| **Deferred** | Full workflow questionnaire → weekly sessions |

Pack: [`LARISSA-ONBOARDING-EMAIL.md`](../../sessions/prabudeva/2026-05-19-task-04-larissa-onboarding-pack/LARISSA-ONBOARDING-EMAIL.md)

---

## 8. Decisions needed today

1. **P1 go/no-go:** Larissa email — T1 signed off + prod has Bardo bookings?
2. **P1 T1:** Role-prefix bookings list = default CS screen?
3. **Release:** Approve **`dev` → `main`** PR for portal streamline?
4. **P3:** Schedule Kasun + Prabudeva **DB design** for event mapping?
5. **P2:** Which Delphi stages in inbox?

---

## 9. Action items

| Owner | Action | Parent | Due |
|-------|--------|--------|-----|
| Prabudeva | Merge `feat/cs-coming-soon-nav` → **dev**; open PR **dev → main** | Release | **Today** |
| Kasun | Bardo Delphi pull on **prod** | P1 | Before T4 |
| Prabudeva | Barath walkthrough on `.ai` bookings | P1 T1 | This week |
| Prabudeva | Larissa RBAC + trimmed email | P1 T4 | After T1 |
| Kasun | Apply `url_prefix` + notification migrations on prod | DB | With deploy |
| Team | VTT → `MEETING.md` after call | | EOD |

---

## 10. Call outcomes (Thu internal — see MEETING.md)

**Summary:** [`MEETING.md`](MEETING.md) · **VTT:** [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt)

| Topic | Outcome |
|-------|---------|
| **T1 filters** | Barath — Sales **archive** + **date range**; **prospect tab**; past departure → archive; definite-only for initiate |
| **Step-by-step** | Stop user-mgmt / catalog dedupe; next = **initiate email** → token → upload → **3 panels** |
| **T4 Larissa** | Explore-only email **today** — Prabudeva **draft → Barath sends**; Memorial Day → **Tuesday** |
| **Auth** | Kasun — client flow **not built**; Hassan to implement token (no public link) |
| **T6** | Duplicates/revisions/catalog — **deferred** |

---

*Agenda + call notes updated 2026-05-22 — VTT `(4).vtt` imported; see [`MEETING.md`](MEETING.md).*
