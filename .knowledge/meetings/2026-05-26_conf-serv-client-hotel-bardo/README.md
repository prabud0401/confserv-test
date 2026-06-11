# Conf Serv — client session, Hotel Bardo (2026-05-26)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-26 (Tuesday) |
| **Property / pilot** | **Hotel Bardo** (Savannah) |
| **Primary client** | **Larissa Szynski** |
| **Facilitator** | Barath R. Bangalore |
| **Demo / tech** | Prabudeva Udayasooriyan |
| **Portal (prod)** | https://highgate-conference-services.blueoceansp.ai/ |
| **Prior client call** | [`../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md`](../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md) |
| **Prior internal** | [`../2026-05-25_conf-serv-internal-daily/MEETING.md`](../2026-05-25_conf-serv-internal-daily/MEETING.md) |
| **Status** | **Complete** — VTT indexed 2026-05-27 |

## Files

| File | Purpose |
|------|---------|
| [`agenda.md`](agenda.md) | Run-of-show + questions (plain language) |
| [`agenda-presentation.md`](agenda-presentation.md) | Teams / slide deck — one `---` per slide |
| [`MIRO-LAYOUT-DRAFT.md`](MIRO-LAYOUT-DRAFT.md) | Layout spec + **live board link** |
| **Miro board** | https://miro.com/app/board/uXjVHOd-buI=/ *(used on call)* |
| [`transcript.vtt`](transcript.vtt) | Full recording (client + internal debrief) |
| [`MEETING.md`](MEETING.md) | Decisions + Barath minutes + follow-ups |
| [`EMAIL-THREAD.md`](EMAIL-THREAD.md) | Portal preview email, reschedule, Ileana access thread |
| **Next session** | **Tue 2026-06-03 · 11:30** — [`../2026-06-03_conf-serv-client-hotel-bardo/`](../2026-06-03_conf-serv-client-hotel-bardo/) |

## Outcome

Working session with Larissa validated **customer step journey** (setup → menu → AV), **catalog cleanup via Excel** (start Setup), **section order** (F&B first), and **internal vs customer-visible** catalog rows. Next call **Monday**. See [`MEETING.md`](MEETING.md).

## Demo notes (engineering)

- **Review event mapping** appears when `has_event_gaps` on extraction job (doc events ≠ Delphi 1:1).
- **Continue** saves via `PUT .../event-mapping` then opens three-panel item review.
- FE fix `85ac65b` (2026-05-26): RTK cache tags on that PUT — refresh browser if toast appeared but PUT was 200.
- Local extraction uses **backend** `extraction_flow.py`, not automation repo.
