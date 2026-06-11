# Conf Serv — internal daily (2026-05-20)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-20 (Wednesday) |
| **Original filename** | `Con Serv - Internal - daily (3).vtt` (from `D:\BlueOcean main\`) |
| **Stored transcript** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) |
| **Approx. duration** | ~46 min |
| **Agenda** | [`agenda.md`](agenda.md) |
| **Prior internal** | [`../2026-05-19_conf-serv-internal-daily/MEETING.md`](../2026-05-19_conf-serv-internal-daily/MEETING.md) |
| **Task index** | [`../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md) |

## Participants

- Prabudeva Udayasooriyan  
- Kasun Wimaladarma  
- Hassan Muhammad  
- Sasindu Sandakalum *(early segment)*  
- Barath R. Bangalore *(joined ~00:14)*

---

## Summary

Wednesday standup focused on **shipping the Larissa pack**, demoing the new **admin booking list**, and a major product pivot: **event-first agenda mapping** (customer PDF ↔ Delphi events) before deep BEO/setup extraction. Barath re-taught **Delphi prospect / tentative / definite** stages and asked for **Sales-style filters** on the booking list. **Send Larissa a prod portal link** for initiation-stage visibility only; **trim the workflow questionnaire** to customer-facing topics for now.

---

## 1. Larissa onboarding pack (T4)

| Item | Decision |
|------|----------|
| **Email contents** | Portal URL + Excel (`Delphi_BEO_PropertyOptions_Hotel_Bardo_Savannah.xlsx`) + questions |
| **When to send** | After **Barath confirms** pack; **Kasun deploys to prod** first |
| **Portal URL** | Use **production** host (not shared dev where frequent deploys break client testing) — Kasun: deploy under stable domain before customer access |
| **Workflow questions** | **Barath (end of call):** send **customer-facing questions only** for now; deeper internal/workflow questions deferred to weekly sessions |
| **Prabudeva** | Add section for Larissa to review **Delphi field/item merge** in pack; share when ready |

Ref: [`sessions/.../2026-05-19-task-04-larissa-onboarding-pack/LARISSA-ONBOARDING-EMAIL.md`](../../sessions/prabudeva/2026-05-19-task-04-larissa-onboarding-pack/LARISSA-ONBOARDING-EMAIL.md)

---

## 2. Admin booking list (T1) — demoed

- **Kasun** showed **admin landing page** — list labeled **bookings** with per-row actions (initiate, assign, clock icon mock).
- **Live Delphi sync:** sample booking had **24 events** created **today** in Delphi (prospect stage) — hotel already updating Delphi while CS works.
- **Barath feedback:**
  - Add **stage/status** clearly (prospect, tentative, definite) — not only implicit from one booking row.
  - **Filter** like Sales portal — by status, hotel, assignee; e.g. planner sees **only their** bookings/events.
  - **Configurable columns** later; for now prioritize **filters**.
  - Same logic as Sales: filter **for that hotel**, then by status / ownership.
- **Barath** still to **confirm** this screen as default CS entry (called out at open).

---

## 3. Delphi lifecycle (T2 / T3)

- **Barath analogy:** **prospect** = dating, **tentative** = engaged, **definite** = married (contract signed); mirrors sales inventory hold pattern.
- **Prabudeva:** Delphi also has **revised** and final confirmation stages — document for email-trigger rules.
- **Open:** Which stages appear in portal inbox; when CS **initiates customer email** (not “definite only” — align with 05-19 discussion).
- Demo row was **prospect**, not definite — need navigation/filter to find definite bookings.

---

## 4. Product direction — event-first mapping (T5, T8)

**Barath — shift priority:**

1. **Initiation stage first** (current admin list + Delphi pull) — fine-tune, then send Larissa link (**Hotel Bardo only**).
2. **Next step:** Customer sends **agenda PDF** → extract and **map to Delphi events** (e.g. 7 events in portal, 10 in PDF — **show gaps**).
3. Pattern = **AP process** — source on one side, structured fields on the other; **not** setup-catalog-first.
4. **Per-event** flow: pick definite event → map beverage/setup from attachment; domino detail fill after event match.
5. **Three-panel idea:** event list | extraction | context — events can be re-tied (“event 1 ↔ this agenda block”).
6. **Kasun:** RM agent must handle **count mismatch** (5 Delphi events vs 7 in customer doc) both directions — don’t silently drop extras.
7. **Baby steps** — don’t jump to full extraction UI until initiation stage accepted.

**Paused:** heavy setup-catalog extraction as first demo path.

---

## 5. Data / engineering notes

- **BEO numbers:** come from **Delphi** auto-generated; don’t assume sequential order in UI (Barath/Kasun).
- **Kasun:** validate **database design** for event mapping before more UI — Prabudeva to review; separate session.
- **Kasun:** code merged to **main**; prod deploy pending.
- **Prabudeva:** agenda loop notes auto-update in Teams (shown at start).

---

## 6. Other topics (brief)

- Client vs admin vs internal portals; customer should not hit unstable dev URL.
- Property-specific **templates** per hotel (Prabudeva) — later admin feature.
- Joseph / other meeting — Barath & Kasun stepped out briefly (~00:37); Sasindu could join separate call.
- Hassan present early; limited new tasking after Barath left.

---

## Action items

| Owner | Action | Priority |
|-------|--------|----------|
| **Kasun** | **Deploy ConfServ to prod**; stable URL for Larissa | P0 |
| **Prabudeva** | **Trim Larissa email** to customer-facing questions + portal + Excel; add Delphi field-merge section | P0 |
| **Prabudeva** | **Barath confirm** admin booking list + filters (status, hotel, assignee) | P0 |
| **Prabudeva** | Document Delphi stages + revised/confirmed; inbox filter spec (T2) | P0 |
| **Prabudeva / Kasun** | **DB design review** for event↔agenda mapping (Kasun proposal) | P1 |
| **Prabudeva** | **Initiation-stage link** to Larissa — Bardo-only access; message: data pull visible, more steps coming | P0 |
| **Team** | Next build: **agenda PDF → event mapping** with gap display (T5) | P1 |
| **Barath** | Schedule deeper workflow Q&A with hotel when ready | P1 |

---

## Task board updates (from call)

| ID | Update |
|----|--------|
| **T1** | Admin booking list **demoed** — needs status filters + Barath sign-off |
| **T4** | Send after prod deploy + Barath OK; **shorten questionnaire** per Barath |
| **T5** | Refocus on **event-level agenda mapping** + side-by-side, not setup-first |
| **T2/T3** | Delphi stage bar + filter; revised stage noted |
| **T8** | Event count mismatch / gap UI reinforced |

---

*Indexed from `Con Serv - Internal - daily (3).vtt`, 2026-05-20.*
