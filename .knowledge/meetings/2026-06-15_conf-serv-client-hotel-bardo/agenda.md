# Conf Serv — Hotel Bardo weekly (2026-06-15)

> **When:** Monday **15 Jun 2026 · TBC** *(confirm with Adi and Larissa)*  
> **Portal:** https://highgate-conference-services.blueoceansp.ai/  
> **Last session:** [8 Jun MEETING](../2026-06-08_conf-serv-client-hotel-bardo/MEETING.md)

| | |
|--|--|
| **Session** | #5 · Hotel Bardo pilot review |
| **After call** | `MEETING.md` + VTT |

---

## Goal

**Test the Event Portal using mock customer accounts.** Focus: CSM initiates email $\rightarrow$ Blue Ocean mock customer logs in $\rightarrow$ reviews contracted events, uploads mockup agendas, and makes selections. Review beta-testing volunteer candidates.

---

## Waiting on (before this call)

| Item | Owner | Status |
|------|-------|--------|
| Larissa: Delphi fake 2027 booking created | Larissa | ⏳ |
| Larissa: editable blocks marked in email template | Larissa | ⏳ |
| Ileana: Deploy "Final Guarantee Date" field to remaining Delphi orgs | Ileana | ⏳ |
| Ileana: Chatter/email request for beta-testing hotel/client volunteers | Ileana | ⏳ |
| Barath: Research CSM phone forwarding/text monitoring integrations | Barath | ⏳ |
| Prabudeva: Implement "Group by Service Manager" bookings list grouping | Prabudeva | ⏳ |
| Prabudeva: Verify if new Delphi fields are exposed in API sync | Prabudeva | ⏳ |

---

## Agenda

### 1 — Mock Journey Walkthrough (Main Topic)
Using Blue Ocean accounts to simulate the customer journey:
- ** CS Initiation:** CSM hits **Initiate** on `/cs/bookings`.
- **Email Dispatch:** Customer receives the outbound template containing the portal link at the top.
- **Portal Landing:** Customer logs in via OTP.
- **Contract Review:** Customer views the contracted schedule of events parsed from Delphi.
- **Self-Service Actions:** Customer uploads their mockup Excel/Word agenda and makes F&B selections.
- **Staged Submission:** Customer submits, verifying CSM review notifications.

### 2 — Homework & Delphi Status Check
- **Fake 2027 Booking:** Walkthrough of Larissa's fake Delphi booking.
- **Delphi Fields Deployment:** Verify that the "Final Guarantee Date" is live in all three Delphi orgs.
- **Delphi API sync:** Verify that cutoff and guarantee dates are actively syncing via API.

### 3 — Beta Test Recruitment
- Review feedback from Adi's VP email and Ileana's Chatter post.
- Identify the candidate hotel and repeat customer who will run the first live portal test.

### 4 — Product Feature walkthroughs
- **Service Manager Grouping:** Demo the new "Group by Service Manager" bookings list grouping and warning banners for unassigned defintes.
- **SMS/Text Capture:** Review Barath's research on second phone numbers and SMS forwarding integrations.

### 5 — Decide
1. Next weekly date.
2. Go/No-Go on initiating the first live customer beta test.

---

## Actions to close before call

| Owner | Action |
|-------|--------|
| **Larissa** | Create fake 2027 booking with F&B/AV details; mark editable blocks in email template |
| **Ileana** | Deploy new guarantee date field to remaining Delphi orgs; post Chatter request for beta testers |
| **Barath** | Prepare SMS/text monitoring integration recommendations |
| **Prabudeva** | Implement CSM bookings grouping filter; verify Delphi API cutoff sync |
