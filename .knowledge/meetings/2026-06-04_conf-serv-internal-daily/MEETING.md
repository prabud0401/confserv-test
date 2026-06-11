# Conf Serv — internal daily (2026-06-04)

| Field | Value |
|--------|--------|
| **Date** | 2026-06-04 (Thursday) |
| **Status** | **Complete** |
| **Original filename** | `ConfServ Internal (5).vtt` (Downloads) |
| **Stored transcript** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) |
| **Approx. duration** | ~25 min |
| **Agenda** | [`agenda.md`](agenda.md) |
| **Prior internal** | [`../2026-06-03_conf-serv-internal-daily/agenda.md`](../2026-06-03_conf-serv-internal-daily/agenda.md) |
| **Next client** | [`../2026-06-10_conf-serv-client-hotel-bardo/`](../2026-06-10_conf-serv-client-hotel-bardo/) — **TBC (~10 Jun)** |

## Participants

- Barath R. Bangalore
- Prabudeva Udayasooriyan
- Kasun Wimaladarma
- Sasindu Sandakalum

---

## Summary

Thursday standup focused on organizing the customer journey flow on Miro, designing the client and staff landing pages for BEO reviews, and addressing how to capture complex back-and-forth email communications. The team agreed that the customer landing page should be a BEO/PO page with input and upload capabilities, and they discussed using a unique meeting/booking ID in email subject lines (and routing via Graph API) to capture external emails. A strict 7-day cutoff rule was defined: any changes within 7 days of the event will be done directly in Delphi rather than through the portal.

---

## 1. Miro journey mapping (Barath priority)

- **Direction:** Barath emphasized that the customer journey must be mapped out step-by-step on Miro first before any additional code is written. We will walk through the exact steps and clicks that the customer and internal team take.
- **SOP & Documentation:** The Miro flow must include screenshot flows of the steps we have completed so far, which will also serve as SOP and how-to documentation.
- **Adi call preparation:** The Miro journey map needs to be prepared during this week so that it is ready to present on Monday when Adi joins the call.

---

## 2. BEO client review & landing page design

- **Landing page similarity:** The landing page for both customers and internal team members should be very similar in layout and navigation, except that certain fields will be restricted to the internal team.
- **Customer interface:** When the client clicks on their invite link, they should land on a page displaying the BEO/PO with options to upload documents and input details.
- **Definite bookings listing:** Prabudeva will layout the fields for a Definite booking in Miro. We will show the initial data fields retrieved from Delphi and simplify them into a clean table (5-7 fields).
- **Manage projects:** Similar to the Sales inquiry management, the portal will have a project/booking management screen showing "Definite" and "Initiated" stages.

---

## 3. Email back-and-forth communication capture

- **The challenge:** In Sales, back-and-forth consists of 2-3 emails. In Conference Services (CS), clients frequently update their agenda or requirements (often 7, 5, or 3 days prior), leading to up to 80 emails back-and-forth.
- **Outlook/Mailbox preference:** Customers will prefer replying to emails directly from their mailboxes (Outlook, etc.) rather than logging into a portal.
- **Solution:** 
  1. We will routing/tracking these back-and-forth conversations using the Graph API.
  2. We will append a unique booking/meeting ID to the email subject line.
  3. If they reply or forward a separate thread to the support bot/email (e.g., conference service support), the bot can automatically associate it with the correct event based on the ID.
  4. The system will support multiple hotels using the portal with separate tracking but centralized routing.

---

## 4. 7-day cutoff rule

- **Cutoff:** Once an event is within 7 days of its function date, portal edits will be disabled for the client due to the high volume of rapid, last-minute changes.
- **Delphi edits:** Any edits within this 7-day window must be done directly in Delphi by the internal team. Although Prabudeva suggested utilizing the admin side of the portal to sync back to Delphi, Barath noted that users are already in Delphi for other tasks and will prefer editing directly there.

---

## Action items

| Owner | Action | When |
|-------|--------|------|
| **Prabudeva** | Update Miro flow with step-by-step screenshots and the 5-7 initial fields from Delphi for Definite bookings | This week (for Monday) |
| **Barath** | Review the email draft today and send it to Larissa; copy Adi on all future emails | Today |
| **Team** | Prepare journey flow documentation and align on email routing before Monday's call with Adi | Before Monday |

---

## Technical reference

- Task board: [`../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md)
- Miro Board: https://miro.com/app/board/uXjVHOd-buI=/ (see [`../../reference/miro-boards.md`](../../reference/miro-boards.md))
