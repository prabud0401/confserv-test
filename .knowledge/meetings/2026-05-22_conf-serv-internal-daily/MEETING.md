# Conf Serv — internal daily (2026-05-22)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-22 (Friday) |
| **Source recording** | `D:\BlueOcean main\ConfServ Internal (2).vtt` (combined call — **ConfServ segment only**) |
| **Stored transcript** | [`transcript.vtt`](transcript.vtt) (~00:00:45–00:21:15) |
| **Full combined file** | [`transcript-source-combined.vtt`](transcript-source-combined.vtt) (archive) |
| **Engineering segment** | [../../.knowledge_engineering/meetings/2026-05-22_internal_portal-finetune/transcript.vtt](../../.knowledge_engineering/meetings/2026-05-22_internal_portal-finetune/transcript.vtt) (split at 00:21:18) |
| **Agenda** | [`agenda.md`](agenda.md) |
| **Prior internal** | [`../2026-05-21_conf-serv-internal-daily/MEETING.md`](../2026-05-21_conf-serv-internal-daily/MEETING.md) |
| **Task index** | [`../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md) |

## Participants

- Prabudeva Udayasooriyan  
- Kasun Wimaladarma  
- Barath R. Bangalore *(joined after Kasun left ~16:00)*  
- Hassan Muhammad *(authorization flow — end of ConfServ segment)*  

---

## Summary

Friday standup: **P4 initiation path is built** (Outbound emails in Settings, initiate from list or booking detail, booking-job link + OTP, welcome on approve). **Only major dev item left before review path:** **three-panel workspace (T5)** — Prabudeva targets **Saturday morning**. **Larissa has not replied** to yesterday’s explore email; Kasun wants hotel to **review portal before Sunday**. Barath **refined definite-booking list rules** (misunderstanding on “definite today” vs **all future definites**): fix list query, **single-property default**, column filters, **initiate-sent flag**, and **archive vs past-definite** semantics — **stop other changes** until those land. Hassan has **auth flow running locally**; Prabudeva to sync after call.

---

## 1. Progress since Thu (demo)

| Item | Status |
|------|--------|
| Definite / Prospect / Archive tabs + date filters | Shipped |
| Initiate customer email + editable body in **Settings → Outbound emails** | Shipped (demo’d live) |
| Outbound email registry / management table | Shipped |
| Email history table for initiate tracking | In progress |
| OTP / secure link on initiate (EM-6) | Shipped in code; expiry TBD until prod test |
| CS + Clients approve-from-Delphi | Shipped |
| Welcome on approve / add user | Shipped |
| **Three-panel review** (attachment \| extracted \| Delphi) | **Not started** — next (~Sat AM) |

---

## 2. Larissa / Hotel Bardo (T4)

| Item | Decision |
|------|----------|
| **Reply to explore email** | **None yet** (sent Thu) |
| **Barath follow-up** | Confirm **Tuesday 10:30** session when Larissa responds |
| **Kasun** | Hotel should **come into portal and review before Sunday** |

---

## 3. Initiate email demo (P4 / Kasun)

- Demo: list → **Initiate** → customer email → email received; body editable under Settings.  
- **Kasun UX ask:** green **toast/pop-up** on successful initiate (in addition to optional notification).  
- **Link model:** booking-based ID on `confserv_booking_job`; session table exists but **not enabled** yet; expiry planned — verify on prod smoke.  
- **Auth:** ID must pass through **customer authentication** (Hassan) — not a public URL.  
- **Prod:** deploy latest + **one end-to-end initiate test** still required.

---

## 4. Barath — booking list refinements (T1 follow-up)

**Context:** Prabudeva had filtered to “definite **today**”; Barath wants **all future definites** for the hotel.

| # | Decision |
|---|----------|
| 1 | **Definite tab:** show **all definites from now → future** — not “became definite today” (that would be a **different filter** later) |
| 2 | **Date filter** + **per-column filters** (arrival, booking, etc.) |
| 3 | **Property column:** not needed when scoped to one hotel |
| 4 | **Default scope:** **one property only** — remove “all properties”; no one uses all-properties view |
| 5 | **Hotel users:** must **not see other hotels** — only their property |
| 6 | **After initiate:** add **flag/column** — “email has been initiated” |
| 7 | **Archive semantics:** only rows **used through our portal** should archive; Delphi-only past rows should **not** auto-archive if hotel didn’t use ConfServ — consider **“past definite”** tab vs manual archive |
| 8 | **Barath:** “Don’t do any more changes” beyond these list items — then continue **three-panel** work |

---

## 5. Three-panel workspace (T5)

- Prabudeva: **only pending** major item besides list fixes; target **tomorrow (Sat) morning**.  
- Barath: step-by-step unchanged; **conceptual finalize later**.

---

## 6. Hassan — client authorization (EM-6)

- Hassan pulled code, runs **locally**.  
- Prabudeva to **connect after call** on auth folder / flow alignment.

---

## Action items

| Owner | Action | Task |
|-------|--------|------|
| **Prabudeva** | **T5** three-panel workspace (~Sat AM) | **P3** T5 |
| **Prabudeva** | **T1 follow-up:** future definites, single-property default, initiate flag, archive/past-definite rules | **P1** T1 |
| **Prabudeva** | Initiate **success toast** (Kasun UX) | P4 polish |
| **Kasun / Prabudeva** | **Prod deploy** + one **initiate** end-to-end test | PROD-1 / P4 |
| **Barath** | Review **initiate email** wording in Settings before live customer send | P4 |
| **Barath / Larissa** | Confirm **Tuesday** session when Larissa replies | **P1** T4 |
| **Hassan** | Finish **authorization flow**; sync with Prabudeva | EM-6 |
| **Prabudeva** | Connect Hassan post-call on auth | EM-6 |

---

## Task board updates (from call)

| ID | Update |
|----|--------|
| **P4** | EM-1…EM-6 **shipped in code**; prod smoke + initiate toast still open |
| **T5** | **In progress** — due ~2026-05-23 AM; **#1 product build** |
| **T1** | **Follow-up reopened (Fri):** future definites, single hotel, initiate flag, archive rules — Barath blocked other scope until done |
| **T4** | Explore email sent; **no Larissa reply** |
| **T6** | Still **deferred** |
| **EM-6** | Hassan local; Prabudeva sync |
| **PROD-1** | Deploy + smoke still open |

---

## Notes

- Recording was **one Teams file** (ConfServ then Engineering); transcripts split at **00:21:18**.  
- Engineering segment: [2026-05-22 portal finetune](../../.knowledge_engineering/meetings/2026-05-22_internal_portal-finetune/MEETING.md).

---

*Indexed from `ConfServ Internal (2).vtt` — ConfServ segment, 2026-05-22.*
