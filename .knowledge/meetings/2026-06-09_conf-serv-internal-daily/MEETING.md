# Meeting Notes — ConfServ Internal Daily

| Field | Value |
|-------|-------|
| **Date** | 2026-06-09 |
| **Type** | ConfServ Internal Daily Sync |
| **Attendees** | Kasun Wimaladarma, Prabudeva Udayasooriyan, Hassan Muhammad |
| **VTT Source** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) |
| **Duration** | ~30 mins |

---

## Key Discussion Points

### 1. Document Preview & UI/UX Adjustments
* **Status:** Excel and Word document previews are now confirmed to be working in the portal.
* **UI/UX Enhancement:** Kasun requested a feature to allow the right-hand preview panel to be draggable/resizable (similar to expanding an Excel column width) to improve user experience. Hassan will investigate implementing this dragging feature.

### 2. Client Communication Strategy & Ticketing
* **Portal vs. Email:** Discussed the difficulty of tracking traditional email threads versus routing communication through the portal.
* **Booking Link Expiration:** Agreed that the customer booking link needs an expiration date (e.g., 14 or 30 days). 
* **Ticketing System:** If the link expires, the client will see an "Expired" page with a "Request Access" button. This will trigger an internal ticket/notification for the CSM to review and reactivate the link. Kasun agreed the portal needs a foundational ticketing system to handle these requests.

### 3. Backend Integration Progress
* Prabudeva confirmed he is currently working on:
  * Configuring the new dynamic CSM intro email template.
  * Integrating the new Delphi `Final Guarantee Date` field.
  * Adding the `Service Manager` field for portal grouping.

---

## Decisions
1. **Preview Resizing:** Implement a drag-to-resize feature for the document preview panel.
2. **Link Expiration:** Customer booking links will have an expiration date.
3. **Ticketing Module:** Implement a basic ticketing/request system in the portal, starting with the ability for clients to request reactivation of expired booking links.
4. **Deep Dive Scheduled:** Kasun and Prabudeva will hold a separate, dedicated architecture session to finalize the core communication/chat module.

---

## Action Items

### New Action Items
- [ ] **Hassan**: Investigate and implement a draggable resize feature for the document preview panel.
- [ ] **Kasun & Prabudeva**: Schedule a dedicated architecture session for the portal communication/ticketing module.
- [ ] **Prabudeva**: Implement the booking link expiration and "request access" ticket flow.

### Carry-over / Follow-ups (from June 8)
- [ ] **Prabudeva**: Add linking arrows back to the Miro journey map slides.
- [ ] **Prabudeva**: Re-take/update portal screenshots to show clear selection highlighting in the middle panel.
- [ ] **Prabudeva**: Review Hassan's pushed branch and debug the 25% extraction loading hang. *(Ongoing)*
