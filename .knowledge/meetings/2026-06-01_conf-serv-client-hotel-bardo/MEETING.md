# Meeting — Conf Serv · Hotel Bardo weekly (2026-06-03)

| Field | Value |
|-------|-------|
| **Date** | 2026-06-03 · ~11:30 AM |
| **Type** | Client — Hotel Bardo pilot session #3 |
| **Attendees** | Prabudeva · Barath · Larissa Szynski · Ileana Gaskill · Sasindu (joined end) |
| **VTT** | [`Conf Serv Automation - Hotel Bardo (2).vtt`](Conf%20Serv%20Automation%20-%20Hotel%20Bardo%20%282%29.vtt) |
| **Agenda** | [`agenda.md`](agenda.md) |
| **Duration** | ~45 min |

---

## Summary

Barath demoed the portal (bookings sorted by arrival, initiate flow). Larissa walked through her existing intro email template live. Ileana and the team aligned on Delphi field gaps and how to structure the initiate email. Ileana committed to adding two new Delphi fields and sending a merge-field reference. Session ended with Barath directing Prabudeva to **pause feature work and map the customer journey step-by-step on Miro before building anything further**.

---

## Key decisions

| # | Decision |
|---|----------|
| 1 | **Portal name = "Event Portal"** — agreed by Larissa, Ileana, Barath. Ileana to confirm final name with Adi (for Highgate-wide consistency). |
| 2 | **One initiate email only** — include all info (booking details, dates, portal link, schedule of events). No separate email for deposits/guest rooms. |
| 3 | **Portal link at the TOP** of the email — so customers see it before the body (Ileana's suggestion, all agreed). |
| 4 | **Ileana creates two new Delphi fields** on the booking page: (a) **Event cutoff date** (≈ F&B/details deadline, default 30 days prior, manual per booking) and (b) **Final guarantee date** (typically 72h before first event, manually set, varies per hotel/customer). |
| 5 | **Dates are manual per-booking**, not auto-calculated from arrival — because each hotel / each customer may negotiate different timelines (7, 14, 21, 30 days). |
| 6 | **Short-term bookings (<7 days out) managed internally** — not sent to portal. |
| 7 | **Schedule of events grid pulled from Delphi** via API (we already have Delphi data); Ileana will send Larissa's contract with merge fields tagged so Prabudeva has the field code reference. We do NOT need the Delphi merge tool add-in — we use the API. |
| 8 | **Ileana to be added to the portal** (staff explore access) so she can review. Prabudeva to action. |
| 9 | **No more feature work until customer journey is mapped** — Barath direction: define the journey step-by-step on Miro, understand what each step needs, only then build. |
| 10 | **Miro flow to be updated** as the journey is defined with Larissa. |

---

## Intro email — template alignment

Larissa shared her existing intro email template. Key data fields she wants to pull:

| Field | Source | Status |
|-------|--------|--------|
| Booking post-as | Delphi | ✅ available |
| Arrival date | Delphi | ✅ available |
| Service Manager | Delphi | ✅ available |
| Group rooms name | Possibly not in Delphi — TBD | ⚠️ check |
| Guest room cutoff date | Delphi booking page (existing) | ✅ available |
| **Event cutoff date** (F&B/details deadline) | **New Delphi field — Ileana to create** | ⏳ |
| **Final guarantee date** | **New Delphi field — Ileana to create** | ⏳ |
| Schedule of events grid | Delphi managed events (merge table) | ⏳ Ileana to send reference |
| Preferred outside vendors | Delphi / template | existing |
| Shipping/handling | Static template | existing |
| Valet parking ($20) | Template (standard; occasional concessions) | existing |
| **Portal link (Event Portal)** | Initiate email system | **new — must add at top** |

Barath's observation: Larissa's attachment is a 2-page template — it cannot be shown in a pop-up. Prabudeva needs to think about **how to present the contracted schedule of events in the portal** (not a pop-up; too much content).

---

## Delphi field notes (from Ileana)

- **Existing cutoff date** on booking page = guest room cutoff (rooming list, release rooms). Manually keyed. Standard = 30 days prior but negotiable.
- **Existing managed guest rooms cutoff** = PMS-linked. Not for events.
- **New "event cutoff date"** = date by which F&B selections / event details must be finalized. Ileana creates this as a new manual field on the booking page (near existing cutoff date). Will notify all hotels via Chatter once added.
- **New "final guarantee date"** = typically 72h before first event but fully manual. Ileana prefers manual so CS managers can adjust per group.
- Barath's ideal: fields are configurable per-booking (global hotel default + per-booking override). Ileana agreed on manual approach.

---

## Delphi merge tool (reference only)

- Location: Amadeus → Help & Training tab → search "merge tool" → download add-in.
- The merge tool inserts `{{field_code}}` placeholders; tables for managed events and guest rooms are built-in.
- **We are NOT using the merge tool** — we pull from Delphi via API. Ileana will annotate Larissa's template with the merge field codes so Prabudeva knows which API fields map to each placeholder.

---

## Account merge (quick update)

- Ileana merged duplicate accounts last week; tested with a self-search, seemed fine.
- Prabudeva: she will receive new merge notifications this week as more come up.
- Ileana: also received the new Oscar / portal tool email — needs to click the link to review.

---

## Actions

| Owner | Action | Due |
|-------|--------|-----|
| **Ileana** | Create "event cutoff date" field on Delphi booking page; notify team via Chatter | This week |
| **Ileana** | Create "final guarantee date" field on Delphi booking page | This week |
| **Ileana** | Take Larissa's contract → add merge field codes → send to Prabudeva + Barath as reference | After Larissa sends contract |
| **Ileana** | Confirm final name for portal with Adi (Highgate-wide) | — |
| **Ileana** | Review new portal / Oscar tool (click link from email) | — |
| **Larissa** | Update intro email template: add portal link at top, highlight all pull-from-Delphi fields in yellow, send to Ileana + Barath | This week |
| **Larissa** | Check shared drive for Yen's draft email — send to Ileana | This week |
| **Larissa** | Work on Setup Excel (~1,800 rows, col F Keep/Remove) | This week |
| **Barath** | Update Miro flow with customer journey step-by-step | Next session prep |
| **Prabudeva** | ~~Add Ileana to portal (staff explore access) — inform her~~ ✅ | ~~Now~~ Done 2026-06-03 |
| **Prabudeva** | Check if event cutoff / guest room cutoff fields are already in Delphi API sync | Now |
| **Prabudeva** | **Pause feature work** — wait for journey map before next build | — |
| **Team** | Lock next weekly date | — |

---

## P0 status after call

| Item | Status |
|------|--------|
| `/cs/bookings` sort (arrival asc) | ✅ **Confirmed working on prod** — Barath demoed live |
| Bardo catalog pull + prod smoke | Not explicitly confirmed — still ⏳ |
| Larissa Setup Excel | ⏳ Larissa to work on this week |
| Turnover email template | ⏳ Larissa to refine and send |
| Live BEO on call | ❌ Did not happen — replaced by email template walkthrough |
| Customer journey (next step) | 🆕 **Next focus: Miro + step-by-step journey** |

---

## Next session

Date not locked. Barath said journey-mapping discussion "starting next week." Team to confirm date.

---

*Indexed 2026-06-03 from VTT.*
