# Conf Serv — internal daily (2026-05-26)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-26 (Tuesday) |
| **Status** | **Complete** |
| **Original filename** | `ConfServ Internal (2).vtt` (Downloads) |
| **Stored transcript** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) |
| **Approx. duration** | ~10 min (quick prep before Larissa session) |
| **Client session (same day)** | [`../2026-05-26_conf-serv-client-hotel-bardo/MEETING.md`](../2026-05-26_conf-serv-client-hotel-bardo/MEETING.md) — **held ~44 min, indexed 2026-05-27** |
| **Prior internal** | [`../2026-05-25_conf-serv-internal-daily/MEETING.md`](../2026-05-25_conf-serv-internal-daily/MEETING.md) |

## Participants

- Prabudeva Udayasooriyan  
- Barath R. Bangalore  

---

## Summary

Short **pre-Larissa** standup (~10 min). Barath asked for **(1) Miro mirror flow** for the client agenda and **(2) fix Delphi booking pull** (CreatedDate → arrival date) before the Hotel Bardo call.

**Outcome same day:** Miro journey used on the Larissa call; booking pull fix shipped (PRs 5502–5505). Full client decisions and follow-ups are in the [**2026-05-26 client MEETING**](../2026-05-26_conf-serv-client-hotel-bardo/MEETING.md).

---

## 1. Miro flow diagram (for Larissa session) — done

| Item | Outcome |
|------|---------|
| **Ask** | Mirror flow in Miro from agenda — numbered CS journey steps |
| **Delivered** | Board used on call — [`MIRO-LAYOUT-DRAFT.md`](../2026-05-26_conf-serv-client-hotel-bardo/MIRO-LAYOUT-DRAFT.md) · [live board](https://miro.com/app/board/uXjVHOd-buI=/) |
| **Client feedback** | Larissa agreed to **guided steps** (setup → menu → AV) with **save/resume** — see client MEETING § Key decisions |

---

## 2. Delphi booking pull — done

**Problem (prod before fix):** Property → Delphi sync → Bookings returned **1 booking** for Hotel Bardo (wrong **CreatedDate** filter).

**Shipped:** Arrival-date SOQL + master preset **All bookings (from today)**. Session: [`../../sessions/prabudeva/2026-05-26-task-property-bookings-full-pull/README.md`](../../sessions/prabudeva/2026-05-26-task-property-bookings-full-pull/README.md) · Azure PRs **5502–5505** → `dev` + `main`.

**Prod follow-ups (2026-05-27):** ODBC **07002** (SQL IN batching, PRs **5513**/**5514**); property-scoped pull + 300s worker timeout (PRs **5518**–**5521**). **Prod smoke** still pending after full deploy.

---

## 3. Larissa session — done

| Topic | What happened |
|-------|----------------|
| **Primary** | Customer journey, portal demo (bookings → event workspace → catalog Excel) |
| **Delphi** | Arisha screen share — CS uses **item search**, not BEO-section tabs |
| **Deferred** | Catalog admin deep-dive in portal; Excel cleanup preferred for now |

---

## Action items (2026-05-26 standup)

| Owner | Action | Status |
|-------|--------|--------|
| **Prabudeva** | Miro flow for Larissa call | **Done** — used on call |
| **Prabudeva** | Fix booking pull (arrival date) | **Done** — merged `dev` + `main` |
| **Barath** | Facilitate Larissa session | **Done** — see [client MEETING](../2026-05-26_conf-serv-client-hotel-bardo/MEETING.md) |

---

## Next (from client call, not this standup)

See [**client follow-ups**](../2026-05-26_conf-serv-client-hotel-bardo/MEETING.md#follow-ups-client--delivery): catalog Excel (Setup first), section order F&B→setup→AV, customer journey save/resume, next call **Monday**, Ileana Delphi access.

---

*Indexed from `ConfServ Internal (2).vtt`, 2026-05-26. Client call transcript indexed 2026-05-27.*
