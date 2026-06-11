# Conf Serv — internal daily agenda (2026-06-09)

> **Convention:** `agenda.md` is **Barath-facing and non-technical** — outcomes, client impact, decisions.  
> **Slides:** copy from `agenda-presentation.md` (create alongside this file).  
> **After the call:** technical detail → `MEETING.md`; transcript → `conf-serv-internal-daily.vtt`.  

| Field | Value |
|--------|--------|
| **Date** | 2026-06-09 (Tuesday) |
| **Meeting** | Conf Serv internal daily |
| **Facilitator** | Barath R. Bangalore |
| **Portal (live)** | https://highgate-conference-services.blueoceansp.ai/ |
| **Last internal** | [`../2026-06-08_conf-serv-internal-daily/MEETING.md`](../2026-06-08_conf-serv-internal-daily/MEETING.md) |
| **Slides** | [`agenda-presentation.md`](agenda-presentation.md) |
| **SharePoint (Decks)** | [HighgateConfServ SharePoint](https://blueoceansp.sharepoint.com/:f:/s/HighgateConfServ/IgBiaqVPwLhKRJ6R1uYRwZxJAcI2vVf6e1WxNRadLZbuMxk?e=ci2aEf) |
| **Transcript (after call)** | `conf-serv-internal-daily.vtt` |
| **Note** | Document extraction hang debugging task has been removed from today's daily agenda files. |

---

## 1. Yesterday's Client Sync (June 8) — End-to-End Call Summary

* **Event Portal Naming**: Officially aligned with Adi, Larissa, and Ileana on naming the platform **"Event Portal"** for Highgate-wide consistency.
* **Gated Review Cycle & 7-Day Rule**: Customer entries/updates are treated as requests requiring CSM approval before write-back to Delphi. Short-lead bookings (<7 days) bypass the portal entirely.
* **Delphi Field Creation**: Ileana successfully created the manual **"Final Guarantee Date"** field on the Delphi booking page. It is live in the Highgate org and pending deployment to the other two Delphi orgs.
* **Service Manager Grouping**: Booking lists will support grouping by **Service Manager (CSM)** rather than Sales Owner. Adi requested making the Service Manager field mandatory during the definite turnover process in Delphi.
* **SMS Communication Capture**: Adi requested exploring secondary phone numbers for CSMs to capture text exchanges and auto-forward them to their cells.
* **Beta Test Sourcing**: Recruitment of active client volunteers for pilot testing. Ileana will write a Chatter post and Adi will email other VPs to find candidates.

---

## 2. Status of Today's Workstreams

* **A. Hotel Bardo / Initiation**:
  * *Email Overrides*: Template sent by Larissa; need to confirm customizable blocks.
  * *Delphi Test Booking*: Larissa to create a fake 2027 booking sandbox.
* **B. Bookings List Grouping**:
  * *CSM Grouping*: Prabudeva implementing "Group by Service Manager" list filters and warning banners for blank CSM fields.
* **C. Next Phase Tech Tasks**:
  * *API Exposure Check*: Prabudeva to test if new `final_guarantee_date` field is exposed in Delphi API sync.
  * *SMS Forwarding*: Barath researching forwarding integration options.

---

## 3. Decisions & Action Items

### Decisions Needed Today
1. **Unassigned CSMs UI**: How to display bookings missing a Service Manager (e.g., warning banners).

### Action Items Checklist
- [ ] **Prabudeva**: Implement Service Manager grouping toggle & test Delphi API sync exposure.
- [ ] **Barath**: Research phone/SMS forwarding options.
- [ ] **Ileana**: Deploy "Final Guarantee Date" to the other two Delphi orgs & draft recruitment posts.
- [ ] **Larissa**: Create fake 2027 Delphi booking sandbox & mark email templates.

---

## 4. Notes (during call)

_Free-form. After call: VTT + `MEETING.md`._

---

*Template: `meetings/_templates/agenda.md` — created by `new-internal-daily-folder.ps1`.*
