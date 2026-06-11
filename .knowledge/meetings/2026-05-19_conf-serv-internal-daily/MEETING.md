# Conf Serv — internal daily (2026-05-19)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-19 (Tuesday) |
| **Original filename** | `ConfServ Internal (1).vtt` (from `D:\BlueOcean main\`) |
| **Stored transcript** | `conf-serv-internal-daily.vtt` |
| **Approx. duration** | ~56 min main call + ~4 min Hassan follow-up (~60 min total) |
| **Agenda** | [`agenda.md`](agenda.md) |
| **Task session** | [`../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md) |

## Participants

- Barath R. Bangalore  
- Prabudeva Udayasooriyan  
- Sasindu Sandakalum  
- Kasun Wimaladarma  
- Hassan Muhammad *(joined after main call ended)*

## Summary

Internal sync after **Hotel Bardo client call (2026-05-18)**. Prabudeva walked through **repo/code cleanup** (backend, frontend, automation) and demo screens. Barath refocused delivery on **three client commitments** (Excel, portal link, workflow questions) plus **BEO accuracy / Delphi pricing roadmap**, then spent most of the call correcting **Delphi lifecycle understanding** (tentative → definite → confirmed vs when CS should initiate email).

**Closing directive (Barath):** Put the **admin booking list by hotel** (with per-booking action boxes) in the **frontend admin** as the **first screen** — **before** sending Larissa the portal link.

---

## Prabudeva status update

- **Code cleanup** across backend, frontend, automation — connection bugs between tables fixed; unused tables removed ([sessions](../../sessions/prabudeva/2026-05-19-backend-repo-cleanup/README.md), [frontend](../../sessions/prabudeva/2026-05-19-frontend-repo-cleanup/README.md), [automation](../../sessions/prabudeva/2026-05-19-automation-repo-cleanup/README.md)).
- **Not** full look-and-feel pass yet; **side-by-side preview with extraction** still in progress (Sasindu asked).
- Walked agenda summarizing **05-18 client + internal**; Barath challenged whether deliverables to Larissa were **commanded** clearly (Excel, portal link, questions).

---

## Client deliverables (reconfirmed)

| # | Deliverable | Notes from call |
|---|-------------|-----------------|
| 1 | **Larissa onboarding pack** — Excel (Delphi setup catalog), workflow questions, portal link | Portal link after admin booking list (T1); Excel + questions can go earlier |
| 2 | **Delphi pricing / BEO accuracy** | Roadmap item — BEO must be right; pricing on items |
| 3 | **Draft BEC** | When Delphi pricing exists |

---

## Product / Delphi lifecycle (major discussion)

**Barath’s correction:** Pulling bookings at **“definite”** only is likely **wrong** for when CS should act.

- **Contract signed** ≠ events exist in Delphi — someone still **builds events manually** in Delphi after contract.
- **Sales → conference services handoff** must be documented (not fully in current flow docs).
- **Email trigger** for portal invite is **not** “booking confirmed + has events” (Prabudeva’s prior assumption) — team must **reconcile with Ileana/Eliana** notes and possibly schedule a **follow-up call with screenshots**.
- Delphi stages discussed: **tentative / prospect / definite / confirmed** — need correct bucket in portal before initiating customer email.
- **Agenda vs BEO:** Not all events have BEO numbers; multiple meetings can roll into one BEO — admin must be able to **group events** (open question for hotel).
- **Kasun / Sasindu:** Fix terminology and UI — **booking vs event**; event list should use real names (meeting, reception, dinner) not “event 1, 2, 3”.

**Prabudeva:** Limited **Delphi UI access** (API-only); Nazeefa noted field restrictions — Barath: work with **Eliana** for rights; also request **live Delphi booking-creation walkthrough** (like Ileana demo).

---

## UX / demo feedback

| Topic | Decision / ask |
|-------|----------------|
| **Delphi field admin UI** (dedupe, manage fields) | Barath: **not now** — add simple **cleanup column** mapping display names; don’t touch original Delphi labels |
| **Client UI complexity** | Sasindu: step-by-step for non-technical users; Barath: align with how hotel works in Delphi first |
| **Rich text / labels in extraction** | Sasindu: strip `**bold**` markup from Delphi exports; ignore system fields |
| **Demo performance** | Barath: too much lag — fewer windows / faster screen-share; Kasun: RM usage |
| **Booking list location** | Currently internal-only view — **must move to admin (CS) frontend** as primary journey |
| **Portal structure** | Kasun: client / admin / internal — internal is dev-only |

---

## Hassan follow-up (after Barath left)

- Hassan asked for concrete tasks; Prabudeva to align on **Barath’s latest asks** (booking list in admin, Delphi status clarification).
- **Workflow questions** already drafted in agenda — **not asked on 05-18 client call** (time ran out); Hassan to help ask on **future client meetings** when Barath allows.

---

## Action items

| Owner | Action | Priority |
|-------|--------|----------|
| **Prabudeva** | **Admin booking-by-hotel list** with per-booking action boxes as **first admin screen** — then portal link to Larissa | P0 |
| **Prabudeva** | Document **Delphi lifecycle + CS email trigger**; reconcile with meeting notes; schedule **Ileana/Eliana** clarification if needed | P0 |
| **Prabudeva** | **Larissa onboarding pack** (Excel + workflow questions + portal link; link after admin UX) | P0 |
| **Prabudeva / Sasindu** | **Delphi catalog label cleanup** — display-name column + rich-text / system-field filter (T6) | P1 |
| **Prabudeva / Sasindu** | **Side-by-side** source + extraction preview (in progress) | P1 |
| **Kasun / Sasindu** | Fix **booking vs event** labels; real event names in lists | P1 |
| **Barath** | Confirm weekly Hotel Bardo series + expanded attendees | P0 |
| **Team** | Request **Delphi booking-creation** observation session with hotel/Eliana (T9) | P1 |

---

*Indexed from `ConfServ Internal (1).vtt`, 2026-05-20.*
