# Meeting Notes — ConfServ Internal Daily

| Field | Value |
|-------|-------|
| **Date** | 2026-06-10 |
| **Type** | ConfServ Internal Daily Sync |
| **Attendees** | Barath R. Bangalore, Prabudeva Udayasooriyan, Sasindu Sandakalum, Hassan Muhammad, Kasun Wimaladarma |
| **VTT Source** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) |
| **Duration** | ~30 mins |

---

## Key Discussion Points

### 1. Status & Immediate Task Progress
* **Service Manager Grouping:** Prabudeva is implementing the grouping by CSM for the booking list view as requested by Adi.
* **Final Guarantee Date:** Ileana has created the new field in Delphi (`nihrm__Final_Guarantee_Date__c`). Prabudeva is configuring the backend mirror to pull this field.
* **Branding & Guardrails:** Standardized naming to **"Event Portal"**. The **7-day rule** (bookings < 7 days arrival managed in Delphi) is being enforced.
* **Miro Journey Map:** Team needs to prepare Miro screenshots showing the step-by-step flow and 5-7 definite fields for the upcoming Monday meeting with Adi.

### 2. Portal Communication Hub
* **Unified Threading:** Discussed a centralized communication model where Live Chat, Support Tickets, and Emails are aggregated into a single thread per booking.
* **Email Capture:** To solve the tracking issue, replies to system-generated emails will be captured via a central system email (e.g., `replies@confserv.ai`).
* **Operational Guardrails:** Discussed the risk of customers bypassing the portal to email CSM mailboxes directly (e.g., Larissa). Agreed that CS staff must be encouraged to initiate/reply via the portal to maintain the audit trail.
* **Transition Phase:** Barath noted that within the 7-day window, communication will naturally shift to Delphi/Direct email. Guardrails must clearly define when portal tracking stops.

### 3. Access Recovery & Link Expiration
* **Expiration Policy:** Confirmed that booking links will have a strict expiration.
* **Reactivation Flow:** When a link expires, customers will see an "Expired" landing page with a "Request Access" button. This will create an inquiry/ticket in the admin portal for the CSM to reactivate.

---

## Decisions
1. **Centralized Threading:** Aggregate all communication channels (Chat/Ticket/Email) into one chronological thread in the workspace.
2. **System Email Integration:** Implement inbound webhook capture for the system email to log customer replies.
3. **Portal Naming:** Application will be referred to as "Event Portal" in all customer-facing communications.
4. **7-Day Exclusion:** Reconfirmed that bookings within 7 days of arrival are out of portal scope to prevent Delphi data conflicts.

---

## Action Items

### New Action Items
- [ ] **Prabudeva**: Complete Service Manager grouping and Final Guarantee Date configuration.
- [ ] **Prabudeva**: Update all UI references from "Client Portal" to "Event Portal".
- [ ] **Prabudeva & Sasindu**: Implement the "Access Expired" recovery flow and support ticket panel.
- [ ] **Hassan**: Finalize the draggable/resizable preview panel feature.
- [ ] **Barath**: Investigate Highgate's "All Insight" (or similar) front-desk messaging app for potential workflow alignment.

### Carry-over / Follow-ups
- [ ] **Prabudeva**: Prepare Miro flow chart and definite field mapping for Monday's stakeholder review.
- [ ] **Hassan**: (Ongoing) Debug the 25% extraction loading hang.
