# Conf Serv — internal daily agenda (2026-05-19)

> **Presenting in PowerPoint / Teams?** Use **[`agenda-presentation.md`](agenda-presentation.md)** — one section per slide (`---` = slide break). Copy each block into a slide; full detail stays in this file.

| Field | Value |
|--------|--------|
| **Date** | 2026-05-19 (Tuesday) |
| **Meeting** | ConfServ Internal (recurring series) |
| **Time** | ~10:45–11:15 PM (per calendar) |
| **Facilitator** | Prabudeva / Kasun |
| **Slides** | [`agenda-presentation.md`](agenda-presentation.md) |
| **Transcript (after call)** | `conf-serv-internal-daily.vtt` |
| **Prior day** | Client: [`../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md`](../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md) · Internal: [`../2026-05-18_conf-serv-internal-daily/MEETING.md`](../2026-05-18_conf-serv-internal-daily/MEETING.md) |

---
## 1. Since last internal (carry-over)

From **2026-05-18 internal** ([`MEETING.md`](../2026-05-18_conf-serv-internal-daily/MEETING.md)):

- [ ] **Demo UX:** Source attachment/PDF **first** (right panel), structured fields left — not BEO preview as landing view (Barath) — **client + admin**.
- [ ] **Hotel Bardo only** in demo data — remove / hide other properties (e.g. AC Hotel San Juan).
- [ ] **8 sample files:** confirm extraction results visible; show what was extracted vs source.
- [ ] **Live demo discipline:** pre-open tabs; **no** waiting on slow local AI during client calls (Sasindu / Kasun).
- [ ] **Per-event upload** in multi-event UI — scope upload to selected event time.
- [ ] **Console portal access** — Sasindu URL / access confirmed?
- [ ] **Staffing:** Hassan bandwidth; Kasun hiring **1–2** more for ConfServ.

From **2026-05-12 internal** ([`README.md`](../2026-05-12_conf-serv-internal/)):

- [ ] **Internal portal chrome** — reuse enterprise workspace patterns ([UI spec](../../sessions/prabudeva/2026-05-12_internal-enterprise-portal-ui-spec/)); client portal stays warmer / hospitality brand.
- [ ] **Persistence discussion** — SQL vs JSON blob patterns ([2026-05-13 session](../../sessions/prabudeva/2026-05-13_sql-mongodb-persistence-meeting/)) — any decision blocking deploy?

From **2026-05-11 / 05-07** internals:

- [ ] **BEO mapping / tasks** alignment — [`sessions/prabudeva/2026-05-07_conf-serv-internal-daily/`](../../sessions/prabudeva/2026-05-07_conf-serv-internal-daily/).
- [ ] **Inbox / booking job** — DDL on dev DB applied? ([`2026-05-17-booking-job-table`](../../sessions/prabudeva/2026-05-17-booking-job-table/04-deployment.md)).

---

## 2. Client — Hotel Bardo (2026-05-18) debrief

Full notes: [`../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md`](../2026-05-18_conf-serv-client-hotel-bardo/MEETING.md)

| Topic | What Larissa / team said | Our action |
|-------|------------------------|------------|
| **Weekly cadence** | Start **recurring working sessions**; expand hotel attendees + **Ileana** | Schedule series; owner? |
| **Portal link** | Hands-on exploration this week | Link sent? environment? |
| **Delphi catalog** | ~1500+ setup rows; needs cleanup spreadsheet — [Delphi_BEO_PropertyOptions_Hotel_Bardo_Savannah.xlsx](https://blueoceansp.sharepoint.com/:x:/r/sites/HighgateConfServ/_layouts/15/Doc.aspx?sourcedoc=%7BD3C01D3A-07DA-4718-9119-88FC6DCF445D%7D&file=Delphi_BEO_PropertyOptions_Hotel_Bardo_Savannah.xlsx&action=default&mobileredirect=true&DefaultItemOpen=1) | Send export; process for inactivate/merge |
| **Workflow questions** | Auto-accept vs manual review; journey steps | Send questionnaire |
| **Email samples** | Prior threads OK for pilot (Ash) | Feed extraction / 8-file set |
| **Special requests** | Accept/reject + messaging (school-bus example) | UX + backend status |
| **Draft BEC** | When Delphi pricing exists | Roadmap vs MVP |

**Internal debrief (same recording, ~00:32+):**

- [ ] Hassan / Prabudeva — **selective Delphi fields table**, section-by-section extraction (setup first), JSON per job.
- [ ] Kasun — **auth flow**, **production deploy**, populate tables from Delphi pull (not migration).
- [ ] Prabudeva — migrations ready; fine-tune before Kasun runs schema.

---

## 3. Engineering status (2026-05-19)

| Area | Owner | Status / discuss today |
|------|-------|-------------------------|
| **Backend cleanup** | Prabudeva | Done: shared accept/changelog persistence, removed orphan fixtures ([session](../../sessions/prabudeva/2026-05-19-backend-repo-cleanup/README.md)). Legacy `sync_booking_events_from_delphi` still on internal route — deprecate? |
| **Frontend cleanup** | Prabudeva | Done: orphan pages removed, `ConfServInbox` is canonical jobs UI ([session](../../sessions/prabudeva/2026-05-19-frontend-repo-cleanup/README.md)). |
| **Automation cleanup** | Prabudeva | Done: duplicate payloads removed ([session](../../sessions/prabudeva/2026-05-19-automation-repo-cleanup/README.md)). |
| **Inbox / queue** | Prabudeva | `ConfServInbox` on admin + internal — property filter, Delphi sync button ([session](../../sessions/prabudeva/2026-05-17-confserv-inbox-queue/README.md)). |
| **Portal hub** | Prabudeva | `/confserv` hub + admin mock ([session](../../sessions/prabudeva/2026-05-17-frontend-hub-admin-portal-mock/README.md)). |
| **Delphi mirror** | Hassan / Prabudeva | Property → booking → events pull ([session](../../sessions/prabudeva/2026-05-15-delphi-property-booking-events-sync/README.md)). |
| **Deploy** | Kasun | Dev/prod pipeline, auth, DB firewall — blockers for Larissa link? |

---

## 4. Topics for today’s discussion

### A. Post–Hotel Bardo: what we ship this week

- **Portal link** to Larissa — which URL, which booking, mock vs live?
- **Delphi field / setup export** — `export_delphi_barath_pack` / Excel pack ready?
- **Source-first UI** — ETA for client + admin (attachment tab default)?
- **Weekly meeting** — date/time, attendees, agenda for session 2.

### B. Product open questions (from last week + client call)

- **Agenda vs BEO** — which event slots get a BEO? many-to-one? ([2026-05-01 internal](../2026-05-01_conf-serv-internal-daily/MEETING.md))
- **CS initiation buckets** — signed / initiated / customer engaged — where in current UI?
- **Delphi catalog cleanup** — hotel marks rows → bulk inactivate — who owns process?
- **Field synonym index** for extraction (room vs venue) — Hassan alignment.

### C. Demo / sales collateral

- Tab-through **demo script** (no live extraction wait).
- **8 files** — list status; missing attachments in UI?
- Miro / architecture — **skip** for client unless asked (Kasun, 05-18).

### D. Team capacity

- Prabudeva: knowledge + repo hygiene — enough bandwidth for feature work?

---

## 5. Action items (proposed)

| Owner | Action | Due |
|-------|--------|-----|
| Barath | Confirm weekly Hotel Bardo series + Ileana invite | This week |
| Prabudeva | Source-doc-first UI; Bardo-only demo data | |
| Prabudeva / Hassan | Send Delphi setup/field spreadsheet to Larissa | |
| Kasun | Deploy path + auth for external portal link | |
| Sasindu | Demo tabs pre-staged; attachment preview default | Before next client |
| Team | Mark done items in this file after the call | EOD |

---

## 6. Notes (during call)

**Call completed.** Transcript: `conf-serv-internal-daily.vtt` · Summary: [`MEETING.md`](MEETING.md) · Tasks: [`sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md)

---

*Agenda built 2026-05-19. Indexed 2026-05-20.*
