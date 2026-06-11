# Meeting Notes — ConfServ Client Meeting (Hotel Bardo)

| Field | Value |
|-------|-------|
| **Date** | 2026-06-08 |
| **Type** | Client Sync / Journey Map Review |
| **Property / Pilot** | Hotel Bardo (Savannah) |
| **Attendees** | Adi Sidhwa (Highgate VP), Larissa Szynski (Stay Bardo CSM), Ileana Gaskill (Highgate Analyst), Barath R. Bangalore (Blue Ocean), Prabudeva Udayasooriyan (Blue Ocean), Kasun Wimaladarma (Blue Ocean) |
| **VTT Source** | [`transcript.vtt`](transcript.vtt) |
| **Duration** | ~32 mins |

---

## Key Discussion Points

### 1. Portal Name Alignment
* **Portal Name:** Adi Sidhwa, Larissa Szynski, Ileana Gaskill, and Barath officially aligned on naming the platform **"Event Portal"** for Highgate-wide consistency.

### 2. Customer Journey & Cutoff Rules
* **7-Day Short-term Cutoff:** Re-confirmed that short-term bookings made less than 7 days prior to arrival will bypass the portal entirely and be managed manually by CS teams in Delphi directly.
* **Review Cycle:** Stressed that the Event Portal is not a "free-for-all" for the customer. All customer entries and updates (e.g., changing covers from 50 to 100) are treated as requests and must be approved by the CSM before syncing back to Delphi.

### 3. Delphi Configuration (Ileana's Update)
* **New Fields:** Ileana successfully created the manual **"Final Guarantee Date"** field on the Delphi booking page (located under the existing cutoff date).
  * *Status:* Currently implemented in the Highgate org. Ileana needs to deploy it to the other two Delphi orgs.
  * CSMs will input this date manually during the booking turnover process.

### 4. Text Messaging / Phone Monitoring
* **Sourcing Options:** Adi recommended expanding the bot's communication capabilities beyond email to capture texting.
  * *Discussion:* Barath mentioned Highgate has guest texting software (Insights), but it is currently restricted to front office guest use.
  * *Proposal:* Setup a dedicated second phone number per CSM/hotel to capture customer text exchanges, with auto-forwarding to CSMs' cell phones. Adi requested Barath to investigate SMS forwarding tech options.

### 5. Outbound Email & Template Customization
* **Editable Sections:** Larissa confirmed she is sending her finalized email template to Barath and Ileana.
  * Barath requested Larissa to highlight sections (like cutoff dates and special policies) that must remain editable in the portal so the backend can support localized overrides.

### 6. Booking List Filters & Grouping (CSM-based)
* **Group by Service Manager:** Larissa asked if the bookings list can group events by **Service Manager (CSM)** rather than Sales Manager (Owner).
  * *Problem:* Ileana noted that CSMs frequently forget to fill the Service Manager field in Delphi when bookings go definite.
  * *Solution:* Adi requested making the Service Manager field mandatory during Delphi definite turnover (or configure defaults for hotels with a single CSM). Prabudeva will add a **"Group by Service Manager"** toggle to the Event Portal dashboard and list blank entries under a warning section.

### 7. Beta Testing Volunteers
* **Volunteers Needed:** The team needs an organized, responsive repeat customer to test the portal flow (avoiding a "hot mess").
  * *Next Steps:* Ileana to draft a Chatter post. Adi will email other Highgate VPs to source volunteer hotels and active clients.

---

## Decisions
1. **Event Portal:** Official name confirmed.
2. **CSM Fields:** Service Manager field to be made mandatory in definites turnover process.
3. **CSM Grouping:** Portal dashboard list will support grouping by Service Manager.
4. **SMS Capture:** Explore setting up secondary forwarding phone numbers for CSM text capture.

---

## Action Items

### New Action Items
- [ ] **Larissa**: Send the updated intro email template highlighting customizable text blocks.
- [ ] **Larissa**: Create a fake booking for 2027 in Delphi (containing F&B, AV, and meeting rooms) to serve as a playing/testing sandbox.
- [ ] **Ileana**: Deploy the "Final Guarantee Date" field to the remaining two Delphi orgs.
- [ ] **Ileana**: Write a Chatter post and email Adi to recruit beta test hotels and customers.
- [ ] **Barath**: Research phone number forwarding/text monitoring integrations and report back to Adi.
- [ ] **Prabudeva**: Implement "Group by Service Manager" grouping on the Event Portal bookings list.

### Carry-over / Follow-ups (from June 3)
- [ ] **Ileana**: Annotate Larissa's template with Delphi merge field codes and send to Prabudeva. *(Pending Larissa's email)*
- [ ] **Larissa**: Complete the Setup Excel keep/remove column work. *(Ongoing)*
- [ ] **Prabudeva**: Verify if the new "final guarantee date" field is already exposed in the Delphi API sync.

---
**Status Update (2026-06-10):** A comprehensive meeting summary has been successfully emailed to the client.
