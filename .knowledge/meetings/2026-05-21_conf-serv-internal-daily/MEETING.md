# Conf Serv — internal daily (2026-05-21)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-21 (Thursday) |
| **Original filename** | `Con Serv - Internal - daily (4).vtt` (Downloads) |
| **Stored transcript** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) |
| **Approx. duration** | ~28 min (+ post-call Prabudeva/Kasun) |
| **Agenda** | [`agenda.md`](agenda.md) |
| **Prior internal** | [`../2026-05-20_conf-serv-internal-daily/MEETING.md`](../2026-05-20_conf-serv-internal-daily/MEETING.md) |
| **Task index** | [`../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md) |

## Participants

- Prabudeva Udayasooriyan  
- Kasun Wimaladarma  
- Barath R. Bangalore  
- Sasindu Sandakalum *(limited time)*  
- Hassan Muhammad  
- Ashika Rathnayake *(early)*  

---

## Summary

Thursday standup: **prod deployed** (`.ai`); Prabudeva demoed the CS booking list from **Larissa’s POV** (system-support login). Barath — **too much live data**; need **Sales-style filters** (date range, archive past events, **prospect tab**, show only relevant **definite** rows for initiation). **Step-by-step redirect:** stop user-mgmt / catalog work; next build = **CS initiates customer email** → **token link** → customer upload → **three-panel extraction** (attachment | extracted | Delphi). **Larissa:** Barath sends **explore-only** portal note today + **Memorial Day → Tuesday** reschedule; Prabudeva drafts email to Barath. **Kasun:** client **auth flow not implemented** — assign **Hassan**; no public links.

---

## 1. Prod + booking list demo (PROD-1 / T1)

| Item | Decision |
|------|----------|
| **Prod** | Deployed to `https://highgate-conference-services.blueoceansp.ai`; Prabudeva smoke-testing |
| **Demo POV** | System-support login simulates Larissa view — live Delphi pull shows **many** bookings/events |
| **Barath — volume** | Overwhelming; CS should not see old/historical rows (e.g. 2025, past departure dates) |
| **Filters (T1)** | **Sales portal pattern:** archive old rows; filter by **relevant date range** (e.g. November onward); limit to what CS needs |
| **Stage tabs** | **Prospect** as separate tab (not mixed with active work); **definite** open rows for initiation; **archive** for past-dated items |
| **Initiation flow** | List of **definite** bookings → CS clicks **initiate email** → customer journey (next epic) |
| **Sasindu** | CapEx-style multi-select initiate — Barath prefers **Sales archive/filter** approach first |
| **Sign-off** | Barath did **not** sign off list UX — filter pass required before treating T1 complete |

---

## 2. Product redirect — step by step (P3 / T5)

**Barath — stop jumping ahead** (user provisioning, revisions, catalog dedupe deferred):

1. **Now:** Fix list filters + initiation email path on current screen.  
2. **Next:** CS sends **customer email** from portal (preview link shows client POV).  
3. **Customer journey:** Email contains **token/link** (customers may not want full login) → upload file → reply routed back to CS from portal.  
4. **After upload:** **Three buckets / panels** — (a) source email/attachment, (b) extracted content, (c) Delphi field mapping — AP/BoomPop pattern.  
5. **Sasindu:** Extend **Sales email template** work (Dana/AP) to ConfServ next-step emails — not immediate, plan for following sprint.  
6. **Deferred:** Duplicates, revisions, catalog cleanup (**T6**), DB redesign — “later.”  
7. **Prabudeva (post-call):** Three-panel “bucket list” UI staged **last** in build order; components built in sequence.

**Open question for Larissa (later):** Wording of **customer-facing initiation message** (Barath).

---

## 3. Client auth (new — Hassan / Kasun)

- **Kasun:** **Client authentication flow not implemented** — suggest **Hassan**; token/link cannot be a **public** URL.  
- **Barath:** Token-based access OK; customers unlikely to adopt new login.  
- **Follow-up:** Prabudeva to brief Hassan after call; Kasun to explain flow details.

Track under **P3** (customer portal) until scoped as its own subtask.

---

## 4. Larissa / Hotel Bardo (T4)

| Item | Decision |
|------|----------|
| **Send timing** | Barath wants **explore-only** portal email **today** if possible — **without** three-panel buckets yet |
| **Sender** | Prabudeva → **draft to Barath**; **Barath sends** to Larissa |
| **Memorial Day** | Monday holiday — Barath also asks Larissa to move weekly call to **Tuesday next week** |
| **Scope** | Portal link for **look/explore**; workflows not enabled; Excel/catalog questions unchanged |

Ref: [`LARISSA-EMAIL-SEND.md`](../../sessions/prabudeva/2026-05-19-task-04-larissa-onboarding-pack/LARISSA-EMAIL-SEND.md)

---

## 5. Post-call (Prabudeva + Kasun)

- Align on **bucket list / three-panel** implementation order — deferred to **last stage** of current build sequence.  
- Prabudeva continued **portal streamline** demo (role `url_prefix`, components, notifications) after Barath left (~20–26 min segment).

---

## Action items

| Owner | Action | Parent |
|-------|--------|--------|
| **Prabudeva** | **Sales-style filters** on booking list — date range, archive, prospect tab, definite-only initiation list | **P1** T1 |
| **Prabudeva** | **Draft Larissa email** to Barath (explore-only portal + Excel); no bucket UI required | **P1** T4 |
| **Barath** | Send Larissa note — portal link + **Memorial Day → Tuesday** reschedule | **P1** T4 |
| **Prabudeva** | Customer **initiate email** + preview link flow (step 2) | **P1/P3** |
| **Sasindu** | Plan **email template** extension (Sales/Dana pattern) for ConfServ | **P3** |
| **Hassan / Kasun** | Design + implement **client token/auth** flow (no public links) | **P3** |
| **Prabudeva / Kasun** | Three-panel extraction UI — **after** filters + email initiation | **P3** T5 |
| **Team** | **Defer** catalog dedupe / revisions (**T6**) until extraction path shipped | **P3** |

---

## Task board updates (from call)

| ID | Update |
|----|--------|
| **PROD-1** | ✅ Deployed; smoke in progress on `.ai` |
| **T1** | Demo done — **expanded:** Sales archive, date filter, prospect tab, past → archive; Barath sign-off **pending** |
| **T4** | **Unblocked for explore-only send** — Barath sends; Prabudeva drafts; buckets **not** required |
| **T2** | Inbox filter spec: **definite / prospect / archive** tabs + departure-date archive rule |
| **T5** | **Refocus:** three panels after customer upload; initiation email journey first |
| **T6** | **Explicitly deferred** — duplicates/revisions/catalog later |
| **New** | Client **token auth** — Hassan (Kasun flagged) |

---

*Indexed from `Con Serv - Internal - daily (4).vtt`, 2026-05-21.*
