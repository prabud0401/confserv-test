# Conf Serv — internal daily agenda (2026-06-04)

> **Convention:** `agenda.md` is **Barath-facing and non-technical** — outcomes, client impact, decisions.  
> **After the call:** technical detail → `MEETING.md`; transcript → `conf-serv-internal-daily.vtt`.  
> **Engineering tasks:** [`sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md)

| Field | Value |
|--------|--------|
| **Date** | 2026-06-04 (Thursday) |
| **Meeting** | Conf Serv internal daily |
| **Facilitator** | Barath R. Bangalore |
| **Portal (live)** | https://highgate-conference-services.blueoceansp.ai/ |
| **Last internal** | [`../2026-06-03_conf-serv-internal-daily/agenda.md`](../2026-06-03_conf-serv-internal-daily/agenda.md) |
| **Slides** | [`agenda-presentation.md`](agenda-presentation.md) |
| **Transcript (after call)** | `conf-serv-internal-daily.vtt` |

---

## 1. Since last internal — quick recap

- Confirmed Bookings Sort on production.
- Decided to pause new feature builds to focus on journey mapping.
- Larissa to provide email templates and setup Excel this week.

---

## 2. What we completed since last call

| Done | What it means for the hotel |
|------|----------------------------|
| Bookings sorting and column controls on main/prod | Staff can customize booking listings and sort |

---

## 3. Discussions for today

### A. Miro Customer Journey Flow
- Define step-by-step screens & clicks for BEO Review.
- Incorporate screenshots as SOP/documentation.
- Prepare flow for Monday's Adi alignment session.

### B. Landing Page Similarities
- Customers and staff will see similar landing pages (BEO Review, upload/input), with restricted fields for staff only.
- Prabudeva to present the 5-7 Delphi fields for definite bookings on the Miro board.

### C. Capturing Back-and-Forth Email
- Routing client Outlook replies back to the portal (using Graph API + meeting ID in email subjects).

### D. 7-Day Cutoff Rule
- Any edits inside 7 days from the event will bypass the portal and be made directly in Delphi.

---

## 4. Decisions made today

1. **Miro journey-first rule:** All new builds paused. Journey mapping first.
2. **7-Day Cutoff:** Edits within 7 days must be directly in Delphi.
3. **Email ID tracking:** Add unique meeting/booking ID to email subjects for automated conversation threads.

---

## 5. Action items (outcomes)

| Owner | Action | When |
|-------|--------|------|
| **Prabudeva** | Update Miro flow with screenshots and 5-7 definite fields | This week |
| **Barath** | Send email to Larissa (cc Adi) | Today |
| **Team** | Prepare journey flow for Adi session | Monday |
